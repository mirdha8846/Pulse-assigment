const express = require('express');
const router = express.Router();
const { registerUser, loginUser, getOrganizationUsers, deleteUser, updateUserRole, toggleLikeVideo } = require('../controllers/authController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/register', registerUser);
router.post('/login', loginUser);

// User Engagement
router.post('/users/like/:videoId', protect, toggleLikeVideo);

// Admin & Editor User Management (V8)
router.get('/users', protect, authorize('Admin', 'Editor'), getOrganizationUsers);
router.delete('/users/:id', protect, authorize('Admin'), deleteUser);
router.put('/users/:id/role', protect, authorize('Admin'), updateUserRole);

module.exports = router;
