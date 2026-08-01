const mongoose = require('mongoose');
// সিঙ্গেলটন ডকুমেন্ট - পুরো সাইটের জন্য একটাই সেটিংস রেকর্ড থাকবে
const websiteSettingsSchema = new mongoose.Schema(
  {
    collegeName: { en: String, bn: String },
    logo: String,
    eiin: String,
    mpo: String,
    establishedYear: String,
    principal: { name: String, designation: String, photo: String, speech: String },
    chairman: { name: String, designation: String, photo: String, speech: String },
    phone: String,
    email: String,
    address: String,
    mapEmbedUrl: String,
    scrollingText: String,
    footerYear: String,
    socialLinks: { facebook: String, twitter: String, youtube: String, instagram: String },
    appDownloadLink: String,
    popup: { enabled: { type: Boolean, default: false }, image: String, content: String },
  },
  { timestamps: true }
);
module.exports = mongoose.model('WebsiteSettings', websiteSettingsSchema);
