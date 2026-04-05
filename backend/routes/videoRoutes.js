const express = require('express');
const router = express.Router();
const { uploadVideo, getVideos, streamVideo, deleteVideo, getOrgStats, assignVideo, incrementVideoViews } = require('../controllers/videoController');
const { protect, authorize } = require('../middleware/authMiddleware');
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });

router.post('/', protect, authorize('Admin', 'Editor'), upload.single('video'), uploadVideo);
router.get('/', protect, getVideos);
router.get('/stats', protect, getOrgStats);
router.get('/stream/:id', protect, streamVideo);
router.delete('/:id', protect, authorize('Admin', 'Editor'), deleteVideo);
router.put('/assign', protect, authorize('Admin', 'Editor'), assignVideo);

// V9: Accurate Playback Tracking
router.post('/:id/view', protect, incrementVideoViews);

module.exports = router;
