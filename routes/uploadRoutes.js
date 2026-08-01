const express = require('express');
const upload = require('../middleware/upload');
const { protect } = require('../middleware/auth');
const cloudinary = require('../config/cloudinary');
const router = express.Router();

function streamUpload(buffer) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'sms', transformation: [{ width: 1600, crop: 'limit' }] },
      (error, result) => (error ? reject(error) : resolve(result))
    );
    stream.end(buffer);
  });
}

// একটি ছবি Cloudinary তে আপলোড করে URL রিটার্ন করে - ফর্ম সাবমিটের আগে ব্যবহার হয়
router.post('/', protect, upload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'কোনো ছবি পাওয়া যায়নি' });
    const result = await streamUpload(req.file.buffer);
    res.json({ success: true, url: result.secure_url });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
