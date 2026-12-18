import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import Admin, { ADMIN_ROLES } from '../models/Admin.js';
import User from '../models/User.js';
import Employer from '../models/Employer.js';
import Job from '../models/Job.js';
import Application from '../models/Application.js';
import MatchingSettings from '../models/MatchingSettings.js';

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

export const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const admin = await Admin.findOne({ email: email.toLowerCase().trim() });
    if (!admin) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (admin.status === 'blocked') {
      return res.status(403).json({ message: 'Your admin account has been blocked. Contact a super_admin.' });
    }

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { id: admin._id.toString(), role: admin.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    return res.json({
      token,
      admin: {
        id: admin._id.toString(),
        name: admin.name,
        email: admin.email,
        role: admin.role,
        status: admin.status,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Server error during login' });
  }
};

export const getDashboard = async (req, res) => {
  try {
    const [
      totalJobSeekers,
      totalJobGivers,
      totalJobs,
      totalApplications,
      pendingEmployers,
      pendingJobs,
      pendingApplications,
      recentApplications,
    ] = await Promise.all([
      User.countDocuments({ role: 'jobseeker' }),
      Employer.countDocuments(),
      Job.countDocuments(),
      Application.countDocuments(),
      Employer.countDocuments({ status: 'pending' }),
      Job.countDocuments({ status: 'pending' }),
      Application.countDocuments({ status: 'pending' }),
      Application.find()
        .populate('user', 'name email isBlocked')
        .populate({
          path: 'job',
          select: 'title sector status company',
          populate: { path: 'company', select: 'companyName' },
        })
        .sort({ createdAt: -1 })
        .limit(8),
    ]);

    const pendingApprovals = pendingEmployers + pendingJobs;

    return res.json({
      totalJobSeekers,
      totalJobGivers,
      totalJobs,
      totalApplications,
      pendingApprovals,
      pendingBreakdown: {
        employers: pendingEmployers,
        jobs: pendingJobs,
        applications: pendingApplications,
      },
      recentApplications,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to load dashboard statistics' });
  }
};

export const getAdmins = async (req, res) => {
  try {
    const admins = await Admin.find().select('-password').sort({ createdAt: -1 });
    return res.json(admins);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch admins' });
  }
};

export const createAdmin = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const assignedRole = role || 'sector_admin';
    if (!ADMIN_ROLES.includes(assignedRole)) {
      return res.status(400).json({ message: 'Invalid admin role provided' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existing = await Admin.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(400).json({ message: 'An admin with this email already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const admin = await Admin.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: assignedRole,
      status: 'active',
    });

    return res.status(201).json({
      _id: admin._id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
      status: admin.status,
      createdAt: admin.createdAt,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to create admin' });
  }
};

export const updateAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const { role, status } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({ message: 'Invalid admin ID' });
    }

    const admin = await Admin.findById(id);
    if (!admin) {
      return res.status(404).json({ message: 'Admin not found' });
    }

    if (id === req.user.id) {
      if (status === 'blocked') {
        return res.status(400).json({ message: 'You cannot block your own account' });
      }
      if (role && role !== 'super_admin') {
        return res.status(400).json({ message: 'You cannot demote your own super_admin role' });
      }
    }

    if (role !== undefined) {
      if (!ADMIN_ROLES.includes(role)) {
        return res.status(400).json({ message: 'Invalid admin role' });
      }
      admin.role = role;
    }

    if (status !== undefined) {
      if (!['active', 'blocked'].includes(status)) {
        return res.status(400).json({ message: 'Status must be active or blocked' });
      }
      admin.status = status;
    }

    await admin.save();

    const updated = await Admin.findById(id).select('-password');
    return res.json(updated);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to update admin' });
  }
};

export const deleteAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({ message: 'Invalid admin ID' });
    }

    if (id === req.user.id) {
      return res.status(400).json({ message: 'Super admin cannot delete themselves' });
    }

    const admin = await Admin.findById(id);
    if (!admin) {
      return res.status(404).json({ message: 'Admin not found' });
    }

    await Admin.findByIdAndDelete(id);
    return res.json({ message: 'Admin deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to delete admin' });
  }
};

export const getJobGivers = async (req, res) => {
  try {
    const employers = await Employer.find()
      .populate('verifiedBy', 'name email role')
      .sort({ createdAt: -1 });
    return res.json(employers);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch job givers' });
  }
};

export const updateJobGiverStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({ message: 'Invalid job giver ID' });
    }

    if (!['active', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be active or rejected' });
    }

    const employer = await Employer.findById(id);
    if (!employer) {
      return res.status(404).json({ message: 'Job giver not found' });
    }

    if (employer.status !== 'pending') {
      return res.status(400).json({ message: 'Only pending companies can be approved or rejected' });
    }

    employer.status = status;
    employer.verifiedBy = req.user.id;
    await employer.save();

    const populated = await Employer.findById(id).populate('verifiedBy', 'name email role');
    return res.json(populated);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to update job giver status' });
  }
};

