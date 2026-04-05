const Video = require('../models/Video');
const User = require('../models/User');
const fs = require('fs');
const path = require('path');

// Simulate video sensitivity analysis
const processVideo = (video, io) => {
    let progress = 0;
    const organizationRoom = video.organization.toString();

    setTimeout(() => {
        const interval = setInterval(async () => {
            progress += 10;
            await Video.findByIdAndUpdate(video._id, { progress, status: 'Processing' });
            
            io.to(organizationRoom).emit('videoStatusUpdate', {
                videoId: video._id,
                status: 'Processing',
                progress,
                title: video.title
            });

            if (progress >= 100) {
                clearInterval(interval);
                const isSafe = Math.random() > 0.2;
                const finalStatus = isSafe ? 'Safe' : 'Flagged';
                
                await Video.findByIdAndUpdate(video._id, { 
                    status: finalStatus, 
                    progress: 100, 
                    processedAt: new Date() 
                });

                io.to(organizationRoom).emit('videoStatusUpdate', {
                    videoId: video._id,
                    status: finalStatus,
                    progress: 100,
                    title: video.title
                });
            }
        }, 1500);
    }, 500);
};

const uploadVideo = async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ message: 'No media stream provided' });

        const video = await Video.create({
            title: req.body.title || req.file.originalname,
            filename: req.file.filename,
            originalName: req.file.originalname,
            mimeType: req.file.mimetype,
            size: req.file.size,
            uploadedBy: req.user._id,
            organization: req.user.organization,
            assignedTo: [req.user._id]
        });

        const io = req.app.get('socketio');
        processVideo(video, io);
        res.status(201).json(video);
    } catch (error) {
        res.status(500).json({ message: 'Media injection failure' });
    }
};

const getVideos = async (req, res) => {
    try {
        const { sort } = req.query;
        let sortOption = { createdAt: -1 };
        if (sort === 'views') sortOption = { views: -1 };
        if (sort === 'likes') sortOption = { likesCount: -1 };

        let query = { organization: req.user.organization.toString() };

        if (req.user.role === 'Viewer') {
            query.assignedTo = req.user._id;
        }

        const videos = await Video.find(query)
            .populate('uploadedBy', 'username')
            .populate('assignedTo', 'username')
            .sort(sortOption);
            
        res.json(videos);
    } catch (error) {
        res.status(500).json({ message: 'Gallery synchronization failure' });
    }
};

const assignVideo = async (req, res) => {
    try {
        const { videoId, userIds } = req.body;
        const video = await Video.findById(videoId);
        if (!video) return res.status(404).json({ message: 'Asset not found' });
        
        if (video.organization.toString() !== req.user.organization.toString()) {
            return res.status(403).json({ message: 'Unauthorized assignment attempt' });
        }

        video.assignedTo = userIds;
        await video.save();
        res.json({ message: 'Asset access successfully delegated', assignedTo: video.assignedTo });
    } catch (error) {
        res.status(500).json({ message: 'Access delegation failure' });
    }
};

const incrementVideoViews = async (req, res) => {
    try {
        const video = await Video.findById(req.params.id);
        if (!video) return res.status(404).json({ message: 'Asset not found' });

        if (video.organization.toString() !== req.user.organization.toString()) {
            return res.status(403).json({ message: 'Telemetry access blocked' });
        }

        // V9: Accurate playback tracking
        video.views += 1;
        await video.save();
        res.json({ views: video.views });
    } catch (error) {
        res.status(500).json({ message: 'Telemetry synchronization failure' });
    }
};

const getOrgStats = async (req, res) => {
    try {
        const orgId = req.user.organization.toString();
        const totalVideos = await Video.countDocuments({ organization: orgId });
        const safeVideos = await Video.countDocuments({ organization: orgId, status: 'Safe' });
        const totalUsers = await User.countDocuments({ organization: orgId });
        const totalStorage = await Video.aggregate([
            { $match: { organization: req.user.organization } },
            { $group: { _id: null, totalSize: { $sum: '$size' } } }
        ]);

        res.json({
            totalVideos,
            safeVideos,
            totalUsers,
            totalStorage: totalStorage[0]?.totalSize || 0
        });
    } catch (error) {
        res.status(500).json({ message: 'Intelligence telemetry failure' });
    }
};

const streamVideo = async (req, res) => {
    try {
        const video = await Video.findById(req.params.id);
        if (!video) return res.status(404).json({ message: 'Asset not found' });

        if (video.organization.toString() !== req.user.organization.toString()) {
            return res.status(403).json({ message: 'Cross-tenant access blocked' });
        }

        if (req.user.role === 'Viewer' && !video.assignedTo.includes(req.user._id)) {
            return res.status(403).json({ message: 'No assignment protocol detected' });
        }

        if (video.status !== 'Safe' && req.user.role === 'Viewer') {
            return res.status(403).json({ message: 'Access denied: Scanning in progress' });
        }

        // V9: Removed view increment here to prevent range request inflation

        const videoPath = path.join(__dirname, '../uploads', video.filename);
        if (!fs.existsSync(videoPath)) return res.status(404).json({ message: 'Physical block missing' });

        const videoSize = fs.statSync(videoPath).size;
        const range = req.headers.range;

        if (range) {
            const parts = range.replace(/bytes=/, "").split("-");
            const start = parseInt(parts[0], 10);
            const end = parts[1] ? parseInt(parts[1], 10) : videoSize - 1;
            const chunksize = (end - start) + 1;
            const file = fs.createReadStream(videoPath, { start, end });
            const head = {
                'Content-Range': `bytes ${start}-${end}/${videoSize}`,
                'Accept-Ranges': 'bytes',
                'Content-Length': chunksize,
                'Content-Type': video.mimeType,
            };
            res.writeHead(206, head);
            file.pipe(res);
        } else {
            const head = { 'Content-Length': videoSize, 'Content-Type': video.mimeType };
            res.writeHead(200, head);
            fs.createReadStream(videoPath).pipe(res);
        }
    } catch (error) {
        res.status(500).json({ message: 'Stream synchronization failure' });
    }
};

const deleteVideo = async (req, res) => {
    try {
        const video = await Video.findById(req.params.id);
        if (!video) return res.status(404).json({ message: 'Asset not found' });

        const isOwner = video.uploadedBy.toString() === req.user._id.toString();
        const isAdmin = req.user.role === 'Admin';
        
        if (!isOwner && !isAdmin) {
            return res.status(403).json({ message: 'Unauthorized asset disposal' });
        }

        if (video.organization.toString() !== req.user.organization.toString()) {
            return res.status(403).json({ message: 'Unauthorized asset disposal attempt' });
        }

        const videoPath = path.join(__dirname, '../uploads', video.filename);
        if (fs.existsSync(videoPath)) fs.unlinkSync(videoPath);

        await Video.findByIdAndDelete(req.params.id);
        res.json({ message: 'Asset successfully decommissioned' });
    } catch (error) {
        res.status(500).json({ message: 'Resource disposal sync error' });
    }
};

module.exports = {
    uploadVideo, getVideos, streamVideo, deleteVideo, getOrgStats, assignVideo, incrementVideoViews
};
