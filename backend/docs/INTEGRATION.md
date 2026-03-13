# Frontend Integration Guide

This document provides step-by-step instructions for integrating the backend API with the existing React frontend.

## 🎯 Overview

The backend API is designed to seamlessly replace all mock data in the frontend. This guide will help you:
1. Configure the frontend to connect to the backend
2. Replace mock data with real API calls
3. Handle authentication and authorization
4. Implement error handling

## 📋 Prerequisites

- Backend API running on `http://localhost:5000`
- Database seeded with mock data (`npm run seed`)
- Frontend running on `http://localhost:5173`

## 🔧 Step 1: Environment Configuration

### Create Frontend Environment File

Create `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

## 🌐 Step 2: Create API Client

Create `frontend/src/utils/api.ts`:

```typescript
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for adding auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for handling errors
api.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config;

    // Handle 401 errors (token expired)
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        const response = await axios.post(
          `${import.meta.env.VITE_API_BASE_URL}/auth/refresh-token`,
          { refreshToken }
        );
        
        const { accessToken } = response.data.data;
        localStorage.setItem('accessToken', accessToken);
        
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed, logout user
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
```

## 🔐 Step 3: Update Authentication Slice

Update `frontend/src/store/slices/authSlice.ts`:

```typescript
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { AuthState, User } from '@/types';
import api from '@/utils/api';

const initialState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
};

// Async thunk for login
export const loginAsync = createAsyncThunk(
  'auth/login',
  async ({ email, password }: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      const { user, accessToken, refreshToken } = response.data;
      
      // Store tokens
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);
      
      return { user, token: accessToken };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Login failed');
    }
  }
);

// Async thunk for logout
export const logoutAsync = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      await api.post('/auth/logout');
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Logout failed');
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(loginAsync.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginAsync.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = true;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.error = null;
      })
      .addCase(loginAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = false;
        state.error = action.payload as string;
      })
      // Logout
      .addCase(logoutAsync.fulfilled, (state) => {
        state.isAuthenticated = false;
        state.user = null;
        state.token = null;
      });
  },
});

export const { clearError } = authSlice.actions;
export default authSlice.reducer;
```

## 📚 Step 4: Update Data Slices

Example for Students slice - update `frontend/src/store/slices/studentsSlice.ts`:

```typescript
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { Student } from '@/types';
import api from '@/utils/api';

interface StudentsState {
  students: Student[];
  selectedStudent: Student | null;
  isLoading: boolean;
  error: string | null;
  filters: {
    class: string;
    section: string;
    search: string;
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
}

const initialState: StudentsState = {
  students: [],
  selectedStudent: null,
  isLoading: false,
  error: null,
  filters: { class: '', section: '', search: '' },
  pagination: { page: 1, limit: 20, total: 0 },
};

// Fetch students
export const fetchStudents = createAsyncThunk(
  'students/fetchAll',
  async (params: { page?: number; limit?: number; class?: string; section?: string; search?: string }) => {
    const response = await api.get('/students', { params });
    return response.data;
  }
);

// Fetch single student
export const fetchStudentById = createAsyncThunk(
  'students/fetchById',
  async (id: string) => {
    const response = await api.get(`/students/${id}`);
    return response.data;
  }
);

// Create student
export const createStudent = createAsyncThunk(
  'students/create',
  async (data: Partial<Student>) => {
    const response = await api.post('/students', data);
    return response.data;
  }
);

// Update student
export const updateStudent = createAsyncThunk(
  'students/update',
  async ({ id, data }: { id: string; data: Partial<Student> }) => {
    const response = await api.put(`/students/${id}`, data);
    return response.data;
  }
);

// Delete student
export const deleteStudent = createAsyncThunk(
  'students/delete',
  async (id: string) => {
    await api.delete(`/students/${id}`);
    return id;
  }
);

const studentsSlice = createSlice({
  name: 'students',
  initialState,
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = { class: '', section: '', search: '' };
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all students
      .addCase(fetchStudents.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchStudents.fulfilled, (state, action) => {
        state.isLoading = false;
        state.students = action.payload.data;
        state.pagination = action.payload.meta;
      })
      .addCase(fetchStudents.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to fetch students';
      })
      // Create student
      .addCase(createStudent.fulfilled, (state, action) => {
        state.students.push(action.payload);
      })
      // Update student
      .addCase(updateStudent.fulfilled, (state, action) => {
        const index = state.students.findIndex((s) => s.id === action.payload.id);
        if (index !== -1) {
          state.students[index] = action.payload;
        }
      })
      // Delete student
      .addCase(deleteStudent.fulfilled, (state, action) => {
        state.students = state.students.filter((s) => s.id !== action.payload);
      });
  },
});