export const getJobs = async (req, res) => {
  try {
    const jobs = await Job.find()
      .populate('company', 'companyName email sector status')
      .populate('approvedBy', 'name role')
      .sort({ createdAt: -1 });
    return res.json(jobs);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch jobs' });
  }
};

export const updateJobStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({ message: 'Invalid job ID' });
    }

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be approved or rejected' });
    }

    const job = await Job.findById(id).populate('company', 'companyName status');
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (job.status !== 'pending') {
      return res.status(400).json({ message: 'Only pending jobs can be approved or rejected' });
    }

    if (status === 'approved' && (!job.company || job.company.status !== 'active')) {
      return res.status(400).json({ message: 'Company must be approved (active) before its jobs can be approved' });
    }

    job.status = status;
    job.approvedBy = req.user.id;
    await job.save();

    const populated = await Job.findById(id)
      .populate('company', 'companyName email sector status')
      .populate('approvedBy', 'name role');
    return res.json(populated);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to update job status' });
  }
};

export const getUsers = async (req, res) => {
  try {
    const users = await User.find({ role: 'jobseeker' })
      .select('-password')
      .sort({ createdAt: -1 });
    return res.json(users);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch job seekers' });
  }
};

export const toggleUserBlock = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({ message: 'Invalid user ID' });
    }

    const user = await User.findById(id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.isBlocked = !user.isBlocked;
    await user.save();

    return res.json(user);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to toggle user block status' });
  }
};

export const getApplications = async (req, res) => {
  try {
    const applications = await Application.find()
      .populate('user', 'name email isBlocked')
      .populate({
        path: 'job',
        select: 'title sector status company',
        populate: { path: 'company', select: 'companyName' },
      })
      .sort({ createdAt: -1 });

    return res.json(applications);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch applications' });
  }
};

export const updateApplicationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    let { status } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({ message: 'Invalid application ID' });
    }

    if (status === 'accepted') {
      status = 'approved';
    }

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be approved (accepted) or rejected' });
    }

    const application = await Application.findById(id);
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    application.status = status;
    await application.save();

    const populated = await Application.findById(id)
      .populate('user', 'name email isBlocked')
      .populate({
        path: 'job',
        select: 'title sector status company',
        populate: { path: 'company', select: 'companyName' },
      });

    return res.json(populated);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to update application status' });
  }
};

export const getSettings = async (req, res) => {
  try {
    let settings = await MatchingSettings.findOne();
    if (!settings) {
      settings = await MatchingSettings.create({});
    }
    return res.json(settings);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch matching settings' });
  }
};

export const updateSettings = async (req, res) => {
  try {
    const { portalName, weightExperience, weightSkills, weightEducation, approvalMode } = req.body;

    const exp = Number(weightExperience);
    const skills = Number(weightSkills);
    const edu = Number(weightEducation);

    if ([exp, skills, edu].some((val) => Number.isNaN(val) || val < 0 || val > 100)) {
      return res.status(400).json({ message: 'Matching weights must be valid numbers between 0 and 100' });
    }

    if (exp + skills + edu !== 100) {
      return res.status(400).json({ message: 'Matching weights (experience + skills + education) must sum to 100' });
    }

    if (approvalMode && !['manual', 'auto'].includes(approvalMode)) {
      return res.status(400).json({ message: 'Approval mode must be manual or auto' });
    }

    let settings = await MatchingSettings.findOne();
    if (!settings) {
      settings = new MatchingSettings();
    }

    if (portalName !== undefined) {
      if (!String(portalName).trim()) {
        return res.status(400).json({ message: 'Portal name cannot be empty' });
      }
      settings.portalName = String(portalName).trim();
    }

    settings.weightExperience = exp;
    settings.weightSkills = skills;
    settings.weightEducation = edu;
    if (approvalMode) {
      settings.approvalMode = approvalMode;
    }

    await settings.save();
    return res.json(settings);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to update settings' });
  }
};
