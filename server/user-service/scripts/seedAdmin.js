import dotenv from 'dotenv';
import axios from 'axios';
import connectDB from '../config/database.js';
import Admin from '../models/Admin.js';

dotenv.config();

const AUTH_SERVICE_URL = process.env.AUTH_SERVICE_URL || 'http://localhost:1002';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@example.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin@1234';

const exampleAdminData = {
  firstName: 'Example',
  lastName: 'Admin',
  email: ADMIN_EMAIL.toLowerCase(),
  phone: '+1234567890',
  profilePicture: 'https://i.pravatar.cc/150?img=12',
  permissions: [
    'manage_users',
    'manage_courses',
    'view_reports',
    'view_dashboard'
  ],
  isActive: true
};

const createAuthAccount = async (email, password, userId) => {
  try {
    await axios.post(`${AUTH_SERVICE_URL}/api/auth/register`, {
      email,
      password,
      role: 'admin',
      userId
    });
  } catch (error) {
    const message = error.response?.data?.message || error.message;
    throw new Error(`Auth service registration failed: ${message}`);
  }
};

const main = async () => {
  try {
    await connectDB();

    const existing = await Admin.findOne({ email: exampleAdminData.email });
    if (existing) {
      console.log(`✅ Example admin already exists: ${existing.email} (adminId=${existing.adminId})`);
      try {
        await createAuthAccount(existing.email, ADMIN_PASSWORD, existing._id.toString());
        console.log(`✅ Created missing auth account for existing example admin with password: ${ADMIN_PASSWORD}`);
        console.log('Use this admin to sign in through the auth service login flow.');
      } catch (authError) {
        if (authError.message.includes('already exists')) {
          console.log('✅ Example admin auth account already exists.');
        } else {
          throw authError;
        }
      }
      process.exit(0);
    }

    const admin = await Admin.create(exampleAdminData);
    console.log(`✅ Created admin profile: ${admin.email} (adminId=${admin.adminId})`);

    try {
      await createAuthAccount(admin.email, ADMIN_PASSWORD, admin._id.toString());
      console.log(`✅ Created auth account for example admin with password: ${ADMIN_PASSWORD}`);
      console.log('Use this admin to sign in through the auth service login flow.');
    } catch (authError) {
      await Admin.findByIdAndDelete(admin._id);
      throw authError;
    }
  } catch (error) {
    console.error('❌ Failed to create example admin:', error.message);
    process.exit(1);
  }
};

main();
