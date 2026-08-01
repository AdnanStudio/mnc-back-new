const multer = require('multer');

// মেমোরিতে ফাইল রাখা হয়, তারপর সরাসরি Cloudinary তে stream করে পাঠানো হয় (uploadRoutes.js এ)
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // সর্বোচ্চ ৫MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('শুধুমাত্র ছবি আপলোড করা যাবে'), false);
  },
});

module.exports = upload;
