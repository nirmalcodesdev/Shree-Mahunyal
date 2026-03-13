import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { ResultSchedule } from '@/types/resultSchedule';
import api from '@/utils/api';

interface ResultScheduleState {
  schedules: ResultSchedule[];
  upcomingSchedules: ResultSchedule[];
  selectedSchedule: ResultSchedule | null;
  isLoading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

const initialState: ResultScheduleState = {
  schedules: [],
  upcomingSchedules: [],
  selectedSchedule: null,
  isLoading: false,
  error: null,
  pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
};

// Fetch all schedules (admin)
export const fetchResultSchedules = createAsyncThunk(
  'resultSchedule/fetchAll',
  async (params: { 
    page?: number; 
    limit?: number; 
    class?: string; 
    stream?: string;
    section?: string;
    examType?: string; 
    academicYear?: string;
    status?: string;
  } = {}, { rejectWithValue }) => {
    try {
      const response: any = await api.get('/result-schedules', { params });
      const { data, meta } = response.data;
      
      const mappedSchedules = data.map((schedule: any) => ({
        id: schedule._id,
        examScheduleId: schedule.examScheduleId,
        examType: schedule.examType,
        class: schedule.class,
        stream: schedule.stream,
        section: schedule.section,
        academicYear: schedule.academicYear,
        scheduledPublishDate: schedule.scheduledPublishDate,
        scheduledPublishTime: schedule.scheduledPublishTime,
        isPublished: schedule.isPublished,
        publishedAt: schedule.publishedAt,
        actualPublishDate: schedule.actualPublishDate,
        autoPublish: schedule.autoPublish,
        notifyStudents: schedule.notifyStudents,
        notifyBeforeDays: schedule.notifyBeforeDays,
        lastNotificationSent: schedule.lastNotificationSent,
        notificationsSent: schedule.notificationsSent,
        status: schedule.status,
        createdBy: schedule.createdBy,
        publishedBy: schedule.publishedBy,
        remarks: schedule.remarks,
        cancellationReason: schedule.cancellationReason,
        totalStudents: schedule.totalStudents,
        publishedResults: schedule.publishedResults,
        unpublishedResults: schedule.unpublishedResults,
        createdAt: schedule.createdAt,
        updatedAt: schedule.updatedAt,
        scheduledDateTime: schedule.scheduledDateTime,
        daysUntilPublish: schedule.daysUntilPublish,
        isOverdue: schedule.isOverdue,
      }));

      return { schedules: mappedSchedules, meta };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch result schedules');
    }
  }
);

// Fetch upcoming schedules (student)
export const fetchUpcomingSchedules = createAsyncThunk(
  'resultSchedule/fetchUpcoming',
  async (_, { rejectWithValue }) => {
    try {
      const response: any = await api.get('/result-schedules/upcoming');
      const schedules = response.data;
      
      const mappedSchedules = schedules.map((schedule: any) => ({
        id: schedule._id,
        examType: schedule.examType,
        class: schedule.class,
        stream: schedule.stream,
        section: schedule.section,
        academicYear: schedule.academicYear,
        scheduledPublishDate: schedule.scheduledPublishDate,
        scheduledPublishTime: schedule.scheduledPublishTime,
        isPublished: schedule.isPublished,
        status: schedule.status,
        scheduledDateTime: schedule.scheduledDateTime,
        daysUntilPublish: schedule.daysUntilPublish,
      }));

      return mappedSchedules;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch upcoming schedules');
    }
  }
);

// Create schedule
export const createResultSchedule = createAsyncThunk(
  'resultSchedule/create',
  async (data: Partial<ResultSchedule>, { rejectWithValue }) => {
    try {
      console.log('🔵 [ResultSchedule] Creating result schedule');
      console.log('🔵 [ResultSchedule] Data:', JSON.stringify(data, null, 2));
      console.log('🔵 [ResultSchedule] API endpoint: /result-schedules');
      console.log('🔵 [ResultSchedule] Full URL: ' + (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api') + '/result-schedules');
      
      const response: any = await api.post('/result-schedules', data);
      
      console.log('🔵 [ResultSchedule] Response received:', response);
      const schedule = response.data;
      return {
        id: schedule._id,
        examType: schedule.examType,
        class: schedule.class,
        stream: schedule.stream,
        section: schedule.section,
        academicYear: schedule.academicYear,
        scheduledPublishDate: schedule.scheduledPublishDate,
        scheduledPublishTime: schedule.scheduledPublishTime,
        autoPublish: schedule.autoPublish,
        notifyStudents: schedule.notifyStudents,
        notifyBeforeDays: schedule.notifyBeforeDays,
        status: schedule.status,
        createdBy: schedule.createdBy,
        remarks: schedule.remarks,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create schedule');
    }
  }
);

// Update schedule
export const updateResultSchedule = createAsyncThunk(
  'resultSchedule/update',
  async ({ id, data }: { id: string; data: Partial<ResultSchedule> }, { rejectWithValue }) => {
    try {
      const response: any = await api.put(`/result-schedules/${id}`, data);
      const schedule = response.data;
      return {
        id: schedule._id,
        ...schedule,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update schedule');
    }
  }
);

// Delete schedule
export const deleteResultSchedule = createAsyncThunk(
  'resultSchedule/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await api.delete(`/result-schedules/${id}`);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete schedule');
    }
  }
);

// Cancel schedule
export const cancelResultSchedule = createAsyncThunk(
  'resultSchedule/cancel',
  async ({ id, reason }: { id: string; reason?: string }, { rejectWithValue }) => {
    try {
      const response: any = await api.post(`/result-schedules/${id}/cancel`, { reason });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to cancel schedule');
    }
  }
);

// Publish now (override schedule)
export const publishResultsNow = createAsyncThunk(
  'resultSchedule/publishNow',
  async (id: string, { rejectWithValue }) => {
    try {
      const response: any = await api.post(`/result-schedules/${id}/publish-now`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to publish results');
    }
  }
);

const resultScheduleSlice = createSlice({
  name: 'resultSchedule',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setSelectedSchedule: (state, action: PayloadAction<ResultSchedule | null>) => {
      state.selectedSchedule = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all schedules
      .addCase(fetchResultSchedules.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchResultSchedules.fulfilled, (state, action) => {
        state.isLoading = false;
        state.schedules = action.payload.schedules;
        state.pagination = action.payload.meta;
      })
      .addCase(fetchResultSchedules.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Fetch upcoming schedules
      .addCase(fetchUpcomingSchedules.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchUpcomingSchedules.fulfilled, (state, action) => {
        state.isLoading = false;
        state.upcomingSchedules = action.payload;
      })
      .addCase(fetchUpcomingSchedules.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Create schedule
      .addCase(createResultSchedule.fulfilled, (state, action) => {
        state.schedules.unshift(action.payload);
      })
      
      // Update schedule
      .addCase(updateResultSchedule.fulfilled, (state, action) => {
        const index = state.schedules.findIndex((s) => s.id === action.payload.id);
        if (index !== -1) {
          state.schedules[index] = action.payload;
        }
      })
      
      // Delete schedule
      .addCase(deleteResultSchedule.fulfilled, (state, action) => {
        state.schedules = state.schedules.filter((s) => s.id !== action.payload);
      })
      
      // Cancel schedule
      .addCase(cancelResultSchedule.fulfilled, (state, action) => {
        const index = state.schedules.findIndex((s) => s.id === action.payload.id);
        if (index !== -1) {
          state.schedules[index] = action.payload;
        }
      })
      
      // Publish now
      .addCase(publishResultsNow.fulfilled, (state, action) => {
        const index = state.schedules.findIndex((s) => s.id === action.payload.schedule.id);
        if (index !== -1) {
          state.schedules[index] = action.payload.schedule;
        }
      });
  },
});

export const { setLoading, setSelectedSchedule, setError } = resultScheduleSlice.actions;
export default resultScheduleSlice.reducer;
