const Item = require('../models/Item');
const Claim = require('../models/Claim');
const User = require('../models/User');

// @desc    Get dashboard statistics using aggregation
// @route   GET /api/admin/stats
// @access  Private/Admin
exports.getStats = async (req, res, next) => {
  try {
    // Parallel aggregations for performance
    const [
      itemsByType,
      itemsByCategory,
      itemsByStatus,
      itemsByLocation,
      claimsByStatus,
      recoveryStats,
      monthlyTrend,
      recentItems,
      totalUsers
    ] = await Promise.all([
      // Items by type
      Item.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$type', count: { $sum: 1 } } }
      ]),

      // Items by category
      Item.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),

      // Items by status
      Item.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),

      // Items by location / building
      Item.aggregate([
        { $match: { isActive: true } },
        {
          $group: {
            _id: '$location',
            lost: { $sum: { $cond: [{ $eq: ['$type', 'lost'] }, 1, 0] } },
            found: { $sum: { $cond: [{ $eq: ['$type', 'found'] }, 1, 0] } },
            total: { $sum: 1 }
          }
        },
        { $sort: { total: -1 } },
        { $limit: 10 }
      ]),

      // Claims by status
      Claim.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),

      // Recovery rate
      Item.aggregate([
        { $match: { isActive: true } },
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            resolved: {
              $sum: {
                $cond: [{ $in: ['$status', ['claimed', 'resolved']] }, 1, 0]
              }
            }
          }
        },
        {
          $project: {
            _id: 0,
            totalItems: '$total',
            resolvedItems: '$resolved',
            recoveryRate: {
              $cond: [
                { $eq: ['$total', 0] },
                0,
                { $round: [{ $multiply: [{ $divide: ['$resolved', '$total'] }, 100] }, 1] }
              ]
            }
          }
        }
      ]),

      // Monthly trend (last 6 months)
      Item.aggregate([
        {
          $match: {
            isActive: true,
            createdAt: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 6)) }
          }
        },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' },
              type: '$type'
            },
            count: { $sum: 1 }
          }
        },
        {
          $group: {
            _id: { year: '$_id.year', month: '$_id.month' },
            lost: { $sum: { $cond: [{ $eq: ['$_id.type', 'lost'] }, '$count', 0] } },
            found: { $sum: { $cond: [{ $eq: ['$_id.type', 'found'] }, '$count', 0] } }
          }
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } }
      ]),

      // Recent 5 items
      Item.find({ isActive: true })
        .populate('reportedBy', 'name')
        .sort({ createdAt: -1 })
        .limit(5)
        .select('title type category location status createdAt'),

      // Total users
      User.countDocuments()
    ]);

    res.json({
      success: true,
      data: {
        itemsByType,
        itemsByCategory,
        itemsByStatus,
        itemsByLocation,
        claimsByStatus,
        recovery: recoveryStats[0] || { totalItems: 0, resolvedItems: 0, recoveryRate: 0 },
        monthlyTrend,
        recentItems,
        totalUsers
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all items (Admin)
// @route   GET /api/admin/items
// @access  Private/Admin
exports.getAllItems = async (req, res, next) => {
  try {
    const items = await Item.find()
      .populate('reportedBy', 'name email studentId')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: items.length, data: items });
  } catch (error) {
    next(error);
  }
};

// @desc    Update any item status (Admin)
// @route   PUT /api/admin/items/:id
// @access  Private/Admin
exports.adminUpdateItem = async (req, res, next) => {
  try {
    const allowedFields = ['status', 'isActive', 'title', 'description', 'category', 'type', 'location', 'building', 'contactInfo'];
    const updates = {};
    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) updates[field] = req.body[field];
    }
    const item = await Item.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    }).populate('reportedBy', 'name email');

    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    res.json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users (Admin)
// @route   GET /api/admin/users
// @access  Private/Admin
exports.getUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ success: true, count: users.length, data: users });
  } catch (error) {
    next(error);
  }
};
