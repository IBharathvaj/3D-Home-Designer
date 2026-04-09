const mongoose = require('mongoose');

const RoomSchema = new mongoose.Schema({
  id: String,
  name: String,
  type: { type: String, enum: ['living', 'bedroom', 'kitchen', 'bathroom', 'study', 'dining', 'garage', 'other'] },
  width: { type: Number, default: 5 },
  length: { type: Number, default: 5 },
  height: { type: Number, default: 3 },
  positionX: { type: Number, default: 0 },
  positionY: { type: Number, default: 0 },
  positionZ: { type: Number, default: 0 },
  floorMaterial: { type: String, default: 'wood' },
  wallMaterial: { type: String, default: 'plaster' },
  wallColor: { type: String, default: '#F0EDE8' },
  objects: { type: Array, default: [] }
});

const DesignSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Design name is required'],
    trim: true,
    default: 'Untitled Design'
  },
  description: {
    type: String,
    default: ''
  },
  thumbnail: {
    type: String,
    default: ''
  },
  style: {
    type: String,
    enum: ['modern', 'wooden', 'natural', 'minimal', 'luxury', 'industrial', 'traditional'],
    default: 'modern'
  },
  // Land dimensions
  landWidth: { type: Number, default: 20 },
  landLength: { type: Number, default: 15 },
  // Floors
  floors: { type: Number, default: 1 },
  // Rooms array
  rooms: [RoomSchema],
  // Global settings
  roofType: { type: String, default: 'gabled' },
  exteriorMaterial: { type: String, default: 'plaster' },
  exteriorColor: { type: String, default: '#E8E2D8' },
  // Calculated
  totalArea: { type: Number, default: 0 },
  estimatedCost: { type: Number, default: 0 },
  // Environmental scores
  sunlightScore: { type: Number, default: 0 },
  ventilationScore: { type: Number, default: 0 },
  energyScore: { type: Number, default: 0 },
  // Version history (snapshots)
  versions: [{
    label: String,
    savedAt: { type: Date, default: Date.now },
    snapshot: mongoose.Schema.Types.Mixed
  }],
  // Collaboration
  isPublic: { type: Boolean, default: false },
  shareToken: { type: String, default: '' },
  status: {
    type: String,
    enum: ['draft', 'in_progress', 'completed'],
    default: 'draft'
  }
}, { timestamps: true });

// Auto-calculate total area before save
DesignSchema.pre('save', function (next) {
  this.totalArea = this.rooms.reduce((sum, r) => sum + (r.width * r.length), 0);
  this.estimatedCost = Math.round(this.totalArea * 3200 * 100) / 100; // ₹3200/sqft baseline
  next();
});

module.exports = mongoose.model('Design', DesignSchema);
