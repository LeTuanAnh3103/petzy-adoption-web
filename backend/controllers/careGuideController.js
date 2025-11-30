const CareGuide = require('../models/CareGuide');

// Public: list approved guides
exports.listApproved = async (req, res) => {
  try {
    const { species, q } = req.query;
    const filter = { isApproved: true };
    if (species) filter.species = species;
    if (q) filter.title = { $regex: q, $options: 'i' };
    const guides = await CareGuide.find(filter).sort({ createdAt: -1 });
    res.json(guides);
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
};

// Public: get by id or slug; increment views
exports.getOne = async (req, res) => {
  try {
    const { id } = req.params;
    const isMongoId = id.match(/^[a-f\d]{24}$/i);
    const guide = await CareGuide.findOne(
      isMongoId ? { _id: id, isApproved: true } : { slug: id, isApproved: true }
    );
    if (!guide) return res.status(404).json({ msg: 'Not found' });
    guide.views += 1;
    await guide.save();
    res.json(guide);
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
};

// Admin: list all or pending
exports.listPending = async (req, res) => {
  try {
    const guides = await CareGuide.find({ isApproved: false }).sort({ createdAt: -1 });
    res.json(guides);
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
};

exports.listAll = async (req, res) => {
  try {
    const guides = await CareGuide.find({}).sort({ createdAt: -1 });
    res.json(guides);
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const data = req.body;
    const slug = data.slug || data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const existing = await CareGuide.findOne({ slug });
    if (existing) return res.status(400).json({ msg: 'Slug already exists' });
    const guide = await CareGuide.create({
      ...data,
      slug,
      author: req.user?.id,
    });
    res.status(201).json(guide);
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const update = req.body;
    if (update.title && !update.slug) {
      update.slug = update.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    }
    const guide = await CareGuide.findByIdAndUpdate(id, update, { new: true });
    if (!guide) return res.status(404).json({ msg: 'Not found' });
    res.json(guide);
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const { id } = req.params;
    const guide = await CareGuide.findByIdAndDelete(id);
    if (!guide) return res.status(404).json({ msg: 'Not found' });
    res.json({ msg: 'Deleted' });
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
};

exports.approve = async (req, res) => {
  try {
    const { id } = req.params;
    const guide = await CareGuide.findById(id);
    if (!guide) return res.status(404).json({ msg: 'Not found' });
    guide.isApproved = true;
    await guide.save();
    res.json(guide);
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
};
