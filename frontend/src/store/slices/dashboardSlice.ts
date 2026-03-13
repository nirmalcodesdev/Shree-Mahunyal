import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import api from '@/utils/api';

interface DashboardStats {
  totalStudents: number;
  totalTeachers: number;
  activeNotices: number;
  pendingAdmissions: number;
  totalDownloads: number;
  totalClasses: number;
}

interface EnrollmentData {
  month: string;
  students: number;
  fullDate: string;
}


interface ActivityLog {
  id: string;
  action: string;
  user: string;
  details?: string;
  createdAt: string;
}

interface DashboardState {
  stats: DashboardStats | null;
  activityLogs: ActivityLog[];
  isLoading: boolean;
  enrollmentTrend: EnrollmentData[];
  error: string | null;
}

const initialState: DashboardState = {
  stats: null,
  activityLogs: [],
  enrollmentTrend: [],
  isLoading: false,
  error: null,
};

export const fetchDashboardStats = createAsyncThunk(
  'dashboard/fetchStats',
  async (_, { rejectWithValue }) => {
    try {
      const response: any = await api.get('/dashboard/stats');
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch dashboard stats');
    }
  }
);

export const fetchActivityLogs = createAsyncThunk(
  'dashboard/fetchActivityLogs',
  async (limit: number = 10, { rejectWithValue }) => {
    try {
      const response: any = await api.get('/dashboard/activity-logs', { params: { limit } });
      const logs = response.data.map((log: any) => ({
        id: log._id,
        action: log.action,
        user: log.user,
        details: log.details,
        createdAt: log.createdAt,
      }));
      return logs;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch activity logs');
    }
  }
);

export const fetchEnrollmentTrend = createAsyncThunk(
  'dashboard/fetchEnrollmentTrend',
  async (_, { rejectWithValue }) => {
    try {
      const response: any = await api.get('/dashboard/enrollment-trend');
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch enrollment trend');
    }
  }
);

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardStats.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchDashboardStats.fulfilled, (state, action) => {
        state.isLoading = false;
        state.stats = action.payload;
      })
      .addCase(fetchDashboardStats.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchActivityLogs.fulfilled, (state, action) => {
        state.activityLogs = action.payload;
      })
      .addCase(fetchEnrollmentTrend.fulfilled, (state, action) => { // Add this
        state.enrollmentTrend = action.payload;
      });
  },
});

export const { setLoading, setError } = dashboardSlice.actions;
export default dashboardSlice.reducer;
