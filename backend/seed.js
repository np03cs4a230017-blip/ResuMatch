import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import Admin from './models/Admin.js';
import User from './models/User.js';
import Employer from './models/Employer.js';
import Job from './models/Job.js';
import Resume from './models/Resume.js';
import Application from './models/Application.js';
import MatchingSettings from './models/MatchingSettings.js';

dotenv.config();

const seedDatabase = async () => {
  try {
    await connectDB();

    const shouldReset = process.argv.includes('--reset');
    if (shouldReset) {
      await Promise.all([
        Admin.deleteMany({}),
        User.deleteMany({}),
        Employer.deleteMany({}),
        Job.deleteMany({}),
        Resume.deleteMany({}),
        Application.deleteMany({}),
        MatchingSettings.deleteMany({}),
      ]);
      console.log('Cleared existing database collections.');
    }

    const superAdminName = process.env.SUPER_ADMIN_NAME || 'Super Admin';
    const superAdminEmail = (process.env.SUPER_ADMIN_EMAIL || 'admin@resumatch.io').toLowerCase().trim();
    const superAdminPassword = process.env.SUPER_ADMIN_PASSWORD || 'Admin@12345';

    const salt = await bcrypt.genSalt(10);
    const hashedSuperPassword = await bcrypt.hash(superAdminPassword, salt);

    const existingSuperAdmin = await Admin.findOne({ email: superAdminEmail });
    if (!existingSuperAdmin) {
      await Admin.create({
        name: superAdminName,
        email: superAdminEmail,
        password: hashedSuperPassword,
        role: 'super_admin',
        status: 'active',
      });
      console.log(`Created super_admin: ${superAdminEmail}`);
    } else {
      console.log(`super_admin already exists: ${superAdminEmail}`);
    }

    // Ensure default MatchingSettings document exists
    const settingsCount = await MatchingSettings.countDocuments();
    if (settingsCount === 0) {
      await MatchingSettings.create({
        portalName: 'ResuMatch Admin Portal',
        weightExperience: 40,
        weightSkills: 40,
        weightEducation: 20,
        approvalMode: 'manual',
      });
      console.log('Seeded default MatchingSettings');
    }

    console.log('Database seeding completed (super_admin & settings only).');
  } catch (error) {
    console.error('Seeding error:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedDatabase();
