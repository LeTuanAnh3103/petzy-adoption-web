// backend/config/passport.js
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/User');

module.exports = function (passport) {
    const clientID = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

    if (!clientID || !clientSecret) {
        console.warn('[auth] GOOGLE_CLIENT_ID/SECRET missing; Google OAuth disabled.');
        return; // Do not register the strategy to avoid crashing
    }

    // Determine callback URL based on environment
    const callbackURL = process.env.NODE_ENV === 'production'
        ? 'https://petzy-production.onrender.com/api/auth/google/callback'
        : 'http://localhost:3000/api/auth/google/callback';

    passport.use(new GoogleStrategy(
        {
            clientID,
            clientSecret,
            callbackURL,
        },
        async (accessToken, refreshToken, profile, done) => {
            const newUser = {
                googleId: profile.id,
                name: profile.displayName,
                email: profile.emails?.[0]?.value,
            };

            try {
                let user = await User.findOne({ googleId: profile.id });
                if (user) {
                    return done(null, user);
                }
                user = await User.create(newUser);
                return done(null, user);
            } catch (err) {
                console.error('[auth] Google strategy error:', err);
                return done(err);
            }
        }
    ));
};