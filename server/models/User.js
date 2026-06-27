/**
 * models/User.js
 * Mongoose schema for platform users
 */

const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const UserSchema = new mongoose.Schema(
  {
    name: {
      type     : String,
      required : [true, 'Name is required'],
      trim     : true,
      minlength: [2,  'Name must be at least 2 characters'],
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },

    email: {
      type     : String,
      required : [true, 'Email is required'],
      unique   : true,
      lowercase: true,
      trim     : true,
      match    : [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },

    password: {
      type     : String,
      required : [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select   : false, // Never returned in queries by default
    },

    avatar: {
      type    : String,
      default : 'https://res.cloudinary.com/default/image/upload/v1/ecoecho/avatar.png',
    },

    role: {
      type    : String,
      enum    : ['user', 'admin', 'moderator'],
      default : 'user',
    },

    // ─── Gamification ───────────────────────────────────────────────────
    points: {
      type    : Number,
      default : 0,
      min     : 0,
    },

    badges: [
      {
        name      : { type: String, required: true },
        icon      : { type: String },
        earnedAt  : { type: Date, default: Date.now },
        description: { type: String },
      },
    ],

    // ─── Location ────────────────────────────────────────────────────────
    city: {
      type: String,
      trim: true,
    },

    // ─── Activity ────────────────────────────────────────────────────────
    reportsCount : { type: Number, default: 0 },
    pledgesCount : { type: Number, default: 0 },
    storiesShared: { type: Number, default: 0 },

    isActive: {
      type   : Boolean,
      default: true,
    },

    lastLogin: {
      type: Date,
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt automatically
    toJSON    : { virtuals: true },
    toObject  : { virtuals: true },
  }
);

// ─── Indexes ──────────────────────────────────────────────────────────────────
UserSchema.index({ email: 1 });
UserSchema.index({ points: -1 });
UserSchema.index({ city: 1 });

// ─── Pre-save Hook — Hash Password ────────────────────────────────────────────
UserSchema.pre('save', async function (next) {
  // Only hash if password was modified
  if (!this.isModified('password')) return next();

  try {
    const salt    = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// ─── Instance Method — Compare Password ───────────────────────────────────────
UserSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

// ─── Instance Method — Add Points ─────────────────────────────────────────────
UserSchema.methods.addPoints = async function (pts) {
  this.points += pts;
  await this.save();
  return this.points;
};

// ─── Instance Method — Award Badge ────────────────────────────────────────────
UserSchema.methods.awardBadge = async function (badge) {
  const alreadyHas = this.badges.some(b => b.name === badge.name);
  if (!alreadyHas) {
    this.badges.push(badge);
    await this.save();
  }
  return this.badges;
};

// ─── Virtual — Level ──────────────────────────────────────────────────────────
UserSchema.virtual('level').get(function () {
  if (this.points >= 500) return 'Green Hero';
  if (this.points >= 300) return 'Eco Warrior';
  if (this.points >= 100) return 'Earth Protector';
  return 'Newcomer';
});

module.exports = mongoose.model('User', UserSchema);
