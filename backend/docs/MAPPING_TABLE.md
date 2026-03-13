# Frontend to Backend API Mapping Table

This document maps all frontend mock data and pages to their corresponding backend API endpoints.

## 📊 Complete Mapping Table

| Frontend File | Mock Data Export | Backend API Endpoint | HTTP Method | Auth Required | Response Format |
|--------------|------------------|---------------------|-------------|---------------|-----------------|
| **Authentication** |
| `authSlice.ts` | `mockCredentials` | `/api/auth/login` | POST | No | `{ user, accessToken, refreshToken }` |
| `authSlice.ts` | - | `/api/auth/register` | POST | No | `{ user, accessToken, refreshToken }` |
| `authSlice.ts` | - | `/api/auth/logout` | POST | Yes | `{ message }` |
| `authSlice.ts` | - | `/api/auth/refresh-token` | POST | No | `{ accessToken }` |
| `authSlice.ts` | - | `/api/auth/me` | GET | Yes | `{ user }` |
| **Students** |
| `mockData.ts` | `mockStudents` | `/api/students` | GET | Yes | Paginated list of students |
| `mockData.ts` | - | `/api/students/:id` | GET | Yes | Single student object |
| `AdminStudents.tsx` | - | `/api/students` | POST | Yes (Admin) | Created student object |
| `AdminStudents.tsx` | - | `/api/students/:id` | PUT | Yes (Admin) | Updated student object |
| `AdminStudents.tsx` | - | `/api/students/:id` | DELETE | Yes (Admin) | Success message |
| **Teachers** |
| `mockData.ts` | `mockTeachers` | `/api/teachers` | GET | Yes | Paginated list of teachers |
| `mockData.ts` | `mockFaculty` | `/api/teachers` | GET | Yes | Same as teachers endpoint |
| `AdminTeachers.tsx` | - | `/api/teachers/:id` | GET | Yes | Single teacher object |
| `AdminTeachers.tsx` | - | `/api/teachers` | POST | Yes (Admin) | Created teacher object |
| `AdminTeachers.tsx` | - | `/api/teachers/:id` | PUT | Yes (Admin) | Updated teacher object |
| `AdminTeachers.tsx` | - | `/api/teachers/:id` | DELETE | Yes (Admin) | Success message |
| **Notices** |
| `mockData.ts` | `mockNotices` | `/api/notices` | GET | No (Public) | Paginated list of notices |
| `NoticesPage.tsx` | - | `/api/notices/:id` | GET | No | Single notice object |
| `AdminNotices.tsx` | - | `/api/notices` | POST | Yes (Admin) | Created notice object |
| `AdminNotices.tsx` | - | `/api/notices/:id` | PUT | Yes (Admin) | Updated notice object |
| `AdminNotices.tsx` | - | `/api/notices/:id` | DELETE | Yes (Admin) | Success message |
| `NoticesPage.tsx` | - | `/api/notices/:id/view` | POST | No | Incremented view count |
| **Admissions** |
| `mockData.ts` | `mockAdmissions` | `/api/admissions` | GET | Yes (Admin) | Paginated list of applications |
| `ApplyAdmissionPage.tsx` | - | `/api/admissions` | POST | No (Public) | Created application object |
| `AdminAdmissions.tsx` | - | `/api/admissions/:id` | GET | Yes (Admin) | Single application object |
| `AdminAdmissions.tsx` | - | `/api/admissions/:id` | PUT | Yes (Admin) | Updated application object |
| `AdminAdmissions.tsx` | - | `/api/admissions/:id` | DELETE | Yes (Admin) | Success message |
| **Library** |
| `mockData.ts` | `mockLibraryItems` | `/api/library` | GET | Yes | Paginated list of library items |
| `AdminLibrary.tsx` | - | `/api/library/:id` | GET | Yes | Single library item |
| `AdminLibrary.tsx` | - | `/api/library` | POST | Yes (Admin) | Created library item |
| `AdminLibrary.tsx` | - | `/api/library/:id` | PUT | Yes (Admin) | Updated library item |
| `AdminLibrary.tsx` | - | `/api/library/:id` | DELETE | Yes (Admin) | Success message |
| `StudentLibrary.tsx` | - | `/api/library/:id/download` | POST | Yes | Incremented download count |
| **Events** |
| `mockData.ts` | `mockEvents` | `/api/events` | GET | No (Public) | Paginated list of events |
| `EventsPage.tsx` | - | `/api/events/:id` | GET | No | Single event object |
| `AdminDashboard.tsx` | - | `/api/events` | POST | Yes (Admin) | Created event object |
| - | - | `/api/events/:id` | PUT | Yes (Admin) | Updated event object |
| - | - | `/api/events/:id` | DELETE | Yes (Admin) | Success message |
| **Results** |
| `mockData.ts` | `mockResults` | `/api/results` | GET | Yes | Paginated list of results |
| `AdminResults.tsx` | - | `/api/results/:id` | GET | Yes | Single result object |
| `StudentResults.tsx` | - | `/api/results?studentId=:id` | GET | Yes | Student's results |
| `AdminResults.tsx` | - | `/api/results` | POST | Yes (Admin/Teacher) | Created result object |
| `AdminResults.tsx` | - | `/api/results/:id` | PUT | Yes (Admin/Teacher) | Updated result object |
| `AdminResults.tsx` | - | `/api/results/:id/publish` | POST | Yes (Admin) | Published result |
| `AdminResults.tsx` | - | `/api/results/:id` | DELETE | Yes (Admin) | Success message |
| **Fee Payments** |
| `mockData.ts` | `mockFeePayments` | `/api/fees` | GET | Yes | Paginated list of fee payments |
| `AdminFees.tsx` | - | `/api/fees/:id` | GET | Yes | Single fee payment |
| `StudentFees.tsx` | - | `/api/fees?studentId=:id` | GET | Yes | Student's fee records |
| `AdminFees.tsx` | - | `/api/fees` | POST | Yes (Admin) | Created fee payment |
| `AdminFees.tsx` | - | `/api/fees/:id` | PUT | Yes (Admin) | Updated fee payment |
| `AdminFees.tsx` | - | `/api/fees/:id` | DELETE | Yes (Admin) | Success message |
| **Attendance** |
| `mockData.ts` | `mockAttendanceRecords` | `/api/attendance` | GET | Yes | Paginated attendance records |
| `mockData.ts` | `mockAttendanceSummary` | `/api/attendance/summary/:studentId` | GET | Yes | Attendance summary |
| `AdminAttendance.tsx` | - | `/api/attendance/:id` | GET | Yes | Single attendance record |
| `StudentAttendance.tsx` | - | `/api/attendance?studentId=:id` | GET | Yes | Student's attendance |
| `AdminAttendance.tsx` | - | `/api/attendance` | POST | Yes (Admin/Teacher) | Marked attendance |
| `AdminAttendance.tsx` | - | `/api/attendance/:id` | PUT | Yes (Admin/Teacher) | Updated attendance |
| `AdminAttendance.tsx` | - | `/api/attendance/:id` | DELETE | Yes (Admin) | Success message |
| **Class Routine** |
| `mockData.ts` | `mockRoutinePeriods` | `/api/routine` | GET | No (Public) | List of routine periods |
| `AdminRoutine.tsx` | - | `/api/routine/:id` | GET | Yes | Single routine period |
| `StudentRoutine.tsx` | - | `/api/routine?class=:class&section=:section` | GET | Yes | Class routine |
| `AdminRoutine.tsx` | - | `/api/routine` | POST | Yes (Admin) | Created routine period |
| `AdminRoutine.tsx` | - | `/api/routine/:id` | PUT | Yes (Admin) | Updated routine period |
| `AdminRoutine.tsx` | - | `/api/routine/:id` | DELETE | Yes (Admin) | Success message |
| **Assignments** |
| `mockData.ts` | `mockAssignments` | `/api/assignments` | GET | Yes | Paginated list of assignments |
| `StudentAssignments.tsx` | - | `/api/assignments?class=:class&section=:section` | GET | Yes | Class assignments |
| - | - | `/api/assignments/:id` | GET | Yes | Single assignment |
| - | - | `/api/assignments` | POST | Yes (Admin/Teacher) | Created assignment |
| - | - | `/api/assignments/:id` | PUT | Yes (Admin/Teacher) | Updated assignment |
| - | - | `/api/assignments/:id` | DELETE | Yes (Admin/Teacher) | Success message |
| **Exam Schedules** |
| `mockData.ts` | `mockExamSchedules` | `/api/exams` | GET | Yes | Paginated exam schedules |
| `StudentExams.tsx` | - | `/api/exams?class=:class` | GET | Yes | Class exam schedule |
| - | - | `/api/exams/:id` | GET | Yes | Single exam schedule |
| - | - | `/api/exams` | POST | Yes (Admin) | Created exam schedule |
| - | - | `/api/exams/:id` | PUT | Yes (Admin) | Updated exam schedule |
| - | - | `/api/exams/:id` | DELETE | Yes (Admin) | Success message |
| **Gallery** |
| `mockData.ts` | `mockGalleryImages` | `/api/gallery` | GET | No (Public) | Paginated gallery images |
| `GalleryPage.tsx` | - | `/api/gallery?category=:category` | GET | No | Filtered gallery images |
| `GalleryPage.tsx` | - | `/api/gallery/:id` | GET | No | Single gallery image |
| - | - | `/api/gallery` | POST | Yes (Admin) | Created gallery image |
| - | - | `/api/gallery/:id` | PUT | Yes (Admin) | Updated gallery image |
| - | - | `/api/gallery/:id` | DELETE | Yes (Admin) | Success message |
| **Downloads** |
| `mockData.ts` | `mockDownloadResources` | `/api/downloads` | GET | No (Public) | Paginated download resources |
| `DownloadsPage.tsx` | - | `/api/downloads?category=:category` | GET | No | Filtered downloads |
| `DownloadsPage.tsx` | - | `/api/downloads/:id` | GET | No | Single download resource |
| - | - | `/api/downloads` | POST | Yes (Admin) | Created download resource |
| - | - | `/api/downloads/:id` | PUT | Yes (Admin) | Updated download resource |
| - | - | `/api/downloads/:id` | DELETE | Yes (Admin) | Success message |
| **Dashboard** |
| `mockData.ts` | `mockDashboardStats` | `/api/dashboard/stats` | GET | Yes (Admin) | Dashboard statistics |
| `mockData.ts` | `mockActivityLogs` | `/api/dashboard/activity-logs` | GET | Yes (Admin) | Recent activity logs |
| `AdminDashboard.tsx` | - | `/api/dashboard/activity-logs` | POST | Yes (Admin) | Created activity log |

