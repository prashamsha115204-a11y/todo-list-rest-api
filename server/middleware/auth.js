const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

module.exports = (req, res, next) => {
    const authHeader = req.get('Authorization') || '';
    const match = /^Bearer (\S+)$/i.exec(authHeader);

    if (!match) {
        return res.status(401).json({
            message: 'Please log in to continue'
        });
    }

    const token = match[1];
    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            {
                algorithms: ['HS256']
            }
        );

        if (!mongoose.isValidObjectId(decoded.id)) {
            return res.status(401).json({
                message: 'Invalid session'
            });
        }

        req.user = decoded;

        next();

    } catch {
        return res.status(401).json({
            message: 'Invalid or expired token. Please log in again.'
        });
    }
};