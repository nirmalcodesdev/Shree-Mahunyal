import { Router } from 'express';
import authRoutes from './auth.routes';
import studentRoutes from './student.routes';
import teacherRoutes from './teacher.routes';
import noticeRoutes from './notice.routes';
import admissionRoutes from './admission.routes';
import libraryRoutes from './library.routes';
import eventRoutes from './event.routes';
import resultRoutes from './result.routes';
import resultScheduleRoutes from './resultSchedule.routes';
import feeRoutes from './fee.routes';
import attendanceRoutes from './attendance.routes';
import assignmentRoutes from './assignment.routes';
import examRoutes from './exam.routes';
import galleryRoutes from './gallery.routes';
import downloadRoutes from './download.routes';
import dashboardRoutes from './dashboard.routes';
import settingsRoutes from './settings.routes';
import admissionCheckRoutes from './admission-check.routes';
import contactRoutes from './contact.routes';
import notificationRoutes from './notification.routes';

const router = Router();

// Health check
router.get('/health', (_req, res) => {
  res.json({
    success: true,
    message: 'School Management API is running',
    timestamp: new Date().toISOString(),
  });
});

// API routes
router.use('/auth', authRoutes);
router.use('/students', studentRoutes);
router.use('/teachers', teacherRoutes);
router.use('/notices', noticeRoutes);
router.use('/admissions', admissionRoutes);
router.use('/library', libraryRoutes);
router.use('/events', eventRoutes);
router.use('/results', resultRoutes);
router.use('/result-schedules', resultScheduleRoutes);
router.use('/fees', feeRoutes);
router.use('/attendance', attendanceRoutes);
router.use('/assignments', assignmentRoutes);
router.use('/exams', examRoutes);
router.use('/gallery', galleryRoutes);
router.use('/downloads', downloadRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/settings', settingsRoutes);
router.use('/admission-check', admissionCheckRoutes);
router.use('/contacts', contactRoutes);
router.use('/notifications', notificationRoutes);

export default router;
