# Assumptions and Design Decisions

This document outlines assumptions made during backend development and design decisions where the frontend requirements were ambiguous.

## 🎯 Authentication & Authorization

### Assumptions:
1. **JWT Token Expiry**: Access tokens expire after 24 hours, refresh tokens after 7 days
   - *Rationale*: Balance between security and user experience
   - *TODO*: Adjust based on security requirements

2. **User Roles**: Four distinct roles implemented (admin, student, teacher, parent)
   - *Assumption*: Parent role exists but not actively used in current frontend
   - *TODO*: Implement parent-specific endpoints if needed

3. **Password Requirements**: Minimum 6 characters
   - *Assumption*: Simple validation for MVP
   - *TODO*: Implement stronger password policies (uppercase, numbers, special chars)

4. **Student Auto-Login**: Students can login using their email/password
   - *Assumption*: Each student has a User account linked via studentId
   - *TODO*: Clarify if students should have separate registration flow

## 📊 Data Models

### Student Model:
1. **Student ID Format**: Free-form string (e.g., "SMS2024001")
   - *Assumption*: School manually assigns IDs
   - *TODO*: Implement auto-generation if needed

2. **Avatar Field**: Optional, defaults to undefined
   - *Assumption*: File upload functionality to be implemented later
   - *TODO*: Add file upload endpoint and storage integration

3. **Status Field**: Three states (active, inactive, graduated)
   - *Assumption*: Graduated students remain in system for records
   - *TODO*: Clarify archival/deletion policies

### Teacher Model:
1. **Salary Field**: Optional and not exposed in API responses
   - *Assumption*: Sensitive data, restricted to admin only
   - *TODO*: Create separate endpoint for salary management if needed

2. **Classes & Subjects**: Stored as arrays of strings
   - *Assumption*: No strict validation against predefined lists
   - *TODO*: Consider creating Class and Subject reference collections

### Attendance Model:
1. **Unique Constraint**: One attendance record per student per day
   - *Assumption*: Daily attendance only (not per period)
   - *TODO*: Clarify if period-wise attendance is needed

2. **Attendance Summary Calculation**: Computed on-demand
   - *Assumption*: Not stored, calculated from records
   - *TODO*: Consider caching for performance

### Results Model:
1. **Rank Calculation**: Manual entry, not auto-calculated
   - *Assumption*: Teachers/admin determine rank
   - *TODO*: Implement auto-ranking based on GPA/percentage

2. **Published Flag**: Controls visibility to students
   - *Assumption*: Results only visible to students when published
   - *TODO*: Verify access control implementation

### Fee Model:
1. **Fee Types**: Free-form string field
   - *Assumption*: Schools may have varying fee categories
   - *TODO*: Consider predefined fee type enum

2. **Receipt Number Generation**: Manual entry
   - *Assumption*: School uses existing receipt system
   - *TODO*: Implement auto-generation with pattern (e.g., RCP-YYYY-XXXX)

3. **Overdue Status**: Set when due date passed and status is pending
   - *Assumption*: Automatically updated by application logic
   - *TODO*: Implement scheduled job to update overdue statuses

## 🔐 Security

### Assumptions:
1. **CORS Origin**: Single origin allowed (frontend URL)
   - *Assumption*: One frontend deployment
   - *TODO*: Support multiple origins for staging/production

2. **Rate Limiting**: 100 requests per 15 minutes per IP
   - *Assumption*: Reasonable for school usage
   - *TODO*: Implement user-based rate limiting for authenticated endpoints

3. **File Upload**: Not implemented in current version
   - *Assumption*: Use placeholder URLs for avatars/files
   - *TODO*: Implement secure file upload with size/type validation

4. **Password Reset**: Not implemented
   - *Assumption*: Admins manually reset passwords
   - *TODO*: Implement forgot password flow with email verification

## 📅 Date & Time

### Assumptions:
1. **Timezone**: All dates stored in UTC
   - *Assumption*: Nepal timezone (UTC+5:45) handled by frontend
   - *TODO*: Clarify timezone handling requirements

2. **Academic Year Format**: Free-form string (e.g., "2081" for Nepali calendar)
   - *Assumption*: Schools use Nepali calendar year
   - *TODO*: Validate format if standardization needed

3. **Date of Birth**: Stored as Date object
   - *Assumption*: Frontend sends ISO date strings
   - *TODO*: Clarify if Nepali calendar conversion is needed

## 🔍 Pagination & Filtering

### Assumptions:
1. **Default Page Size**: 20 items per page
   - *Assumption*: Balances performance and UX
   - *TODO*: Make configurable per resource type

2. **Maximum Page Size**: 100 items
   - *Assumption*: Prevents excessive server load
   - *TODO*: Adjust based on performance testing

3. **Search Implementation**: Text search on name/email/ID fields
   - *Assumption*: Basic search sufficient for MVP
   - *TODO*: Implement full-text search with MongoDB Atlas Search

