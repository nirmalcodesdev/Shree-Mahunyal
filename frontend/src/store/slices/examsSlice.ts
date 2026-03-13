import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { ExamSchedule } from '@/types';
import api from '@/utils/api';

interface ExamsState {
  schedules: ExamSchedule[];
  selectedSchedule: ExamSchedule | null;
  isLoading: boolean;
  error: string | null;
  filters: {
    class: string;
    examType: string;
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

const initialState: ExamsState = {
  schedules: [],
  selectedSchedule: null,
  isLoading: false,
  error: null,
  filters: { class: '', examType: '' },
  pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
};

export const fetchExamSchedules = createAsyncThunk(
  'exams/fetchAll',
  async (params: { page?: number; limit?: number; class?: string; examType?: string; stream?: string; academicYear?: string } = {}, { rejectWithValue }) => {
    try {
      const response: any = await api.get('/exams', { params });
      const { data, meta } = response.data;
      const mappedSchedules = data.map((exam: any) => ({
        id: exam._id,
        examName: exam.examName,
        title: exam.examName, // Map examName to title for frontend
        examType: exam.examType,
        stream: exam.stream,
        classRange: exam.classRange,
        classFrom: exam.classRange?.from || exam.class, // Extract from classRange
        classTo: exam.classRange?.to || exam.class, // Extract to classRange
        class: exam.class,
        subject: exam.subject,
        date: exam.date,
        startTime: exam.startTime,
        endTime: exam.endTime,
        room: exam.room,
        fullMarks: exam.fullMarks,
        passMarks: exam.passMarks,
        academicYear: exam.academicYear,
        description: exam.description,
        invigilator: exam.invigilator,
        scheduleImage: exam.scheduleImage, // Add scheduleImage field
      }));
      return { schedules: mappedSchedules, meta };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch exam schedules');
    }
  }
);

export const createExamSchedule = createAsyncThunk(
  'exams/create',
  async (data: Partial<ExamSchedule>, { rejectWithValue }) => {
    try {
      const response: any = await api.post('/exams', data);
      const exam = response.data;
      return {
        id: exam._id,
        examName: exam.examName,
        title: exam.examName, // Map examName to title
        examType: exam.examType,
        stream: exam.stream,
        classRange: exam.classRange,
        classFrom: exam.classRange?.from || exam.class,
        classTo: exam.classRange?.to || exam.class,
        class: exam.class,
        subject: exam.subject,
        date: exam.date,
        startTime: exam.startTime,
        endTime: exam.endTime,
        room: exam.room,
        fullMarks: exam.fullMarks,
        passMarks: exam.passMarks,
        academicYear: exam.academicYear,
        description: exam.description,
        invigilator: exam.invigilator,
        scheduleImage: exam.scheduleImage,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create exam schedule');
    }
  }
);


export const updateExamScheduleAsync = createAsyncThunk(
  'exams/update',
  async ({ id, data }: { id: string; data: Partial<ExamSchedule> }, { rejectWithValue }) => {
    try {
      const response: any = await api.put(`/exams/${id}`, data);
      const exam = response.data;
      return { id: exam._id, examName: exam.examName, examType: exam.examType, class: exam.class, subject: exam.subject, date: exam.date, startTime: exam.startTime, endTime: exam.endTime, room: exam.room, fullMarks: exam.fullMarks, passMarks: exam.passMarks, academicYear: exam.academicYear };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update exam schedule');
    }
  }
);

export const deleteExamScheduleAsync = createAsyncThunk(
  'exams/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await api.delete(`/exams/${id}`);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete exam schedule');
    }
  }
);

const examsSlice = createSlice({
  name: 'exams',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => { state.isLoading = action.payload; },
    setSchedules: (state, action: PayloadAction<ExamSchedule[]>) => { state.schedules = action.payload; },
    addSchedule: (state, action: PayloadAction<ExamSchedule>) => { state.schedules.push(action.payload); },
    updateSchedule: (state, action: PayloadAction<ExamSchedule>) => { const index = state.schedules.findIndex((s) => s.id === action.payload.id); if (index !== -1) { state.schedules[index] = action.payload; } },
    deleteSchedule: (state, action: PayloadAction<string>) => { state.schedules = state.schedules.filter((s) => s.id !== action.payload); },
    setSelectedSchedule: (state, action: PayloadAction<ExamSchedule | null>) => { state.selectedSchedule = action.payload; },
    setFilters: (state, action: PayloadAction<Partial<ExamsState['filters']>>) => { state.filters = { ...state.filters, ...action.payload }; },
    clearFilters: (state) => { state.filters = { class: '', examType: '' }; },
    setError: (state, action: PayloadAction<string | null>) => { state.error = action.payload; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchExamSchedules.pending, (state) => { state.isLoading = true; state.error = null; })
      .addCase(fetchExamSchedules.fulfilled, (state, action) => { state.isLoading = false; state.schedules = action.payload.schedules; state.pagination = action.payload.meta; })
      .addCase(fetchExamSchedules.rejected, (state, action) => { state.isLoading = false; state.error = action.payload as string; })
      .addCase(createExamSchedule.fulfilled, (state, action) => { state.schedules.push(action.payload); })
      .addCase(updateExamScheduleAsync.fulfilled, (state, action) => { const index = state.schedules.findIndex((s) => s.id === action.payload.id); if (index !== -1) { state.schedules[index] = action.payload; } })
      .addCase(deleteExamScheduleAsync.fulfilled, (state, action) => { state.schedules = state.schedules.filter((s) => s.id !== action.payload); });
  },
});

export const { setLoading, setSchedules, addSchedule, updateSchedule, deleteSchedule, setSelectedSchedule, setFilters, clearFilters, setError } = examsSlice.actions;
export default examsSlice.reducer;
