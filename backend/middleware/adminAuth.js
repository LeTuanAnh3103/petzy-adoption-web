// backend/middleware/adminAuth.js
const jwt = require('jsonwebtoken');
const User = require('../models/User');

module.exports = async function(req, res, next) {
    try {
        // Lấy token từ header
        const token = req.header('x-auth-token');

        // Kiểm tra nếu không có token
        if (!token) {
            return res.status(401).json({ msg: 'No token, authorization denied' });
        }

        // Xác thực token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded.user;

        // Kiểm tra xem user có phải admin không
        const user = await User.findById(req.user.id);

        if (user && user.role === 'admin') {
            next(); // Là admin, cho phép đi tiếp
        } else {
            res.status(403).json({ msg: 'Access denied. Admin authorization required.' });
        }
    } catch (err) {
        console.error('AdminAuth Error:', err.message);
        if (err.name === 'JsonWebTokenError') {
            return res.status(401).json({ msg: 'Token is not valid' });
        }
        res.status(500).json({ msg: 'Server Error' });
    }
};
