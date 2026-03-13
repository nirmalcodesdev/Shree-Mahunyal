/**
 * Scheduled Result Publisher - Cron Job Script
 * 
 * This script should be run periodically (e.g., every 15 minutes) to:
 * 1. Auto-publish scheduled results
 * 2. Send reminder notifications
 * 3. Check for overdue schedules
 * 
 * Usage:
 * - Add to cron: */15 * * * * node dist / scripts / schedule - publisher.js
  * - Or use node - cron in the main app
    */

import mongoose from 'mongoose';
import resultScheduleService from '../services/resultSchedule.service';
import logger from '../utils/logger';

async function runScheduledTasks() {
  try {
    // Connect to database
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/school-management';
    await mongoose.connect(mongoUri);
    logger.info('Connected to MongoDB for scheduled tasks');

    // Run auto-publish
    logger.info('Running auto-publish task...');
    const publishResult = await resultScheduleService.autoPublishScheduledResults();
    logger.info(`Auto-publish complete: ${publishResult.published} published, ${publishResult.failed} failed`);
    if (publishResult.errors.length > 0) {
      logger.error('Auto-publish errors:', publishResult.errors);
    }

    // Run reminder notifications
    logger.info('Running reminder notifications task...');
    const reminderResult = await resultScheduleService.sendReminderNotifications();
    logger.info(`Reminders sent: ${reminderResult.sent} sent, ${reminderResult.failed} failed`);
    if (reminderResult.errors.length > 0) {
      logger.error('Reminder errors:', reminderResult.errors);
    }

    // Check overdue schedules
    logger.info('Checking overdue schedules...');
    const overdueResult = await resultScheduleService.checkOverdueSchedules();
    logger.info(`Overdue check: ${overdueResult.overdue} overdue, ${overdueResult.updated} updated`);

    logger.info('Scheduled tasks completed successfully');
  } catch (error) {
    logger.error('Error running scheduled tasks:', error);
    throw error;
  } finally {
    await mongoose.disconnect();
    logger.info('Disconnected from MongoDB');
  }
}

// Run immediately if called directly
if (require.main === module) {
  runScheduledTasks()
    .then(() => {
      process.exit(0);
    })
    .catch((error) => {
      console.error('Fatal error:', error);
      process.exit(1);
    });
}

export default runScheduledTasks;
