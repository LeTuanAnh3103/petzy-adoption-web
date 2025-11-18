// backend/middleware/adminAuth.js
const User = require('../models/User');

module.exports = async function(req, res, next) {
    try {
        // req.user.id đã được middleware 'auth' giải mã từ token
        const user = await User.findById(req.user.id);

        if (user && user.role === 'admin') {
            next(); // Là admin, cho phép đi tiếp
        } else {
            res.status(403).json({ msg: 'Access denied. Admin authorization required.' });
        }
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ msg: 'Server Error' });
    }
};