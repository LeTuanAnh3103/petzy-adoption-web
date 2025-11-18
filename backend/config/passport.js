// backend/config/passport.js
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/User');

module.exports = function(passport) {
    passport.use(new GoogleStrategy({
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: '/api/auth/google/callback'
    },
    async (accessToken, refreshToken, profile, done) => {
        // Lấy thông tin từ Google profile
        const newUser = {
            googleId: profile.id,
            name: profile.displayName,
            email: profile.emails[0].value,
        };

        try {
            // Tìm xem user đã tồn tại trong DB chưa
            let user = await User.findOne({ googleId: profile.id });

            if (user) {
                // Nếu đã tồn tại, tiếp tục
                done(null, user);
            } else {
                // Nếu chưa, tạo user mới
                user = await User.create(newUser);
                done(null, user);
            }
        } catch (err) {
            console.error(err);
        }
    }));
};