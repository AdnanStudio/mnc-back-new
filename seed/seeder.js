// প্রথমবার সেটাপের পর চালাতে হবে: npm run seed
// এটা একটা Super Admin অ্যাকাউন্ট এবং কিছু ডেমো ডেটা (ক্লাস, সেকশন, সেশন) তৈরি করে দেবে
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');

const User = require('../models/User');
const Class = require('../models/Class');
const Section = require('../models/Section');
const Session = require('../models/Session');
const WebsiteSettings = require('../models/WebsiteSettings');
const NavItem = require('../models/NavItem');

const NAV_STRUCTURE = [
  { label: 'হোম', href: '/' },
  {
    label: 'প্রতিষ্ঠান পরিচিতি',
    href: '/page/history',
    children: [
      { label: 'ইতিহাস', href: '/page/history' },
      { label: 'লক্ষ্য ও উদ্দেশ্য', href: '/page/mission-vision' },
      { label: 'সুযোগ-সুবিধা', href: '/page/facilities' },
      { label: 'অর্জন', href: '/page/achievements' },
      { label: 'শিক্ষক পরিষদ', href: '/page/teacher-council' },
      { label: 'অর্গানোগ্রাম', href: '/page/organogram' },
      { label: 'কর্মচারী', href: '/page/staff' },
      { label: 'পরিচালনা পরিষদ', href: '/page/governing-body' },
      { label: 'অধ্যক্ষের বাণী', href: '/page/principal-speech' },
    ],
  },
  {
    label: 'একাডেমিক',
    href: '/page/programs',
    children: [
      { label: 'প্রোগ্রামসমূহ', href: '/page/programs' },
      { label: 'বিভাগসমূহ', href: '/page/departments' },
      { label: 'সিলেবাস', href: '/page/syllabus' },
      { label: 'একাডেমিক ক্যালেন্ডার', href: '/page/academic-calendar' },
      { label: 'এইচএসসি রুটিন', href: '/page/hsc-routine' },
      { label: 'ডিগ্রি পাস কোর্স', href: '/page/degree-pass' },
      { label: 'অনার্স', href: '/page/honours' },
    ],
  },
  {
    label: 'প্রশাসন',
    href: '/page/teachers-admin',
    children: [
      { label: 'শিক্ষকবৃন্দ', href: '/page/teachers-admin' },
      { label: 'পরিচালনা পরিষদ', href: '/page/governing-body-admin' },
      { label: 'শিক্ষক প্রশিক্ষণ', href: '/page/teacher-training' },
      { label: 'ক্লাব ব্যবস্থাপনা', href: '/page/club-management' },
    ],
  },
  {
    label: 'ভর্তি',
    href: '/page/online-application',
    children: [
      { label: 'অনলাইন আবেদন', href: '/page/online-application' },
      { label: 'ভর্তির যোগ্যতা', href: '/page/admission-requirements' },
      { label: 'ভর্তি প্রক্রিয়া', href: '/page/admission-process' },
      { label: 'এইচএসসি ভর্তি', href: '/page/hsc-admission' },
      { label: 'ডিগ্রি পাস', href: '/page/degree-pass-admission' },
      { label: 'অনার্স ভর্তি', href: '/page/honours-admission' },
    ],
  },
  { label: 'গ্যালারী', href: '/gallery' },
  { label: 'নোটিশ', href: '/notice' },
  { label: 'যোগাযোগ', href: '/contact' },
  { label: 'লগইন', href: '/login' },
];

async function seed() {
  await connectDB();

  const phone = process.env.SUPER_ADMIN_PHONE || '01700000000';
  const password = process.env.SUPER_ADMIN_PASSWORD || 'changeme123';

  const existing = await User.findOne({ phone });
  if (!existing) {
    const hashed = await bcrypt.hash(password, 10);
    await User.create({ name: 'Super Admin', phone, password: hashed, role: 'superadmin' });
    console.log(`✅ Super Admin তৈরি হয়েছে -> Phone: ${phone} | Password: ${password}`);
  } else {
    console.log('ℹ️  Super Admin অ্যাকাউন্ট ইতিমধ্যে বিদ্যমান, স্কিপ করা হলো');
  }

  const classCount = await Class.countDocuments();
  if (classCount === 0) {
    const nine = await Class.create({ name: 'Class 9', nameBn: 'নবম শ্রেণি', order: 1 });
    const ten = await Class.create({ name: 'Class 10', nameBn: 'দশম শ্রেণি', order: 2 });
    await Section.create({ name: 'A', class: nine._id });
    await Section.create({ name: 'B', class: nine._id });
    await Section.create({ name: 'A', class: ten._id });
    console.log('✅ ডেমো ক্লাস ও সেকশন তৈরি হয়েছে (Class 9, Class 10)');
  }

  const sessionCount = await Session.countDocuments();
  if (sessionCount === 0) {
    await Session.create({ title: '2025-2026', isActive: true });
    console.log('✅ ডেমো সেশন তৈরি হয়েছে (2025-2026)');
  }

  const settingsCount = await WebsiteSettings.countDocuments();
  if (settingsCount === 0) {
    await WebsiteSettings.create({
      collegeName: { en: 'Your College Name', bn: 'আপনার কলেজের নাম' },
      phone: '',
      email: '',
      address: 'ঠিকানা এখানে যুক্ত করুন',
      footerYear: String(new Date().getFullYear()),
    });
    console.log('✅ ডিফল্ট ওয়েবসাইট সেটিংস তৈরি হয়েছে (Dashboard > সেটিংস থেকে বদলে নিন)');
  }

  const navCount = await NavItem.countDocuments();
  if (navCount === 0) {
    let order = 0;
    for (const item of NAV_STRUCTURE) {
      const parent = await NavItem.create({ label: item.label, href: item.href, order: order++ });
      if (item.children) {
        let childOrder = 0;
        for (const child of item.children) {
          await NavItem.create({ label: child.label, href: child.href, parent: parent._id, order: childOrder++ });
        }
      }
    }
    console.log('✅ ডিফল্ট নেভিগেশন মেনু তৈরি হয়েছে');
  }

  console.log('🎉 সিডিং সম্পন্ন হয়েছে!');
  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ সিডিং এ সমস্যা হয়েছে:', err);
  process.exit(1);
});
