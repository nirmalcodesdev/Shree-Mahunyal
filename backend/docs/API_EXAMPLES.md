# API Usage Examples

This document provides practical examples of using the School Management System API.

## 🔑 Authentication Examples

### Login as Admin

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@sms.edu.np",
    "password": "admin123"
  }'
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "_id": "6547abc123def456789",
      "email": "admin@sms.edu.np",
      "name": "System Administrator",
      "role": "admin",
      "isActive": true
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Using the Access Token

Store the `accessToken` and include it in subsequent requests:

```bash
curl -X GET http://localhost:5000/api/students \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

## 👨‍🎓 Student Management Examples

### Get All Students (Paginated)

```bash
curl -X GET "http://localhost:5000/api/students?page=1&limit=10&class=10&section=A" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Search Students

```bash
curl -X GET "http://localhost:5000/api/students?search=Aarav" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Get Student by ID

```bash
curl -X GET http://localhost:5000/api/students/6547abc123def456789 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Create New Student

```bash
curl -X POST http://localhost:5000/api/students \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "studentId": "SMS2024100",
    "name": "New Student",
    "email": "new.student@sms.edu.np",
    "class": "9",
    "section": "A",
    "rollNumber": 25,
    "phone": "9841234567",
    "address": "Kathmandu, Nepal",
    "guardianName": "Guardian Name",
    "guardianPhone": "9851234567",
    "dateOfBirth": "2010-01-15",
    "enrollmentDate": "2024-01-01",
    "status": "active"
  }'
```

### Update Student

```bash
curl -X PUT http://localhost:5000/api/students/6547abc123def456789 \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "9841111111",
    "address": "New Address, Kathmandu"
  }'
```

### Delete Student

```bash
curl -X DELETE http://localhost:5000/api/students/6547abc123def456789 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 📢 Notice Management Examples

### Get All Notices (Public)

```bash
curl -X GET "http://localhost:5000/api/notices?priority=urgent&page=1&limit=5"
```

### Create Notice (Admin Only)

```bash
curl -X POST http://localhost:5000/api/notices \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Important Notice",
    "content": "This is an important announcement for all students...",
    "priority": "urgent",
    "createdBy": "Admin",
    "isPublished": true
  }'
```

### Increment View Count

```bash
curl -X POST http://localhost:5000/api/notices/6547abc123def456789/view
```

## 📚 Library Examples

### Get Library Items

```bash
curl -X GET "http://localhost:5000/api/library?class=10&subject=Mathematics" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Download Book (Increment Download Count)

```bash
curl -X POST http://localhost:5000/api/library/6547abc123def456789/download \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 📝 Attendance Examples

### Mark Attendance

```bash
curl -X POST http://localhost:5000/api/attendance \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "studentId": "SMS2024001",
    "studentName": "Aarav Sharma",
    "class": "10",
    "section": "A",
    "date": "2024-11-25",
    "status": "present"
  }'
```

### Get Attendance Summary

```bash
curl -X GET "http://localhost:5000/api/attendance/summary/SMS2024001?month=11&year=2024" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 📊 Results Examples

### Get Student Results

```bash
curl -X GET "http://localhost:5000/api/results?studentId=SMS2024001&examType=First%20Term" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Create Result

```bash
curl -X POST http://localhost:5000/api/results \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "studentId": "SMS2024001",
    "studentName": "Aarav Sharma",
    "class": "10",
    "section": "A",
    "examType": "First Term",
    "academicYear": "2081",
    "subjects": [
      {
        "name": "Mathematics",
        "fullMarks": 100,
        "passMarks": 35,
        "obtainedMarks": 85,
        "grade": "A",
        "gradePoint": 3.6
      }
    ],
    "totalMarks": 100,
    "obtainedMarks": 85,
    "percentage": 85.0,
    "gpa": 3.6,
    "remarks": "Excellent",
    "isPublished": false
  }'
```

### Publish Result

```bash
curl -X POST http://localhost:5000/api/results/6547abc123def456789/publish \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 💰 Fee Management Examples

### Get Student Fee Records

