const Item = require('../models/Item');
const Claim = require('../models/Claim');

// @desc    Get all items (with filters & search)
// @route   GET /api/items
// @access  Public
exports.getItems = async (req, res, next) => {
  try {
    const { keyword, category, type, location, status, building, sort } = req.query;
    
    let query = { isActive: true };

    if (keyword) {
      query.$text = { $search: keyword };
    }
    if (category) query.category = category;
    if (type) query.type = type;
    if (location) query.location = { $regex: location, $options: 'i' };
    if (building) query.building = { $regex: building, $options: 'i' };
    if (status) query.status = status;

    let sortOption = { createdAt: -1 };
    if (sort === 'oldest') sortOption = { createdAt: 1 };
    if (sort === 'date') sortOption = { dateReported: -1 };

    const items = await Item.find(query)
      .populate('reportedBy', 'name email studentId')
      .sort(sortOption)
      .limit(50);

    res.json({
      success: true,
      count: items.length,
      data: items
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single item
// @route   GET /api/items/:id
// @access  Public
exports.getItem = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id)
      .populate('reportedBy', 'name email studentId phone');

    if (!item || !item.isActive) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    res.json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new item (lost or found)
// @route   POST /api/items
// @access  Private
exports.createItem = async (req, res, next) => {
  try {
    req.body.reportedBy = req.user.id;
    
    const item = await Item.create(req.body);

    res.status(201).json({
      success: true,
      data: item
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update item
// @route   PUT /api/items/:id
// @access  Private
exports.updateItem = async (req, res, next) => {
  try {
    let item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    // Only owner or admin can update
    if (item.reportedBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this item' });
    }

    const allowedFields = ['title', 'description', 'category', 'type', 'location', 'building', 'dateReported', 'contactInfo'];
    const updates = {};
    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) updates[field] = req.body[field];
    }
    item = await Item.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    });

    res.json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete / deactivate item
// @route   DELETE /api/items/:id
// @access  Private
exports.deleteItem = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    if (item.reportedBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    item.isActive = false;
    item.status = 'closed';
    await item.save();

    res.json({ success: true, message: 'Item deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get my reported items
// @route   GET /api/items/my/listings
// @access  Private
exports.getMyItems = async (req, res, next) => {
  try {
    const items = await Item.find({ reportedBy: req.user.id, isActive: true })
      .sort({ createdAt: -1 });

    res.json({ success: true, count: items.length, data: items });
  } catch (error) {
    next(error);
  }
};

// @desc    Get recent items for home page
// @route   GET /api/items/recent
// @access  Public
exports.getRecentItems = async (req, res, next) => {
  try {
    const items = await Item.find({ isActive: true, status: 'open' })
      .populate('reportedBy', 'name')
      .sort({ createdAt: -1 })
      .limit(8);

    res.json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
};
