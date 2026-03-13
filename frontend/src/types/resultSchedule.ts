export interface ResultSchedule {
  id: string;
  examScheduleId?: string;
  examType: 'First Term' | 'Second Term' | 'Final' | 'Unit Test' | 'Mid Term' | 'Pre-Board';
  class: string;
  stream?: 'General' | 'Technical';
  section?: string;
  academicYear: string;
  
  // Publication scheduling
  scheduledPublishDate: string;
  scheduledPublishTime: string;
  isPublished: boolean;
  publishedAt?: string;
  actualPublishDate?: string;
  
  // Auto-publish settings
  autoPublish: boolean;
  
  // Notifications
  notifyStudents: boolean;
  notifyBeforeDays: number[];
  lastNotificationSent?: string;
  notificationsSent: Array<{
    type: 'reminder' | 'published';
    sentAt: string;
    daysBefore?: number;
  }>;
  
  // Status
  status: 'scheduled' | 'published' | 'cancelled' | 'delayed';
  
  // Metadata
  createdBy: string;
  publishedBy?: string;
  remarks?: string;
  cancellationReason?: string;
  
  // Results summary
  totalStudents?: number;
  publishedResults?: number;
  unpublishedResults?: number;
  
  // Timestamps
  createdAt: string;
  updatedAt: string;
  
  // Virtual fields
  scheduledDateTime?: string;
  daysUntilPublish?: number;
  isOverdue?: boolean;
}
