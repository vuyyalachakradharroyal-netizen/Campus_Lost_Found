const express = require('express');
const router = express.Router();
const {
  getItems,
  getItem,
  createItem,
  updateItem,
  deleteItem,
  getMyItems,
  getRecentItems
} = require('../controllers/itemController');
const { protect } = require('../middleware/auth');

router.get('/recent', getRecentItems);
router.get('/my/listings', protect, getMyItems);
router.route('/')
  .get(getItems)
  .post(protect, createItem);
router.route('/:id')
  .get(getItem)
  .put(protect, updateItem)
  .delete(protect, deleteItem);

module.exports = router;
