const mongoose = require('mongoose');
const Task = require('../models/Task');

const allowedFields = [
    'title',
    'description',
    'isCompleted',
    'dueDate'
];

// Validate task information
const validateTaskData = (data, isUpdate = false) => {

    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        return 'Invalid request body';
    }

    const fields = Object.keys(data);

    if (fields.length === 0) {
        return 'Request body cannot be empty';
    }

    if (fields.some(field => !allowedFields.includes(field))) {
        return 'Invalid task field provided';
    }

    if (!isUpdate && !data.title) {
        return 'Task title is required';
    }

    if ('title' in data) {
        if (
            typeof data.title !== 'string' ||
            !data.title.trim()
        ) {
            return 'Task title cannot be empty';
        }

        if (data.title.trim().length > 100) {
            return 'Task title cannot exceed 100 characters';
        }
    }

    if (
        'description' in data &&
        typeof data.description !== 'string'
    ) {
        return 'Description must be a string';
    }

    if (
        'isCompleted' in data &&
        typeof data.isCompleted !== 'boolean'
    ) {
        return 'Completion status must be true or false';
    }

    if (
        'dueDate' in data &&
        data.dueDate !== null &&
        (
            typeof data.dueDate !== 'string' ||
            Number.isNaN(Date.parse(data.dueDate))
        )
    ) {
        return 'Invalid due date';
    }

    return null;
};


// CREATE TASK
const createTask = async (req, res, next) => {

    try {

        const tasks = Array.isArray(req.body)
            ? req.body
            : [req.body];

        if (tasks.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'At least one task is required'
            });
        }

        for (const task of tasks) {

            const error = validateTaskData(task);

            if (error) {
                return res.status(400).json({
                    success: false,
                    message: error
                });
            }
        }

        const createdTasks = await Task.insertMany(
            tasks.map(task => ({
                ...task,
                owner: req.user.id
            }))
        );

        res.status(201).json({
            success: true,
            message: 'Task created successfully',
            count: createdTasks.length,
            data: createdTasks
        });

    } catch (error) {
        next(error);
    }
};


// READ ALL TASKS
const getAllTasks = async (req, res, next) => {

    try {

        const filter = {
            owner: req.user.id
        };

        if (req.query.completed !== undefined) {

            if (!['true', 'false'].includes(req.query.completed)) {
                return res.status(400).json({
                    success: false,
                    message: 'Completed must be true or false'
                });
            }

            filter.isCompleted =
                req.query.completed === 'true';
        }

        const tasks = await Task.find(filter)
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: tasks.length,
            data: tasks
        });

    } catch (error) {
        next(error);
    }
};


// READ SINGLE TASK
const getTaskById = async (req, res, next) => {

    try {

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid task ID'
            });
        }

        const task = await Task.findOne({
            _id: id,
            owner: req.user.id
        });

        if (!task) {
            return res.status(404).json({
                success: false,
                message: 'Task not found'
            });
        }

        res.status(200).json({
            success: true,
            data: task
        });

    } catch (error) {
        next(error);
    }
};


// UPDATE TASK
const updateTask = async (req, res, next) => {

    try {

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid task ID'
            });
        }

        const validationError =
            validateTaskData(req.body, true);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const task = await Task.findOneAndUpdate(
            {
                _id: id,
                owner: req.user.id
            },
            {
                $set: req.body
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!task) {
            return res.status(404).json({
                success: false,
                message: 'Task not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Task updated successfully',
            data: task
        });

    } catch (error) {
        next(error);
    }
};


// DELETE TASK
const deleteTask = async (req, res, next) => {

    try {

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid task ID'
            });
        }

        const task = await Task.findOneAndDelete({
            _id: id,
            owner: req.user.id
        });

        if (!task) {
            return res.status(404).json({
                success: false,
                message: 'Task not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Task deleted successfully'
        });

    } catch (error) {
        next(error);
    }
};


module.exports = {
    createTask,
    getAllTasks,
    getTaskById,
    updateTask,
    deleteTask
};