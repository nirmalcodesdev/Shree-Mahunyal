/**
 * Cron Jobs Configuration
 * 
 * This file sets up cron jobs for scheduled tasks
 * Using node-cron for easy scheduling
 */

import cron from 'node-cron';
import resultScheduleService from '../services/resultSchedule.service';
import logger from './logger';

export function initializeCronJobs() {
  logger.info('Initializing cron jobs...');

  // Run auto-publish every 15 minutes
  cron.schedule('*/15 * * * *', async () => {
    logger.info('[CRON] Running auto-publish task...');
    try {
      const result = await resultScheduleService.autoPublishScheduledResults();
      logger.info(`[CRON] Auto-publish: ${result.published} published, ${result.failed} failed`);
      if (result.errors.length > 0) {
        logger.error('[CRON] Auto-publish errors:', result.errors);
      }
    } catch (error) {
      logger.error('[CRON] Error in auto-publish:', error);
    }
  });

  // Send reminder notifications daily at 9:00 AM
  cron.schedule('0 9 * * *', async () => {
    logger.info('[CRON] Running reminder notifications task...');
    try {
      const result = await resultScheduleService.sendReminderNotifications();
      logger.info(`[CRON] Reminders: ${result.sent} sent, ${result.failed} failed`);
      if (result.errors.length > 0) {
        logger.error('[CRON] Reminder errors:', result.errors);
      }
    } catch (error) {
      logger.error('[CRON] Error in reminders:', error);
    }
  });

  // Check overdue schedules every hour
  cron.schedule('0 * * * *', async () => {
    logger.info('[CRON] Checking overdue schedules...');
    try {
      const result = await resultScheduleService.checkOverdueSchedules();
      logger.info(`[CRON] Overdue check: ${result.overdue} overdue, ${result.updated} updated`);
    } catch (error) {
      logger.error('[CRON] Error checking overdue:', error);
    }
  });

  logger.info('Cron jobs initialized successfully');
}