export const { setFilters, clearFilters } = studentsSlice.actions;
export default studentsSlice.reducer;
```

## 🎨 Step 5: Update Components

Update components to use the new async actions. Example for `AdminStudents.tsx`:

```typescript
import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { fetchStudents, setFilters } from '@/store/slices/studentsSlice';

const AdminStudents = () => {
  const dispatch = useAppDispatch();
  const { students, isLoading, filters, pagination } = useAppSelector((state) => state.students);

  useEffect(() => {
    dispatch(fetchStudents({ 
      page: pagination.page, 
      limit: pagination.limit,
      ...filters 
    }));
  }, [dispatch, pagination.page, filters]);

  const handleSearch = (search: string) => {
    dispatch(setFilters({ search }));
  };

  const handlePageChange = (page: number) => {
    dispatch(fetchStudents({ page, ...filters }));
  };

  if (isLoading) return <LoadingState />;

  return (
    <div>
      {/* Your component JSX */}
    </div>
  );
};
```

## 🗺️ API Endpoint Mapping

| Frontend Mock Data | Backend API Endpoint | Method | Auth Required |
|-------------------|---------------------|---------|---------------|
| `mockStudents` | `/api/students` | GET | Yes |
| `mockNotices` | `/api/notices` | GET | No (Public) |
| `mockTeachers` | `/api/teachers` | GET | Yes |
| `mockAdmissions` | `/api/admissions` | GET | Yes (Admin) |
| `mockLibraryItems` | `/api/library` | GET | Yes |
| `mockEvents` | `/api/events` | GET | No (Public) |
| `mockResults` | `/api/results` | GET | Yes |
| `mockFeePayments` | `/api/fees` | GET | Yes |
| `mockAttendanceRecords` | `/api/attendance` | GET | Yes |
| `mockRoutinePeriods` | `/api/routine` | GET | No (Public) |
| `mockAssignments` | `/api/assignments` | GET | Yes |
| `mockExamSchedules` | `/api/exams` | GET | Yes |
| `mockGalleryImages` | `/api/gallery` | GET | No (Public) |
| `mockDownloadResources` | `/api/downloads` | GET | No (Public) |
| `mockDashboardStats` | `/api/dashboard/stats` | GET | Yes (Admin) |
| `mockActivityLogs` | `/api/dashboard/activity-logs` | GET | Yes (Admin) |

## ⚠️ Error Handling

Add a global error handler:

```typescript
// frontend/src/components/ErrorBoundary.tsx
import { useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';

export const ApiErrorHandler = () => {
  const { toast } = useToast();

  useEffect(() => {
    const handleError = (event: any) => {
      if (event.detail?.type === 'api-error') {
        toast({
          title: 'Error',
          description: event.detail.message,
          variant: 'destructive',
        });
      }
    };

    window.addEventListener('api-error', handleError);
    return () => window.removeEventListener('api-error', handleError);
  }, [toast]);

  return null;
};
```

## ✅ Testing the Integration

1. **Start the backend:**
   ```bash
   cd backend
   npm run dev
   ```

2. **Seed the database:**
   ```bash
   npm run seed
   ```

3. **Start the frontend:**
   ```bash
   cd frontend
   npm run dev
   ```

4. **Test Login:**
   - Navigate to `http://localhost:5173/login`
   - Login with: `admin@sms.edu.np` / `admin123`
   - Verify dashboard loads with real data

5. **Verify API Calls:**
   - Open browser DevTools > Network tab
   - Navigate through the app
   - Confirm API calls to `http://localhost:5000/api/*`

## 🚀 Production Deployment

### Update Environment Variables

```env
# Production
VITE_API_BASE_URL=https://api.yourdomain.com/api
```

### Build Frontend

```bash
npm run build
```

### Configure CORS on Backend

Ensure backend `.env` has correct CORS origin:

```env
CORS_ORIGIN=https://yourdomain.com
```

## 📝 Next Steps

1. Remove all mock data files from `frontend/src/data/`
2. Update all remaining slices to use async thunks
3. Add proper error handling for all API calls
4. Implement loading states for better UX
5. Add retry logic for failed requests
6. Implement proper logout on 401 errors

## 🆘 Troubleshooting

**CORS Errors:**
- Ensure backend `CORS_ORIGIN` matches frontend URL
- Check browser console for specific CORS errors

**Authentication Errors:**
- Verify tokens are being stored in localStorage
- Check Authorization header in Network tab
- Ensure JWT_SECRET matches between environments

**Network Errors:**
- Confirm backend is running on correct port
- Check `VITE_API_BASE_URL` environment variable
- Verify MongoDB connection

## 📞 Support

For integration issues, check:
- Backend logs: `backend/logs/app.log`
- Frontend console errors
- Network tab in browser DevTools
