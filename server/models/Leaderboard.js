/**
 * models/Leaderboard.js
 * Mongoose schema for city environmental leaderboard
 */

const mongoose = require('mongoose');

const LeaderboardSchema = new mongoose.Schema(
  {
    city: {
      type    : String,
      required: [true, 'City is required'],
      unique  : true,
      trim    : true,
    },

    state  : { type: String, trim: true },
    country: { type: String, default: 'India' },

    // ─── Environmental Scores ────────────────────────────────────────────
    ecoScore: {
      type    : Number,
      required: true,
      default : 0,
      min     : 0,
      max     : 100,
    },

    recoveryRate: {
      type   : Number,
      default: 0,
      min    : 0,
      max    : 100,
    },

    aqiRecovery: {
      type   : Number,
      default: 0,
      min    : 0,
      max    : 100,
    },

    noiseRecovery: {
      type   : Number,
      default: 0,
      min    : 0,
      max    : 100,
    },

    wasteRecovery: {
      type   : Number,
      default: 0,
      min    : 0,
      max    : 100,
    },

    // ─── Current Metrics ─────────────────────────────────────────────────
    currentAQI   : { type: Number, default: 0 },
    currentNoise : { type: Number, default: 0 },
    currentWaste : { type: Number, default: 0 },

    // ─── Badge / Tier ─────────────────────────────────────────────────────
    badge: {
      type   : String,
      enum   : ['Green Hero', 'Moderate', 'Critical', 'Unranked'],
      default: 'Unranked',
    },

    rank: {
      type   : Number,
      default: 0,
    },

    // ─── Historical Data ──────────────────────────────────────────────────
    festivalHistory: [
      {
        festivalName : String,
        year         : Number,
        peakAQI      : Number,
        recoveryDays : Number,
        ecoScore     : Number,
      },
    ],

    // ─── Pledge Count ─────────────────────────────────────────────────────
    pledgeCount: { type: Number, default: 0 },

    lastUpdated: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
    toJSON    : { virtuals: true },
    toObject  : { virtuals: true },
  }
);

// ─── Indexes ──────────────────────────────────────────────────────────────────
LeaderboardSchema.index({ ecoScore: -1 });
LeaderboardSchema.index({ recoveryRate: -1 });
LeaderboardSchema.index({ rank: 1 });

// ─── Pre-save — Compute badge automatically ───────────────────────────────────
LeaderboardSchema.pre('save', function (next) {
  if (this.recoveryRate >= 80)      this.badge = 'Green Hero';
  else if (this.recoveryRate >= 55) this.badge = 'Moderate';
  else if (this.recoveryRate >= 0)  this.badge = 'Critical';
  else                              this.badge = 'Unranked';
  this.lastUpdated = new Date();
  next();
});

// ─── Static — Refresh All Ranks ───────────────────────────────────────────────
LeaderboardSchema.statics.refreshRanks = async function () {
  const cities = await this.find().sort({ ecoScore: -1 });
  const bulkOps = cities.map((city, index) => ({
    updateOne: {
      filter: { _id: city._id },
      update: { $set: { rank: index + 1 } },
    },
  }));
  if (bulkOps.length > 0) await this.bulkWrite(bulkOps);
};

module.exports = mongoose.model('Leaderboard', LeaderboardSchema);
