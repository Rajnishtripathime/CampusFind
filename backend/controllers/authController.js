
const User = require('../models/user');
const generateToken = require('../utils/generateToken');

// REGISTER
const registerUser = async (req, res) => {
    try {
        const { name, email, password, college, studentId } = req.body;

        if (!name || !email || !password || !college) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields'
            });
        }

        const userExists = await User.findOne({
            email: email.toLowerCase()
        });

        if (userExists) {
            return res.status(409).json({
                success: false,
                message: 'Email already registered'
            });
        }

        const user = await User.create({
            name,
            email,
            password,
            college,
            studentId
        });

        res.status(201).json({
            success: true,
            message: 'Registration successful',
            token: generateToken(user._id),
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                college: user.college,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// LOGIN
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({
            email: email?.toLowerCase()
        }).select('+password');

        if (!user || !(await user.comparePassword(password || ''))) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        res.json({
            success: true,
            message: 'Login successful',
            token: generateToken(user._id),
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                college: user.college,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// GET PROFILE
const getProfile = async (req, res) => {
    res.json({
        success: true,
        user: req.user
    });
};

module.exports = {
    registerUser,
    loginUser,
    getProfile
};
