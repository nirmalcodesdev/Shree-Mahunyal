/**
 * Result Schedule Service
 * Handles auto-publishing and notification scheduling
 */
import ResultSchedule from '../models/ResultSchedule.model';
import Result from '../models/Result.model';
import Student from '../models/Student.model';
import notificationService from './notification.service';

class ResultScheduleService {
  /**
   * Auto-publish results that are scheduled for now or past
   * Should be called by a cron job every hour or every 15 minutes
   */
  async autoPublishScheduledResults(): Promise<{
    published: number;
    failed: number;
    errors: string[];
  }> {
    const now = new Date();
    
    // Find schedules that should be published
    const schedules = await ResultSchedule.find({
      status: 'scheduled',
      isPublished: false,
      autoPublish: true,
    });

    const dueSchedules = schedules.filter(s => {
      const scheduledDateTime = this.getScheduledDateTime(s);
      return scheduledDateTime <= now;
    });

    let published = 0;
    let failed = 0;
    const errors: string[] = [];

    for (const schedule of dueSchedules) {
      try {
        await this.publishResultsForSchedule(schedule);
        published++;
      } catch (error: any) {
        failed++;
        errors.push(`Failed to publish schedule ${schedule._id}: ${error.message}`);
        console.error(`Failed to publish schedule ${schedule._id}:`, error);
      }
    }

    return { published, failed, errors };
  }

  /**
   * Send reminder notifications to students
   * Should be called by a cron job daily
   */
  async sendReminderNotifications(): Promise<{
    sent: number;
    failed: number;
    errors: string[];
  }> {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    // Find schedules that need reminders
    const schedules = await ResultSchedule.find({
      status: 'scheduled',
      isPublished: false,
      notifyStudents: true,
    });

    let sent = 0;
    let failed = 0;
    const errors: string[] = [];

    for (const schedule of schedules) {
      try {
        const scheduledDate = new Date(schedule.scheduledPublishDate);
        const scheduleDay = new Date(scheduledDate.getFullYear(), scheduledDate.getMonth(), scheduledDate.getDate());
        
        // Calculate days until publish
        const diffTime = scheduleDay.getTime() - today.getTime();
        const daysUntil = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        // Check if we should send reminder for this schedule
        if (schedule.notifyBeforeDays.includes(daysUntil)) {
          // Check if we haven't already sent notification today
          const lastSent = schedule.lastNotificationSent;
          const lastSentDay = lastSent ? new Date(lastSent.getFullYear(), lastSent.getMonth(), lastSent.getDate()) : null;
          
          if (!lastSentDay || lastSentDay.getTime() !== today.getTime()) {
            await this.sendReminderNotification(schedule, daysUntil);
            sent++;
          }
        }
      } catch (error: any) {
        failed++;
        errors.push(`Failed to send reminder for schedule ${schedule._id}: ${error.message}`);
        console.error(`Failed to send reminder for schedule ${schedule._id}:`, error);
      }
    }

    return { sent, failed, errors };
  }

  /**
   * Publish results for a specific schedule
   */
  private async publishResultsForSchedule(schedule: any): Promise<void> {
    // Build filter for results
    const filter: any = {
      class: schedule.class,
      examType: schedule.examType,
      academicYear: schedule.academicYear,
      isPublished: false,
    };
    if (schedule.stream) filter.stream = schedule.stream;
    if (schedule.section) filter.section = schedule.section;

    // Update results to published
    const updateData = {
      isPublished: true,
      publishedAt: new Date(),
      publishedBy: 'System (Auto-publish)',
    };

    const result = await Result.updateMany(filter, updateData);

    // Update schedule
    schedule.isPublished = true;
    schedule.publishedAt = new Date();
    schedule.actualPublishDate = new Date();
    schedule.publishedBy = 'System (Auto-publish)';
    schedule.status = 'published';
    schedule.publishedResults = result.modifiedCount;

    // Get total students count
    const studentFilter: any = { class: schedule.class };
    if (schedule.stream) studentFilter.stream = schedule.stream;
    if (schedule.section) studentFilter.section = schedule.section;
    schedule.totalStudents = await Student.countDocuments(studentFilter);
    schedule.unpublishedResults = schedule.totalStudents - schedule.publishedResults;

    await schedule.save();

    // Send notifications to students
    if (schedule.notifyStudents) {
      await this.sendPublishedNotification(schedule);
    }
  }

  /**
   * Send reminder notification
   */
  private async sendReminderNotification(schedule: any, daysUntil: number): Promise<void> {
    const filter: any = { class: schedule.class };
    if (schedule.stream) filter.stream = schedule.stream;
    if (schedule.section) filter.section = schedule.section;

    const students = await Student.find(filter).select('_id name email');

    const title = 'Result Publication Reminder';
    const message = daysUntil === 0
      ? `${schedule.examType} results will be published today!`
      : `${schedule.examType} results will be published in ${daysUntil} ${daysUntil === 1 ? 'day' : 'days'}`;

    // Create notifications for all students
    for (const student of students) {
      await notificationService.createNotification({
        userId: student._id.toString(),
        title,
        message,
        type: 'info',
        link: '/results',
      });
    }

    // Update schedule
    schedule.notificationsSent.push({
      type: 'reminder',
      sentAt: new Date(),
      daysBefore: daysUntil,
    });
    schedule.lastNotificationSent = new Date();
    await schedule.save();
  }

  /**
   * Send published notification
   */
  private async sendPublishedNotification(schedule: any): Promise<void> {
    const filter: any = { class: schedule.class };
    if (schedule.stream) filter.stream = schedule.stream;
    if (schedule.section) filter.section = schedule.section;

    const students = await Student.find(filter).select('_id name email');

    const title = 'Results Published!';
    const message = `${schedule.examType} results for Class ${schedule.class} are now available. Check your results now!`;

    // Create notifications for all students
    for (const student of students) {
      await notificationService.createNotification({
        userId: student._id.toString(),
        title,
        message,
        type: 'success',
        link: '/results',
      });
    }

    // Update schedule
    schedule.notificationsSent.push({
      type: 'published',
      sentAt: new Date(),
    });
    schedule.lastNotificationSent = new Date();
    await schedule.save();
  }

  /**
   * Get scheduled datetime by combining date and time
   */
  private getScheduledDateTime(schedule: any): Date {
    const [hours, minutes] = schedule.scheduledPublishTime.split(':');
    const date = new Date(schedule.scheduledPublishDate);
    date.setHours(parseInt(hours), parseInt(minutes), 0, 0);
    return date;
  }

  /**
   * Check for overdue schedules and update their status
   */
  async checkOverdueSchedules(): Promise<{
    overdue: number;
    updated: number;
  }> {
    const now = new Date();
    const schedules = await ResultSchedule.find({
      status: 'scheduled',
      isPublished: false,
      autoPublish: false, // Only for manual publish schedules
    });

    const overdueSchedules = schedules.filter(s => {
      const scheduledDateTime = this.getScheduledDateTime(s);
      return scheduledDateTime < now;
    });

    let updated = 0;
    for (const schedule of overdueSchedules) {
      schedule.status = 'delayed';
      schedule.remarks = schedule.remarks 
        ? `${schedule.remarks}\n[System] Schedule is overdue.`
        : '[System] Schedule is overdue.';
      await schedule.save();
      updated++;
    }

    return {
      overdue: overdueSchedules.length,
      updated,
    };
  }
}

export default new ResultScheduleService();