4. **Sort Default**: Most recent first (createdAt DESC)
   - *Assumption*: Latest data most relevant
   - *TODO*: Allow frontend to specify default sort

## 📧 Notifications

### Assumptions:
1. **Email Notifications**: Not implemented
   - *Assumption*: Out of scope for MVP
   - *TODO*: Implement email service (SendGrid, AWS SES) for:
     - Admission status updates
     - Fee payment reminders
     - Result publication alerts
     - Assignment notifications

2. **Push Notifications**: Not implemented
   - *TODO*: Consider for mobile app in future

## 📁 File Management

### Assumptions:
1. **Library Items**: File URLs stored as strings
   - *Assumption*: Files hosted externally or manually uploaded
   - *TODO*: Implement file upload to S3/CloudStorage

2. **Gallery Images**: URLs point to local assets or external CDN
   - *Assumption*: Images managed separately
   - *TODO*: Implement image upload with thumbnail generation

3. **Download Resources**: Similar to library items
   - *TODO*: Implement secure file download with access logging

## 🎓 Academic Features

### Assumptions:
1. **Class Structure**: Simple string-based (e.g., "10", "9")
   - *Assumption*: No complex class hierarchy
   - *TODO*: Consider Class model if structure becomes complex

2. **Sections**: Single character strings (e.g., "A", "B")
   - *Assumption*: Maximum 26 sections per class
   - *TODO*: Validate section naming convention

3. **Subjects**: Free-form strings stored per teacher/assignment
   - *Assumption*: No need for Subject master data
   - *TODO*: Create Subject collection if standardization needed

4. **Exam Types**: Enum (First Term, Second Term, Final, Unit Test)
   - *Assumption*: Standard exam types across school
   - *TODO*: Make configurable if schools have different exam structures

## 🏗️ Infrastructure

### Assumptions:
1. **Database**: Single MongoDB instance
   - *Assumption*: Suitable for school-size data
   - *TODO*: Consider MongoDB Atlas with replica sets for production

2. **Logging**: File-based with Winston
   - *Assumption*: Sufficient for initial deployment
   - *TODO*: Integrate with centralized logging (ELK, CloudWatch)

3. **Monitoring**: Basic health check endpoint
   - *TODO*: Implement comprehensive monitoring (Prometheus, DataDog)

4. **Backup Strategy**: Not automated
   - *Assumption*: Manual MongoDB backups
   - *TODO*: Implement automated daily backups with retention policy

## 🔄 Data Migration

### Assumptions:
1. **Mock Data Preservation**: Seed script recreates exact frontend mock data
   - *Assumption*: Ensures seamless transition
   - *TODO*: Remove mock data after successful migration

2. **Data Validation**: Basic validation only
   - *Assumption*: Frontend validates before sending
   - *TODO*: Implement comprehensive server-side validation

## 🌐 API Versioning

### Assumptions:
1. **No Versioning**: Current API is v1 without explicit version in URL
   - *Assumption*: Breaking changes will be managed carefully
   - *TODO*: Implement `/api/v1/` prefix before public release

## ⚡ Performance

### Assumptions:
1. **Database Indexing**: Basic indexes on frequently queried fields
   - *Assumption*: Adequate for school-size data (<10,000 students)
   - *TODO*: Add compound indexes based on query patterns

2. **Caching**: Not implemented
   - *Assumption*: Database performance sufficient
   - *TODO*: Implement Redis caching for frequently accessed data

3. **Connection Pooling**: Default Mongoose settings
   - *TODO*: Optimize pool size based on load testing

## 📱 Mobile Support

### Assumptions:
1. **API is Mobile-Ready**: Same API for web and potential mobile apps
   - *Assumption*: REST API suitable for mobile
   - *TODO*: Consider GraphQL if mobile app needs flexibility

## 🔒 Data Privacy

### Assumptions:
1. **GDPR/Privacy Compliance**: Basic implementation
   - *Assumption*: School handles consent externally
   - *TODO*: Implement data export/deletion endpoints for compliance

2. **Audit Logging**: Activity logs for admin actions only
   - *TODO*: Implement comprehensive audit trail for sensitive operations

## 🎯 Future Considerations

1. **Multi-School Support**: Current design assumes single school
   - *TODO*: Add school/tenant identifier if multi-tenancy needed

2. **Internationalization**: Hardcoded English messages
   - *TODO*: Implement i18n for multi-language support

3. **Real-time Features**: No WebSocket/Socket.io implementation
   - *TODO*: Consider for live notifications, attendance marking

4. **Reporting**: Basic statistics only
   - *TODO*: Implement comprehensive reporting with PDF generation

5. **Parent Portal**: Minimal parent role implementation
   - *TODO*: Expand parent-specific features and access controls

## 📝 Notes

All TODOs are documented in code comments with `TODO:` prefix for easy searching.

For questions or clarifications about these assumptions, please contact the development team.
