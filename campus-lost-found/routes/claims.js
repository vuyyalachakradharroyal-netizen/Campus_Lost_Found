const express = require('express');
const router = express.Router();
const {
  createClaim,
  getMyClaims,
  getReceivedClaims,
  reviewClaim,
  getAllClaims
} = require('../controllers/claimController');
const { protect, admin } = require('../middleware/auth');

router.post('/', protect, createClaim);
router.get('/my', protect, getMyClaims);
router.get('/received', protect, getReceivedClaims);
router.put('/:id/review', protect, reviewClaim);
router.get('/', protect, admin, getAllClaims);

module.exports = router;
