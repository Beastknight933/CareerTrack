import mongoose from 'mongoose';
import readline from 'readline';
import { connectDB, disconnectDB } from '../backend/src/config/db.js';
import { Admin } from '../backend/src/models/Admin.js';
import { config } from '../backend/src/config/env.js';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const question = (query) => new Promise((resolve) => rl.question(query, resolve));

const createAdmin = async () => {
  try {
    console.log('\n======================================================');
    console.log('       CareerTrack Administrator Provisioning Tool');
    console.log('======================================================\n');

    await connectDB();

    // Check environment variables first, or prompt interactively
    let name = process.env.ADMIN_NAME;
    let email = process.env.ADMIN_EMAIL;
    let password = process.env.ADMIN_PASSWORD;

    if (!email || !password) {
      console.log('Enter administrator details below:');
      name = name || (await question('Full Name (e.g. Lead Recruiter): ')) || 'System Administrator';
      email = await question('Admin Email: ');
      password = await question('Admin Password (min 8 characters): ');
    } else {
      console.log(`Using environment configuration for administrator: ${email}`);
    }

    if (!email || !password || password.length < 8) {
      console.error('\n❌ Error: Valid email and password (minimum 8 characters) are required.');
      process.exit(1);
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingAdmin = await Admin.findOne({ email: normalizedEmail });

    if (existingAdmin) {
      console.log(`\n⚠️  An administrator with email '${normalizedEmail}' already exists.`);
      const answer = await question('Do you want to update their password? (y/N): ');
      if (answer.toLowerCase() === 'y') {
        existingAdmin.password = password;
        if (name) existingAdmin.name = name;
        existingAdmin.isActive = true;
        await existingAdmin.save();
        console.log(`\n✅ Password successfully updated for ${normalizedEmail}.`);
      } else {
        console.log('Operation cancelled. Existing administrator preserved.');
      }
    } else {
      const admin = new Admin({
        name: name.trim() || 'System Administrator',
        email: normalizedEmail,
        password,
        role: 'superadmin',
        isActive: true,
      });

      await admin.save();
      console.log(`\n✅ Administrator '${normalizedEmail}' created successfully!`);
    }

    console.log('\nProvisioning complete. You can now log into the admin dashboard.');
  } catch (error) {
    console.error('\n❌ Provisioning error:', error.message);
  } finally {
    rl.close();
    await disconnectDB();
    process.exit(0);
  }
};

createAdmin();
