const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/user');

// Signup
router.post('/signup', async (req, res, next) => {
    try {
        const { username, email, password } = req.body || {};

        if (
            typeof username !== 'string' ||
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !username.trim() ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: 'Username, email and password are required'
            });
        }

        const existingUser = await User.findOne({
            $or: [
                { email: email.trim() },
                { username: username.trim() }
            ]
        });

        if (existingUser) {
            return res.status(409).json({
                message: 'Email or username already registered'
            });
        }

        await User.create({
            username: username.trim(),
            email: email.trim(),
            password
        });

        res.status(201).json({
            message: 'User created successfully'
        });

    } catch (err) {
        if (err.code === 11000) {
            return res.status(409).json({
                message: 'Email or username already registered'
            });
        }

        next(err);
    }
});

// Login
router.post('/login', async (req, res, next) => {
    try {
        const { identifier, username, email, password } = req.body || {};

        const loginIdentifier = identifier || email || username;

        if (
            typeof loginIdentifier !== 'string' ||
            !loginIdentifier.trim() ||
            typeof password !== 'string' ||
            !password
        ) {
            return res.status(400).json({
                message: 'Email or username and password are required'
            });
        }

        const user = await User.findOne({
            $or: [
                { email: loginIdentifier.trim() },
                { username: loginIdentifier.trim() }
            ]
        });

        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({
                message: 'Invalid credentials'
            });
        }

        const token = jwt.sign(
            {
                id: user._id,
                email: user.email,
                username: user.username
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '1h'
            }
        );

        res.status(200).json({
            message: 'Login successful',
            token
        });

    } catch (err) {
        next(err);
    }
});

module.exports = router;