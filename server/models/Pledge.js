/**
 * models/Pledge.js
 * Mongoose schema for environmental pledges
 */

const mongoose = require('mongoose');

const PledgeSchema = new mongoose.Schema(
  {
    name: {
      type     : String,
      required : [true, 'Name is required'],
      trim     : true,
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },

    city: {
      type    : String,
      required: [true, 'City is required'],
      trim    : true,
    },

    pledgeText: {
      type     : String,
      required : [true, 'Pledge text is required'],
      trim     : true,
      maxlength: [1000, 'Pledge text cannot exceed 1000 characters'],
    },

    // ─── Optional User Link ───────────────────────────────────────────────
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref : 'User',
    },

    // ─── Festival Context ─────────────────────────────────────────────────
    festival: {
      type: mongoose.Schema.Types.ObjectId,
      ref : 'Festival',
    },

    festivalName: { type: String }, // Denormalized for quick display

    // ─── Commitment Level ─────────────────────────────────────────────────
    commitments: [
      {
        type: String,
        enum: [
          'reduce_crackers',
          'eco_idols',
          'public_transport',
          'waste_segregation',
          'plant_trees',
          'spread_awareness',
          'reduce_water_waste',
        ],
      },
    ],

    // ─── Social Sharing ───────────────────────────────────────────────────
    isPublic   : { type: Boolean, default: true  },
    shareCount : { type: Number,  default: 0     },

    // ─── Verification ─────────────────────────────────────────────────────
    isVerified   : { type: Boolean, default: false },
    verifiedAt   : { type: Date },
    pointsAwarded: { type: Number, default: 200 },
  },
  {
    timestamps: true,
    toJSON    : { virtuals: true },
    toObject  : { virtuals: true },
  }
);

// ─── Indexes ──────────────────────────────────────────────────────────────────
PledgeSchema.index({ city: 1 });
PledgeSchema.index({ user: 1 });
PledgeSchema.index({ createdAt: -1 });
PledgeSchema.index({ festival: 1 });

module.exports = mongoose.model('Pledge', PledgeSchema);
