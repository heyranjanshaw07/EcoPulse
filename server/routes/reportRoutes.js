/**
 * routes/reportRoutes.js
 * Citizen environmental report routes (with file upload)
 */

const express  = require('express');
const { body } = require('express-validator');
const router   = express.Router();

const {
  createReport,
  getReports,
  getReportById,
  upvoteReport,
  updateReportStatus,
  deleteReport,
} = require('../controllers/reportController');

const { protect, authorize }      = require('../middleware/authMiddleware');
const { uploadMultiple }          = require('../middleware/uploadMiddleware');

// ─── Validation ───────────────────────────────────────────────────────────────
const reportValidation = [
  body('reportType')
    .isIn(['garbage', 'smoke', 'noise', 'water', 'other'])
    .withMessage('Invalid report type'),
  body('description')
    .trim()
    .isLength({ min: 10, max: 500 })
    .withMessage('Description must be 10–500 characters'),
  body('city')
    .trim()
    .notEmpty()
    .withMessage('City is required'),
  body('severity')
    .optional()
    .isIn(['low', 'medium', 'high', 'critical'])
    .withMessage('Invalid severity level'),
];

// ─── Routes ───────────────────────────────────────────────────────────────────

/**
 * GET /api/reports
 * Get all reports with filtering
 * Query: ?city=Kolkata&type=garbage&status=pending&severity=high
 */
router.get('/', getReports);

/**
 * POST /api/reports
 * Submit a new citizen report (with optional image upload)
 * Field name for images: 'images' (max 4)
 */
router.post(
  '/',
  protect,
  uploadMultiple,    // Multer: up to 4 images
  reportValidation,
  createReport
);

/**
 * GET /api/reports/:id
 * Get a specific report
 */
router.get('/:id', getReportById);

/**
 * PATCH /api/reports/:id/upvote
 * Toggle upvote on a report
 */
router.patch('/:id/upvote', protect, upvoteReport);

/**
 * PATCH /api/reports/:id/status
 * Update report status — admin/moderator only
 */
router.patch(
  '/:id/status',
  protect,
  authorize('admin', 'moderator'),
  updateReportStatus
);

/**
 * DELETE /api/reports/:id
 * Delete a report (owner or admin)
 */
router.delete('/:id', protect, deleteReport);

module.exports = router;
