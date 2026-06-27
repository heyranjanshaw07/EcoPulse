/**
 * models/Festival.js
 * Mongoose schema for festival environmental data
 */

const mongoose = require('mongoose');

// ─── Sub-schema for timeline data points ──────────────────────────────────────
const TimelinePointSchema = new mongoose.Schema(
  {
    day          : { type: Number, required: true }, // -7 to +7
    aqi          : { type: Number, required: true, min: 0 },
    noise        : { type: Number, required: true, min: 0 },
    waste        : { type: Number, required: true, min: 0 }, // metric tonnes
    carbonScore  : { type: Number, default: 0 },
    recoveryRate : { type: Number, default: 0, min: 0, max: 100 },
  },
  { _id: false }
);

const FestivalSchema = new mongoose.Schema(
  {
    festivalName: {
      type     : String,
      required : [true, 'Festival name is required'],
      trim     : true,
      maxlength: [100, 'Festival name cannot exceed 100 characters'],
    },

    city: {
      type     : String,
      required : [true, 'City is required'],
      trim     : true,
    },

    state: {
      type: String,
      trim: true,
    },

    country: {
      type    : String,
      default : 'India',
    },

    // ─── Date Range ─────────────────────────────────────────────────────
    startDate: {
      type    : Date,
      required: [true, 'Start date is required'],
    },

    endDate: {
      type    : Date,
      required: [true, 'End date is required'],
    },

    // ─── Peak Day Metrics ────────────────────────────────────────────────
    aqi: {
      type    : Number,
      required: [true, 'AQI value is required'],
      min     : 0,
    },

    noise: {
      type    : Number,
      required: [true, 'Noise level is required'],
      min     : 0,
      max     : 200,
    },

    waste: {
      type    : Number,
      required: [true, 'Waste value is required'],
      min     : 0,
    },

    carbonFootprint: {
      type   : Number,
      default: 0,
    },

    recoveryRate: {
      type   : Number,
      default: 0,
      min    : 0,
      max    : 100,
    },

    // ─── Timeline ────────────────────────────────────────────────────────
    timeline: [TimelinePointSchema],

    // ─── Crowd & Event Details ───────────────────────────────────────────
    estimatedCrowd    : { type: Number, default: 0 },
    firecrackerLevel  : { type: Number, default: 5, min: 0, max: 10 },
    weatherCondition  : { type: String, enum: ['Clear', 'Partly Cloudy', 'Foggy', 'Windy', 'Humid', 'Rainy'] },
    durationDays      : { type: Number, default: 1 },

    // ─── Environmental Scores ────────────────────────────────────────────
    riskScore: {
      type: Number,
      min : 0,
      max : 100,
    },

    ecoScore: {
      type   : Number,
      default: 0,
      min    : 0,
      max    : 100,
    },

    // ─── Metadata ────────────────────────────────────────────────────────
    category: {
      type: String,
      enum: ['religious', 'cultural', 'music', 'food', 'sports', 'other'],
      default: 'cultural',
    },

    isVerified: { type: Boolean, default: false },
    isPublic  : { type: Boolean, default: true  },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref : 'User',
    },

    tags: [{ type: String, trim: true }],
  },
  {
    timestamps: true,
    toJSON    : { virtuals: true },
    toObject  : { virtuals: true },
  }
);

// ─── Indexes ──────────────────────────────────────────────────────────────────
FestivalSchema.index({ city: 1 });
FestivalSchema.index({ festivalName: 1 });
FestivalSchema.index({ startDate: -1 });
FestivalSchema.index({ riskScore: -1 });
FestivalSchema.index({ city: 1, festivalName: 1 });

// ─── Virtual — Duration (days) ────────────────────────────────────────────────
FestivalSchema.virtual('duration').get(function () {
  if (this.startDate && this.endDate) {
    return Math.ceil((this.endDate - this.startDate) / (1000 * 60 * 60 * 24));
  }
  return this.durationDays;
});

// ─── Static — Get City Average AQI ───────────────────────────────────────────
FestivalSchema.statics.getCityAvgAQI = async function (city) {
  const result = await this.aggregate([
    { $match: { city: new RegExp(city, 'i') } },
    { $group: { _id: '$city', avgAQI: { $avg: '$aqi' }, count: { $sum: 1 } } },
  ]);
  return result[0] || null;
};

module.exports = mongoose.model('Festival', FestivalSchema);
