const Claim = require('../models/Claim');
const Item = require('../models/Item');

// @desc    Submit a claim
// @route   POST /api/claims
// @access  Private
exports.createClaim = async (req, res, next) => {
  try {
    const { itemId, message, proofDescription } = req.body;

    const item = await Item.findById(itemId);
    if (!item || !item.isActive) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    if (item.status !== 'open') {
      return res.status(400).json({ success: false, message: 'Item is no longer open for claims' });
    }

    // Prevent claiming own item
    if (item.reportedBy.toString() === req.user.id) {
      return res.status(400).json({ success: false, message: 'You cannot claim your own item' });
    }

    // Check for existing pending claim by this user
    const existing = await Claim.findOne({
      item: itemId,
      claimedBy: req.user.id,
      status: 'pending'
    });

    if (existing) {
      return res.status(400).json({ success: false, message: 'You already have a pending claim on this item' });
    }

    const claim = await Claim.create({
      item: itemId,
      claimedBy: req.user.id,
      message,
      proofDescription
    });

    const populated = await Claim.findById(claim._id)
      .populate('item', 'title type category')
      .populate('claimedBy', 'name email');

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Get my claims
// @route   GET /api/claims/my
// @access  Private
exports.getMyClaims = async (req, res, next) => {
  try {
    const claims = await Claim.find({ claimedBy: req.user.id })
      .populate('item', 'title type category location status image')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: claims.length, data: claims });
  } catch (error) {
    next(error);
  }
};

// @desc    Get claims on my items (for item owners)
// @route   GET /api/claims/received
// @access  Private
exports.getReceivedClaims = async (req, res, next) => {
  try {
    const myItems = await Item.find({ reportedBy: req.user.id }).select('_id');
    const itemIds = myItems.map(i => i._id);

    const claims = await Claim.find({ item: { $in: itemIds } })
      .populate('item', 'title type category')
      .populate('claimedBy', 'name email studentId phone')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: claims.length, data: claims });
  } catch (error) {
    next(error);
  }
};

// @desc    Review claim (approve / reject) - owner or admin
// @route   PUT /api/claims/:id/review
// @access  Private
exports.reviewClaim = async (req, res, next) => {
  try {
    const { status, reviewNote } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be approved or rejected' });
    }

    const claim = await Claim.findById(req.params.id).populate('item');

    if (!claim) {
      return res.status(404).json({ success: false, message: 'Claim not found' });
    }

    // Only item owner or admin can review
    const isOwner = claim.item.reportedBy.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized to review this claim' });
    }

    if (claim.status !== 'pending') {
      return res.status(400).json({ success: false, message: 'Claim already reviewed' });
    }

    claim.status = status;
    claim.reviewNote = reviewNote || '';
    claim.reviewedBy = req.user.id;
    claim.reviewedAt = new Date();
    await claim.save();

    // If approved, update item status
    if (status === 'approved') {
      await Item.findByIdAndUpdate(claim.item._id, { status: 'claimed' });
      
      // Reject other pending claims on same item
      await Claim.updateMany(
        { item: claim.item._id, _id: { $ne: claim._id }, status: 'pending' },
        { status: 'rejected', reviewNote: 'Another claim was approved', reviewedAt: new Date() }
      );
    }

    const updated = await Claim.findById(claim._id)
      .populate('item', 'title type status')
      .populate('claimedBy', 'name email');

    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all claims (Admin)
// @route   GET /api/claims
// @access  Private/Admin
exports.getAllClaims = async (req, res, next) => {
  try {
    const claims = await Claim.find()
      .populate('item', 'title type category location')
      .populate('claimedBy', 'name email studentId')
      .populate('reviewedBy', 'name')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: claims.length, data: claims });
  } catch (error) {
    next(error);
  }
};
