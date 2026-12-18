import express from 'express';
import auth from '../middleware/auth.js';
import requireRole from '../middleware/requireRole.js';
import { ADMIN_ROLES } from '../models/Admin.js';
import {
  loginAdmin,
  getDashboard,
  getAdmins,
  createAdmin,
  updateAdmin,
  deleteAdmin,
  getJobGivers,
  updateJobGiverStatus,
  getJobs,
  updateJobStatus,
  getUsers,
  toggleUserBlock,
  getApplications,
  updateApplicationStatus,
  getSettings,
  updateSettings,
} from '../controllers/adminController.js';

const router = express.Router();

// Public route
router.post('/login', loginAdmin);

// All routes below require valid admin JWT
router.use(auth);

// Overview dashboard (all admin roles)
router.get('/dashboard', requireRole(...ADMIN_ROLES), getDashboard);

// Admin management (super_admin only)
router.get('/admins', requireRole('super_admin'), getAdmins);
router.post('/admins', requireRole('super_admin'), createAdmin);
router.put('/admins/:id', requireRole('super_admin'), updateAdmin);
router.delete('/admins/:id', requireRole('super_admin'), deleteAdmin);

// Job Givers (Companies)
router.get('/job-givers', requireRole(...ADMIN_ROLES), getJobGivers);
router.put('/job-givers/:id/status', requireRole('super_admin', 'employer_admin'), updateJobGiverStatus);

// Jobs approval
router.get('/jobs', requireRole(...ADMIN_ROLES), getJobs);
router.put('/jobs/:id/status', requireRole('super_admin', 'sector_admin'), updateJobStatus);

// Job Seekers
router.get('/users', requireRole(...ADMIN_ROLES), getUsers);
router.put('/users/:id/block', requireRole('super_admin', 'user_admin'), toggleUserBlock);

// Applications
router.get('/applications', requireRole(...ADMIN_ROLES), getApplications);
router.put(
  '/applications/:id/status',
  requireRole('super_admin', 'sector_admin', 'employer_admin'),
  updateApplicationStatus
);

// Settings
router.get('/settings', requireRole(...ADMIN_ROLES), getSettings);
router.put('/settings', requireRole('super_admin'), updateSettings);

export default router;
