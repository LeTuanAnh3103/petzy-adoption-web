// backend/middleware/errorHandler.js
module.exports = (err, req, res, next) => {
  // Multer errors (e.g., file too large)
  if (err && err.name === 'MulterError') {
    const status = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    return res.status(status).json({ msg: err.message });
  }

  // Cloudinary or other known errors
  if (err && err.message) {
    // Normalize common Cloudinary missing-credential error
    if (err.message.includes('Must supply api_key')) {
      return res.status(500).json({
        msg: 'Cloudinary credentials missing. Set CLOUDINARY_URL or CLOUDINARY_* envs.'
      });
    }
    return res.status(500).json({ msg: err.message });
  }

  return res.status(500).json({ msg: 'Server error' });
};
