const rateLimit = require('express-rate-limit');

// Helper function to get safe IPv6 key
const getSafeKey = (req) => {
  // Use X-Forwarded-For header if behind proxy (like Docker/nginx)
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || req.connection.remoteAddress || req.ip || 'unknown';
};

// === GENERAL API RATE LIMITER ===
// Limit: 500 requests per 15 minutes per IP (increased for development)
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 500, // Increased from 100 for development
  message: 'Too many requests from this IP, please try again after 15 minutes',
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    // In development, use user ID if authenticated, otherwise use IP
    if (req.user && req.user.id) {
      return req.user.id;
    }
    // Fallback to IP
    const forwarded = req.headers['x-forwarded-for'];
    if (forwarded) {
      return forwarded.split(',')[0].trim();
    }
    return req.socket.remoteAddress || req.connection.remoteAddress || req.ip || 'unknown';
  },
  skip: (req) => {
    // Skip rate limiting for health check
    if (req.path === '/health') return true;
    return false;
  }
});

// === LOGIN RATE LIMITER ===
// PRIORITY: 5 attempts per 30 minutes (prevent brute force)
const loginLimiter = rateLimit({
  windowMs: 30 * 60 * 1000, // 30 minutes
  max: 5,
  message: 'Too many login attempts, please try again after 30 minutes',
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // Don't count successful logins
  keyGenerator: getSafeKey,
});

// === REGISTER RATE LIMITER ===
// PRIORITY: 3 attempts per hour (prevent bot registration)
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3,
  message: 'Too many registration attempts, please try again after 1 hour',
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: getSafeKey,
});

// === CREATE PET POST RATE LIMITER ===
// PRIORITY: 5 posts per day per user (spam prevention)
const createPetLimiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000, // 24 hours
  max: 5,
  message: 'You can create maximum 5 pet posts per day',
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    return req.user ? req.user._id : getSafeKey(req);
  }
});

// === CHAT MESSAGE RATE LIMITER ===
// PRIORITY: 50 messages per 5 minutes (prevent spam in chat)
const chatLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 50,
  message: 'You are sending messages too fast, please slow down',
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    return req.user ? req.user._id : getSafeKey(req);
  }
});

// === POST QUESTION RATE LIMITER ===
// PRIORITY: 5 questions per day per user (quality control)
const postQuestionLimiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000, // 24 hours
  max: 5,
  message: 'You can post maximum 5 questions per day',
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    return req.user ? req.user._id : getSafeKey(req);
  }
});

// === POST ANSWER RATE LIMITER ===
// PRIORITY: 10 answers per day per user (quality control)
const postAnswerLimiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000, // 24 hours
  max: 10,
  message: 'You can post maximum 10 answers per day',
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    return req.user ? req.user._id : getSafeKey(req);
  }
});

// === UPVOTE ANSWER RATE LIMITER ===
// PRIORITY: 20 upvotes per hour (vote manipulation prevention)
const upvoteLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20,
  message: 'Too many upvotes, please try again after 1 hour',
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    return req.user ? req.user._id : getSafeKey(req);
  }
});

// === REPLY ANSWER RATE LIMITER ===
// PRIORITY: 10 replies per day per user (quality control)
const replyLimiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000, // 24 hours
  max: 10,
  message: 'You can post maximum 10 replies per day',
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    return req.user ? req.user._id : getSafeKey(req);
  }
});

// === REPORT ANSWER RATE LIMITER ===
// PRIORITY: 5 reports per day per user (prevent false reports)
const reportLimiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000, // 24 hours
  max: 5,
  message: 'You can report maximum 5 answers per day',
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    return req.user ? req.user._id : getSafeKey(req);
  }
});

// === FEEDBACK RATE LIMITER ===
// PRIORITY: 3 feedbacks per day per user (spam prevention)
const feedbackLimiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000, // 24 hours
  max: 3,
  message: 'You can submit maximum 3 feedbacks per day',
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    return req.user ? req.user._id : getSafeKey(req);
  }
});

module.exports = {
  apiLimiter,
  loginLimiter,
  registerLimiter,
  createPetLimiter,
  chatLimiter,
  postQuestionLimiter,
  postAnswerLimiter,
  upvoteLimiter,
  replyLimiter,
  reportLimiter,
  feedbackLimiter
};
