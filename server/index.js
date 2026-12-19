require('dotenv').config();

const express = require('express');
const cors = require('cors');

const connectDB = require('./config/db');
const taskRoutes = require('./routes/taskRoutes');
const authRouter = require('./routes/authRouter');
const auth = require('./middleware/auth');
const errorHandler = require('./middleware/errorMiddleware');

const app = express();

// Middleware
app.use(cors({
    origin: process.env.UI_URI || 'http://localhost:5173'
}));

app.use(express.json({ limit: '10kb' }));

// Welcome route
app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Welcome to the ToDoApp REST API'
    });
});

// Authentication routes
app.use('/api/auth', authRouter);

// Protected task routes using JWT token
app.use('/api/tasks', auth, taskRoutes);

// Handle undefined routes
app.use((req, res, next) => {
    const error = new Error(`Route not found: ${req.originalUrl}`);
    error.statusCode = 404;
    next(error);
});

// Error handling middleware
app.use(errorHandler);

// Start server after database connection
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET is missing');
        }

        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Unable to start server:', error.message);
        process.exit(1);
    }
};

startServer();