const express = require('express');
const router = express.Router();
const { getAllUsers, getUserById, updateProfile } = require('../controllers/userController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', adminOnly, getAllUsers);
router.get('/:id', adminOnly, getUserById);
router.put('/profile', updateProfile);

module.exports = router;
