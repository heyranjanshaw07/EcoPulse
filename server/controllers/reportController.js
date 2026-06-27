/**
 * controllers/reportController.js
 * Citizen environmental report management with Cloudinary image uploads
 */

const { validationResult }     = require('express-validator');
const Report                   = require('../models/Report');
const User                     = require('../models/User');
const { createError }          = require('../middleware/errorMiddleware');
const { uploadImage, uploadMultipleImages } = require('../services/cloudinaryService');
const { geocodeCity }          = require('../services/geolocationService');

/**
 * @desc    Submit a citizen report (with optional image upload)
 * @route   POST /api/reports
 * @access  Private
 */
const createReport = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, errors: errors.array() });
    }

    const { reportType, description, city, address, severity, lat, lon } = req.body;

    // ─── Upload images to Cloudinary if provided ───────────────────────
    let uploadedImages = [];
    if (req.files && req.files.length > 0) {
      const uploaded = await uploadMultipleImages(
        req.files.map(f => f.buffer),
        process.env.CLOUDINARY_FOLDER || 'ecoecho_reports'
      );
      uploadedImages = uploaded.map(img => ({ url: img.url, publicId: img.publicId }));
    } else if (req.file) {
      const img = await uploadImage(req.file.buffer);
      uploadedImages = [{ url: img.url, publicId: img.publicId }];
    }

    // ─── Geocode city if no coordinates provided ───────────────────────
    let coordinates = [0, 0];
    if (lat && lon) {
      coordinates = [parseFloat(lon), parseFloat(lat)]; // GeoJSON: [lon, lat]
    } else {
      try {
        const geo = await geocodeCity(city);
        coordinates = [geo.lon, geo.lat];
      } catch { /* use defaults */ }
    }

    // ─── Create report ────────────────────────────────────────────────
    const report = await Report.create({
      reportType,
      description,
      city,
      address,
      severity: severity || 'medium',
      images  : uploadedImages,
      location: { type: 'Point', coordinates },
      submittedBy: req.user._id,
    });

    // ─── Award points to reporter ─────────────────────────────────────
    await User.findByIdAndUpdate(req.user._id, {
      $inc: { points: 50, reportsCount: 1 },
    });

    // ─── Emit Socket.IO event ─────────────────────────────────────────
    const io = req.app.get('io');
    if (io) {
      io.to(city).emit('report:new', {
        reportType,
        city,
        severity: severity || 'medium',
        reportId: report._id,
      });
    }

    res.status(201).json({
      success: true,
      message: 'Report submitted successfully. You earned +50 eco points!',
      report,
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all reports (with filtering)
 * @route   GET /api/reports
 * @access  Public
 */
const getReports = async (req, res, next) => {
  try {
    const page     = parseInt(req.query.page)  || 1;
    const limit    = parseInt(req.query.limit) || 20;
    const skip     = (page - 1) * limit;
    const { city, type, status, severity } = req.query;

    const filter = {};
    if (city)     filter.city       = new RegExp(city, 'i');
    if (type)     filter.reportType = type;
    if (status)   filter.status     = status;
    if (severity) filter.severity   = severity;

    const [reports, total] = await Promise.all([
      Report.find(filter)
        .populate('submittedBy', 'name avatar')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Report.countDocuments(filter),
    ]);

    res.json({
      success: true,
      count  : reports.length,
      total,
      page,
      pages  : Math.ceil(total / limit),
      reports,
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single report
 * @route   GET /api/reports/:id
 * @access  Public
 */
const getReportById = async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id)
      .populate('submittedBy', 'name avatar city');

    if (!report) return next(createError('Report not found.', 404));

    res.json({ success: true, report });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Upvote a report
 * @route   PATCH /api/reports/:id/upvote
 * @access  Private
 */
const upvoteReport = async (req, res, next) => {
  try {
    const report  = await Report.findById(req.params.id);
    if (!report) return next(createError('Report not found.', 404));

    const userId  = req.user._id.toString();
    const hasVoted = report.upvotes.map(v => v.toString()).includes(userId);

    if (hasVoted) {
      report.upvotes.pull(req.user._id);
    } else {
      report.upvotes.push(req.user._id);
    }

    await report.save();

    res.json({
      success    : true,
      message    : hasVoted ? 'Upvote removed' : 'Report upvoted',
      upvoteCount: report.upvotes.length,
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update report status (admin/moderator)
 * @route   PATCH /api/reports/:id/status
 * @access  Private/Admin
 */
const updateReportStatus = async (req, res, next) => {
  try {
    const { status, resolution } = req.body;
    const validStatuses = ['pending', 'verified', 'resolved', 'rejected'];

    if (!validStatuses.includes(status)) {
      return next(createError(`Invalid status. Must be one of: ${validStatuses.join(', ')}`, 400));
    }

    const report = await Report.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          status,
          resolution,
          resolvedBy : status === 'resolved' ? req.user._id : undefined,
          resolvedAt : status === 'resolved' ? new Date()     : undefined,
        },
      },
      { new: true }
    );

    if (!report) return next(createError('Report not found.', 404));

    res.json({ success: true, message: `Report marked as ${status}`, report });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a report
 * @route   DELETE /api/reports/:id
 * @access  Private
 */
const deleteReport = async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) return next(createError('Report not found.', 404));

    if (
      report.submittedBy.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return next(createError('Not authorized to delete this report.', 403));
    }

    await report.deleteOne();
    res.json({ success: true, message: 'Report deleted.' });

  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReport,
  getReports,
  getReportById,
  upvoteReport,
  updateReportStatus,
  deleteReport,
};
