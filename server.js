require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/error');

connectDB();

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
if (process.env.NODE_ENV !== 'production') app.use(morgan('dev'));

app.get('/api/health', (req, res) => res.json({ success: true, status: 'ok', time: new Date() }));

// ---- Route mounting ----
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/upload', require('./routes/uploadRoutes'));
app.use('/api/users', require('./routes/userRoutes'));

app.use('/api/students', require('./routes/studentRoutes'));
app.use('/api/teachers', require('./routes/teacherRoutes'));
app.use('/api/parents', require('./routes/parentRoutes'));
app.use('/api/staff', require('./routes/staffRoutes'));

app.use('/api/classes', require('./routes/classRoutes'));
app.use('/api/sections', require('./routes/sectionRoutes'));
app.use('/api/subjects', require('./routes/subjectRoutes'));
app.use('/api/sessions', require('./routes/sessionRoutes'));

app.use('/api/attendance', require('./routes/attendanceRoutes'));
app.use('/api/routines', require('./routes/routineRoutes'));
app.use('/api/assignments', require('./routes/assignmentRoutes'));
app.use('/api/leaves', require('./routes/leaveRoutes'));

app.use('/api/fee-categories', require('./routes/feeCategoryRoutes'));
app.use('/api/invoices', require('./routes/invoiceRoutes'));
app.use('/api/results', require('./routes/resultRoutes'));

app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/notices', require('./routes/noticeRoutes'));
app.use('/api/admissions', require('./routes/admissionRoutes'));
app.use('/api/contact-messages', require('./routes/contactRoutes'));

app.use('/api/books', require('./routes/bookRoutes'));
app.use('/api/book-issues', require('./routes/bookIssueRoutes'));

app.use('/api/sliders', require('./routes/sliderRoutes'));
app.use('/api/links', require('./routes/linkRoutes'));
app.use('/api/gallery', require('./routes/galleryRoutes'));
app.use('/api/events', require('./routes/eventRoutes'));
app.use('/api/members', require('./routes/memberRoutes'));
app.use('/api/archives', require('./routes/archiveRoutes'));

app.use('/api/pages', require('./routes/pageRoutes'));
app.use('/api/nav', require('./routes/navRoutes'));
app.use('/api/settings', require('./routes/settingsRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));

app.use('/api/id-cards', require('./routes/idCardRoutes'));
app.use('/api/admit-cards', require('./routes/admitCardRoutes'));

app.use((req, res) => res.status(404).json({ success: false, message: 'রুট পাওয়া যায়নি (Route not found)' }));
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ SMS backend running on port ${PORT}`));

module.exports = app;
