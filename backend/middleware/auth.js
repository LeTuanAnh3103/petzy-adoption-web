// backend/middleware/auth.js
const jwt = require('jsonwebtoken');
const User = require('../models/User');

module.exports = async function(req, res, next) {
    // Lấy token từ header - hỗ trợ cả x-auth-token và Authorization: Bearer
    let token = req.header('x-auth-token');
    
    if (!token) {
        const authHeader = req.header('Authorization');
        if (authHeader && authHeader.startsWith('Bearer ')) {
            token = authHeader.slice(7); // Lấy phần sau "Bearer "
        }
    }

    // Kiểm tra nếu không có token
    if (!token) {
        return res.status(401).json({ msg: 'No token, authorization denied' });
    }

    // Xác thực token
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Get user info from database to have name and email
        const user = await User.findById(decoded.user.id).select('name email role');
        if (!user) {
            return res.status(401).json({ msg: 'User not found' });
        }
        
        req.user = {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            role: user.role
        };
        next();
    } catch (err) {
        res.status(401).json({ msg: 'Token is not valid' });
    }
};