```bash
curl -X GET "http://localhost:5000/api/fees?studentId=SMS2024001" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Create Fee Payment

```bash
curl -X POST http://localhost:5000/api/fees \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "studentId": "SMS2024001",
    "studentName": "Aarav Sharma",
    "class": "10",
    "section": "A",
    "feeType": "Tuition Fee",
    "amount": 15000,
    "paidAmount": 15000,
    "dueAmount": 0,
    "paymentDate": "2024-11-20",
    "dueDate": "2024-11-30",
    "status": "paid",
    "receiptNumber": "RCP-2024-001",
    "paymentMethod": "bank"
  }'
```

## 📅 Dashboard Examples

### Get Dashboard Stats

```bash
curl -X GET http://localhost:5000/api/dashboard/stats \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Response:**
```json
{
  "success": true,
  "message": "Dashboard stats retrieved successfully",
  "data": {
    "totalStudents": 487,
    "totalTeachers": 35,
    "activeNotices": 8,
    "pendingAdmissions": 3,
    "totalDownloads": 12456,
    "totalClasses": 10
  }
}
```

### Get Activity Logs

```bash
curl -X GET "http://localhost:5000/api/dashboard/activity-logs?limit=10" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 🎓 Admission Examples

### Submit Admission Application (Public)

```bash
curl -X POST http://localhost:5000/api/admissions \
  -H "Content-Type: application/json" \
  -d '{
    "applicantName": "New Applicant",
    "email": "applicant@gmail.com",
    "phone": "9841234567",
    "dateOfBirth": "2014-05-12",
    "guardianName": "Guardian Name",
    "guardianPhone": "9851234567",
    "address": "Kathmandu, Nepal",
    "applyingForClass": "6",
    "documents": ["birth-certificate", "previous-marksheet"]
  }'
```

### Update Admission Status (Admin)

```bash
curl -X PUT http://localhost:5000/api/admissions/6547abc123def456789 \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "accepted",
    "remarks": "Application approved. Please complete admission formalities."
  }'
```

## 📖 Using with JavaScript/TypeScript

### Axios Example

```typescript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
});

// Add token to all requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Login
const login = async (email: string, password: string) => {
  const response = await api.post('/auth/login', { email, password });
  localStorage.setItem('accessToken', response.data.data.accessToken);
  return response.data.data.user;
};

// Get students
const getStudents = async (page = 1, limit = 20) => {
  const response = await api.get('/students', { params: { page, limit } });
  return response.data.data;
};

// Create student
const createStudent = async (studentData) => {
  const response = await api.post('/students', studentData);
  return response.data.data;
};
```

### Fetch API Example

```javascript
const API_BASE_URL = 'http://localhost:5000/api';

// Login
async function login(email, password) {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });
  
  const data = await response.json();
  
  if (data.success) {
    localStorage.setItem('accessToken', data.data.accessToken);
    return data.data.user;
  }
  
  throw new Error(data.message);
}

// Get students with authentication
async function getStudents(page = 1) {
  const token = localStorage.getItem('accessToken');
  
  const response = await fetch(`${API_BASE_URL}/students?page=${page}`, {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });
  
  const data = await response.json();
  return data.data;
}
```

## 🔄 Error Handling

### Standard Error Response

```json
{
  "success": false,
  "message": "Error message",
  "error": "Detailed error description"
}
```

### Validation Error Response

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "body.email",
      "message": "Invalid email address"
    },
    {
      "field": "body.password",
      "message": "Password must be at least 6 characters"
    }
  ]
}
```

### Handling Errors in JavaScript

```javascript
try {
  const response = await api.post('/students', studentData);
  console.log('Success:', response.data);
} catch (error) {
  if (error.response) {
    // Server responded with error
    console.error('Error:', error.response.data.message);
    
    if (error.response.data.errors) {
      // Validation errors
      error.response.data.errors.forEach(err => {
        console.error(`${err.field}: ${err.message}`);
      });
    }
  } else if (error.request) {
    // Request made but no response
    console.error('Network error');
  } else {
    console.error('Error:', error.message);
  }
}
```

## 📝 Notes

- Replace `YOUR_TOKEN` with actual JWT token from login
- All dates should be in ISO 8601 format
- Pagination: default `page=1`, `limit=20`
- Maximum page size: 100 items
- All timestamps are in UTC

For complete API documentation, see `docs/openapi.yaml` or import `docs/postman_collection.json` into Postman.
