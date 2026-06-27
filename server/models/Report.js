/**
 * models/Report.js
 * Mongoose schema for citizen environmental reports
 */

const mongoose = require('mongoose');

const ReportSchema = new mongoose.Schema(
  {
    // ─── Report Content ──────────────────────────────────────────────────
    reportType: {
      type    : String,
      required: [true, 'Report type is required'],
      enum    : ['garbage', 'smoke', 'noise', 'water', 'other'],
    },

    description: {
      type     : String,
      required : [true, 'Description is required'],
      trim     : true,
      minlength: [10,  'Description must be at least 10 characters'],
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },

    // ─── Location ────────────────────────────────────────────────────────
    city: {
      type    : String,
      required: [true, 'City is required'],
      trim    : true,
    },

    address: {
      type: String,
      trim: true,
    },

    location: {
      type: {
        type       : String,
        enum       : ['Point'],
        default    : 'Point',
      },
      coordinates: {
        type    : [Number], // [longitude, latitude]
        default : [0, 0],
      },
    },

    // ─── Media ───────────────────────────────────────────────────────────
    images: [
      {
        url       : { type: String, required: true },
        publicId  : { type: String },          // Cloudinary public ID
        uploadedAt: { type: Date, default: Date.now },
      },
    ],

    // ─── Severity ────────────────────────────────────────────────────────
    severity: {
      type   : String,
      enum   : ['low', 'medium', 'high', 'critical'],
      default: 'medium',
    },

    // ─── Status & Moderation ─────────────────────────────────────────────
    status: {
      type   : String,
      enum   : ['pending', 'verified', 'resolved', 'rejected'],
      default: 'pending',
    },

    resolvedAt : { type: Date },
    resolvedBy : { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    resolution : { type: String },

    // ─── Upvotes & Engagement ─────────────────────────────────────────────
    upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],

    // ─── Relation to Festival ─────────────────────────────────────────────
    festival: {
      type: mongoose.Schema.Types.ObjectId,
      ref : 'Festival',
    },

    // ─── Submitted By ─────────────────────────────────────────────────────
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref : 'User',
    },

    isAnonymous: { type: Boolean, default: false },
  },
  {
    timestamps: true,
    toJSON    : { virtuals: true },
    toObject  : { virtuals: true },
  }
);

// ─── Geospatial Index ─────────────────────────────────────────────────────────
ReportSchema.index({ location: '2dsphere' });
ReportSchema.index({ city: 1 });
ReportSchema.index({ reportType: 1 });
ReportSchema.index({ status: 1 });
ReportSchema.index({ createdAt: -1 });

// ─── Virtual — Upvote Count ───────────────────────────────────────────────────
ReportSchema.virtual('upvoteCount').get(function () {
  return this.upvotes ? this.upvotes.length : 0;
});

module.exports = mongoose.model('Report', ReportSchema);
