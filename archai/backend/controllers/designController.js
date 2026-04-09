const Design = require('../models/Design');
const User = require('../models/User');
const { v4: uuidv4 } = require('uuid');

// @GET /api/designs - Get all designs for current user
exports.getDesigns = async (req, res) => {
  try {
    const designs = await Design.find({ user: req.user._id })
      .sort({ updatedAt: -1 })
      .select('-versions');
    res.json({ designs });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @POST /api/designs - Create new design
exports.createDesign = async (req, res) => {
  try {
    const { name, style, landWidth, landLength, floors } = req.body;

    const defaultRooms = [
      { id: uuidv4(), name: 'Living Room', type: 'living', width: 6, length: 5, height: 3.2, positionX: 0, positionY: 0, positionZ: 0 },
      { id: uuidv4(), name: 'Kitchen', type: 'kitchen', width: 4, length: 4, height: 3.2, positionX: 6, positionY: 0, positionZ: 0 },
      { id: uuidv4(), name: 'Master Bedroom', type: 'bedroom', width: 5, length: 4, height: 3.2, positionX: 0, positionY: 0, positionZ: 5 },
      { id: uuidv4(), name: 'Bathroom', type: 'bathroom', width: 3, length: 2.5, height: 3.2, positionX: 5, positionY: 0, positionZ: 5 },
    ];

    const design = await Design.create({
      user: req.user._id,
      name: name || 'Untitled Design',
      style: style || 'modern',
      landWidth: landWidth || 20,
      landLength: landLength || 15,
      floors: floors || 1,
      rooms: defaultRooms
    });

    // Update user design count
    await User.findByIdAndUpdate(req.user._id, { $inc: { designsCount: 1 } });

    res.status(201).json({ design });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @GET /api/designs/:id - Get single design
exports.getDesign = async (req, res) => {
  try {
    const design = await Design.findOne({ _id: req.params.id, user: req.user._id });
    if (!design) return res.status(404).json({ message: 'Design not found' });
    res.json({ design });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @PUT /api/designs/:id - Update design
exports.updateDesign = async (req, res) => {
  try {
    const design = await Design.findOne({ _id: req.params.id, user: req.user._id });
    if (!design) return res.status(404).json({ message: 'Design not found' });

    const allowedFields = [
      'name', 'description', 'style', 'landWidth', 'landLength', 'floors',
      'rooms', 'roofType', 'exteriorMaterial', 'exteriorColor',
      'sunlightScore', 'ventilationScore', 'energyScore', 'status', 'thumbnail'
    ];

    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) design[field] = req.body[field];
    });

    await design.save();
    res.json({ design });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @DELETE /api/designs/:id - Delete design
exports.deleteDesign = async (req, res) => {
  try {
    const design = await Design.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!design) return res.status(404).json({ message: 'Design not found' });
    await User.findByIdAndUpdate(req.user._id, { $inc: { designsCount: -1 } });
    res.json({ message: 'Design deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @POST /api/designs/:id/version - Save version snapshot
exports.saveVersion = async (req, res) => {
  try {
    const design = await Design.findOne({ _id: req.params.id, user: req.user._id });
    if (!design) return res.status(404).json({ message: 'Design not found' });

    const snapshot = {
      label: req.body.label || `v${design.versions.length + 1}`,
      savedAt: new Date(),
      snapshot: {
        rooms: design.rooms,
        style: design.style,
        exteriorColor: design.exteriorColor,
        estimatedCost: design.estimatedCost
      }
    };

    design.versions.push(snapshot);
    if (design.versions.length > 20) design.versions.shift(); // keep max 20 versions
    await design.save();

    res.json({ message: 'Version saved', version: snapshot });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @POST /api/designs/:id/duplicate - Duplicate design
exports.duplicateDesign = async (req, res) => {
  try {
    const original = await Design.findOne({ _id: req.params.id, user: req.user._id });
    if (!original) return res.status(404).json({ message: 'Design not found' });

    const copy = await Design.create({
      user: req.user._id,
      name: original.name + ' (Copy)',
      style: original.style,
      landWidth: original.landWidth,
      landLength: original.landLength,
      floors: original.floors,
      rooms: original.rooms,
      roofType: original.roofType,
      exteriorMaterial: original.exteriorMaterial,
      exteriorColor: original.exteriorColor
    });

    await User.findByIdAndUpdate(req.user._id, { $inc: { designsCount: 1 } });
    res.status(201).json({ design: copy });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
