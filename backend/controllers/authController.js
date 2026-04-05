const User = require('../models/User');
const Organization = require('../models/Organization');
const Video = require('../models/Video');
const jwt = require('jsonwebtoken');

const registerUser = async (req, res) => {
    const { username, email, password, organizationName, role } = req.body;
    try {
        let organization = await Organization.findOne({ name: organizationName });
        if (!organization) {
            organization = await Organization.create({ name: organizationName });
        }
        const userExists = await User.findOne({ email });
        if (userExists) return res.status(400).json({ message: 'Associate already exists in database' });

        const user = await User.create({
            username, email, password,
            organization: organization._id,
            role: role || 'Viewer',
        });

        if (user) {
            res.status(201).json({
                _id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                organization: organization.name,
                organizationId: organization._id,
                token: generateToken(user._id),
            });
        }
    } catch (error) {
        res.status(500).json({ message: 'Infrastructure registration failure' });
    }
};

const loginUser = async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email }).populate('organization');
        if (user && (await user.matchPassword(password))) {
            res.json({
                _id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                organization: user.organization.name,
                organizationId: user.organization._id,
                token: generateToken(user._id),
            });
        } else {
            res.status(401).json({ message: 'Invalid credentials detected' });
        }
    } catch (err) {
        res.status(500).json({ message: 'Authentication sync failure' });
    }
};

const getOrganizationUsers = async (req, res) => {
    try {
        // Robust query using the organization ID string from req.user
        const orgId = req.user.organization.toString();
        const users = await User.find({ organization: orgId }).select('-password').sort({ createdAt: -1 });
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'User audit synchronization failure' });
    }
};

const deleteUser = async (req, res) => {
    try {
        const userToDelete = await User.findById(req.params.id);
        if (!userToDelete) return res.status(404).json({ message: 'User not found' });
        
        if (userToDelete.organization.toString() !== req.user.organization.toString()) {
            return res.status(403).json({ message: 'Cross-tenant deletion prohibited' });
        }

        if (userToDelete._id.toString() === req.user._id.toString()) {
            return res.status(400).json({ message: 'Cannot deactivate active administrative session' });
        }

        await User.findByIdAndDelete(req.params.id);
        res.json({ message: 'Associate removed from network' });
    } catch (error) {
        res.status(500).json({ message: 'Resource deallocation failure' });
    }
};

const updateUserRole = async (req, res) => {
    try {
        const targetUser = await User.findById(req.params.id);
        if (!targetUser) return res.status(404).json({ message: 'User not found' });

        if (targetUser.organization.toString() !== req.user.organization.toString()) {
            return res.status(403).json({ message: 'Unauthorized role modification' });
        }

        targetUser.role = req.body.role || targetUser.role;
        await targetUser.save();
        res.json({ message: 'Associate role permissions upgraded' });
    } catch (error) {
        res.status(500).json({ message: 'Role modification sync error' });
    }
};

const toggleLikeVideo = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        const video = await Video.findById(req.params.videoId);

        if (!video) return res.status(404).json({ message: 'Video asset not found' });

        const isLiked = user.likedVideos.includes(video._id);

        if (isLiked) {
            user.likedVideos = user.likedVideos.filter(id => id.toString() !== video._id.toString());
            video.likesCount = Math.max(0, video.likesCount - 1);
        } else {
            user.likedVideos.push(video._id);
            video.likesCount += 1;
        }

        await user.save();
        await video.save();

        res.json({ isLiked: !isLiked, likesCount: video.likesCount });
    } catch (error) {
        res.status(500).json({ message: 'Interaction sync failure' });
    }
};

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

module.exports = { registerUser, loginUser, getOrganizationUsers, deleteUser, updateUserRole, toggleLikeVideo };
