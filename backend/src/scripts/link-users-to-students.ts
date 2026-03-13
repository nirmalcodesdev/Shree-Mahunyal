/**
 * Script to link existing User accounts to Student records
 * Run this to populate User.studentId for all existing students
 * 
 * Usage: npx ts-node src/scripts/link-users-to-students.ts
 */

import mongoose from 'mongoose';
import User from '../models/User.model';
import Student from '../models/Student.model';
import logger from '../utils/logger';

async function linkUsersToStudents() {
  try {
    // Connect to database
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/school-management';
    await mongoose.connect(mongoUri);
    logger.info('Connected to MongoDB');

    // Find all users with role 'student' but no studentId
    const usersWithoutStudentId = await User.find({
      role: 'student',
      studentId: { $exists: false },
    });

    logger.info(`Found ${usersWithoutStudentId.length} users without studentId`);

    let updated = 0;
    let notFound = 0;

    for (const user of usersWithoutStudentId) {
      // Find matching student by email
      const student = await Student.findOne({ email: user.email });

      if (student) {
        // Update user with studentId
        user.studentId = student.studentId;
        await user.save();
        logger.info(`✅ Linked user ${user.email} to student ${student.studentId}`);
        updated++;
      } else {
        logger.warn(`⚠️ No student found for user ${user.email}`);
        notFound++;
      }
    }

    // Also check users with studentId but check if it's correct
    const usersWithStudentId = await User.find({
      role: 'student',
      studentId: { $exists: true },
    });

    logger.info(`Verifying ${usersWithStudentId.length} users with studentId...`);

    for (const user of usersWithStudentId) {
      const student = await Student.findOne({ studentId: user.studentId });
      
      if (!student) {
        // Student not found by studentId, try by email
        const studentByEmail = await Student.findOne({ email: user.email });
        if (studentByEmail) {
          user.studentId = studentByEmail.studentId;
          await user.save();
          logger.info(`✅ Fixed studentId for user ${user.email}: ${studentByEmail.studentId}`);
          updated++;
        } else {
          logger.warn(`⚠️ No student found for user ${user.email} (studentId: ${user.studentId})`);
        }
      }
    }

    logger.info('');
    logger.info('=== SUMMARY ===');
    logger.info(`✅ Updated: ${updated} users`);
    logger.info(`⚠️ Not found: ${notFound} users`);
    logger.info('');
    logger.info('Migration complete! Users need to logout and login again to get new JWT tokens.');

  } catch (error) {
    logger.error('Error running migration:', error);
    throw error;
  } finally {
    await mongoose.disconnect();
    logger.info('Disconnected from MongoDB');
  }
}

// Run immediately if called directly
if (require.main === module) {
  linkUsersToStudents()
    .then(() => {
      process.exit(0);
    })
    .catch((error) => {
      console.error('Fatal error:', error);
      process.exit(1);
    });
}

export default linkUsersToStudents;