## 🔍 Query Parameters

### Pagination (Available on all GET list endpoints)
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 20, max: 100)
- `sortBy` - Field to sort by (default: 'createdAt')
- `sortOrder` - Sort direction: 'asc' or 'desc' (default: 'desc')

### Filtering Examples

**Students:**
```
GET /api/students?class=10&section=A&status=active&search=John
```

**Notices:**
```
GET /api/notices?priority=urgent&isPublished=true
```

**Library:**
```
GET /api/library?class=10&subject=Mathematics&type=notes
```

**Attendance:**
```
GET /api/attendance?studentId=SMS2024001&date=2024-11-25&status=present
```

**Results:**
```
GET /api/results?studentId=SMS2024001&examType=First%20Term&academicYear=2081
```

## 📝 Sample Payloads

### Create Student
```json
POST /api/students
{
  "studentId": "SMS2024001",
  "name": "Aarav Sharma",
  "email": "aarav.sharma@student.sms.edu.np",
  "class": "10",
  "section": "A",
  "rollNumber": 1,
  "phone": "9841234567",
  "address": "Kathmandu, Nepal",
  "guardianName": "Ramesh Sharma",
  "guardianPhone": "9851234567",
  "dateOfBirth": "2009-03-15",
  "enrollmentDate": "2020-04-01",
  "status": "active"
}
```

