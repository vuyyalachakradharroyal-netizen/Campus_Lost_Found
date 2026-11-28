const express = require('express');
const router = express.Router();
const {
  getStats,
  getAllItems,
  adminUpdateItem,
  getUsers
} = require('../controllers/adminController');
const { protect, admin } = require('../middleware/auth');

router.use(protect, admin);

router.get('/stats', getStats);
router.get('/items', getAllItems);
router.put('/items/:id', adminUpdateItem);
router.get('/users', getUsers);

module.exports = router;