### Create Notice
```json
POST /api/notices
{
  "title": "Annual Sports Week 2081",
  "content": "Sports week will commence from Mangsir 15-22, 2081...",
  "priority": "general",
  "createdBy": "Admin",
  "isPublished": true
}
```

### Mark Attendance
```json
POST /api/attendance
{
  "studentId": "SMS2024001",
  "studentName": "Aarav Sharma",
  "class": "10",
  "section": "A",
  "date": "2024-11-25",
  "status": "present"
}
```

## 🔄 Response Format Changes

### Before (Mock Data)
```javascript
// Direct array
const students = mockStudents;
```

### After (API Response)
```javascript
// Paginated response
{
  "success": true,
  "message": "Students retrieved successfully",
  "data": {
    "data": [...students],
    "meta": {
      "page": 1,
      "limit": 20,
      "total": 150,
      "totalPages": 8
    }
  }
}
```

## 🔑 Authentication Flow

1. **Login** → Receive `accessToken` and `refreshToken`
2. **Store tokens** in localStorage
3. **Include token** in Authorization header: `Bearer <accessToken>`
4. **Token expires** → Use `refreshToken` to get new `accessToken`
5. **Refresh fails** → Redirect to login

## ⚠️ Breaking Changes from Mock Data

1. **ID Fields**: Mock data uses string IDs (`'1'`, `'2'`), API returns MongoDB ObjectIds
2. **Date Fields**: Mock data uses ISO strings, API returns Date objects
3. **Pagination**: All list endpoints now return paginated responses
4. **Authentication**: Most endpoints require authentication (see Auth Required column)
5. **Response Wrapping**: All responses wrapped in `{ success, message, data }` format

## 🚀 Migration Checklist

- [ ] Update all API calls to use new endpoints
- [ ] Handle pagination in list components
- [ ] Add authentication token to requests
- [ ] Update response data extraction (`response.data.data`)
- [ ] Handle error responses properly
- [ ] Update loading states
- [ ] Remove mock data files
- [ ] Test all CRUD operations
- [ ] Verify role-based access control
- [ ] Test authentication flow (login, logout, refresh)

## 📞 Support

For questions about specific endpoints:
- Check `docs/openapi.yaml` for full API specification
- Import `docs/postman_collection.json` to test endpoints
- Review `backend/src/routes/` for route definitions
