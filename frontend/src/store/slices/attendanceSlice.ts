import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { AttendanceRecord } from '@/types';
import api from '@/utils/api';

interface AttendanceState {
  records: AttendanceRecord[];
  isLoading: boolean;
  error: string | null;
}

const initialState: AttendanceState = {
  records: [],
  isLoading: false,
  error: null,
};

/**
 * Fetch attendance records
 */
export const fetchAttendance = createAsyncThunk(
  'attendance/fetchAll',
  async (params: {
    page?: number;
    limit?: number;
    studentId?: string;
    class?: string;
    section?: string;
    date?: string;
    stream?: string;
  } = {}, { rejectWithValue }) => {
    try {
      const response: any = await api.get('/attendance', { params });

      // Response structure: { success: true, message: "...", data: { data: [...], meta: {...} } }
      const result = response.data || response;
      const paginatedData = result.data || result;
      const records = paginatedData.data || paginatedData;

      // Ensure we have an array
      const recordsArray = Array.isArray(records) ? records : [];

      // Map to frontend format
      const mappedRecords: AttendanceRecord[] = recordsArray.map((record: any) => ({
        id: record._id,
        studentId: record.studentId,
        studentName: record.studentName,
        class: record.class,
        stream: record.stream,
        section: record.section,
        date: record.date,
        status: record.status,
        remarks: record.remarks,
        markedBy: record.markedBy,
        markedAt: record.markedAt,
      }));

      return mappedRecords;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch attendance');
    }
  }
);

/**
 * Mark or update attendance
 */
export const markAttendance = createAsyncThunk(
  'attendance/mark',
  async (data: {
    studentId: string;
    studentName: string;
    class: string;
    stream?: string;
    section?: string;
    date: string;
    status: 'present' | 'absent' | 'late' | 'leave';
    remarks?: string;
  }, { rejectWithValue }) => {
    try {
      const response: any = await api.post('/attendance', data);

      // Response structure: { success: true, message: "...", data: {...} }
      const result = response.data || response;
      const record = result.data || result;

      const mappedRecord: AttendanceRecord = {
        id: record._id,
        studentId: record.studentId,
        studentName: record.studentName,
        class: record.class,
        stream: record.stream,
        section: record.section,
        date: record.date,
        status: record.status,
        remarks: record.remarks,
        markedBy: record.markedBy,
        markedAt: record.markedAt,
      };

      return mappedRecord;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to mark attendance');
    }
  }
);

/**
 * Update attendance
 */
export const updateAttendance = createAsyncThunk(
  'attendance/update',
  async ({ id, data }: {
    id: string;
    data: { status?: string; remarks?: string };
  }, { rejectWithValue }) => {
    try {
      const response: any = await api.put(`/attendance/${id}`, data);
      const result = response.data || response;
      const record = result.data || result;

      const mappedRecord: AttendanceRecord = {
        id: record._id,
        studentId: record.studentId,
        studentName: record.studentName,
        class: record.class,
        stream: record.stream,
        section: record.section,
        date: record.date,
        status: record.status,
        remarks: record.remarks,
        markedBy: record.markedBy,
        markedAt: record.markedAt,
      };

      return mappedRecord;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update attendance');
    }
  }
);

/**
 * Delete attendance
 */
export const deleteAttendance = createAsyncThunk(
  'attendance/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await api.delete(`/attendance/${id}`);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete attendance');
    }
  }
);

const attendanceSlice = createSlice({
  name: 'attendance',
  initialState,
  reducers: {
    clearAttendance: (state) => {
      state.records = [];
      state.error = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch attendance
      .addCase(fetchAttendance.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAttendance.fulfilled, (state, action) => {
        state.isLoading = false;
        state.records = action.payload;
      })
      .addCase(fetchAttendance.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })

      // Mark attendance
      .addCase(markAttendance.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(markAttendance.fulfilled, (state, action) => {
        state.isLoading = false;

        // Check if record already exists (update case)
        const existingIndex = state.records.findIndex(r => r.id === action.payload.id);

        if (existingIndex !== -1) {
          // Update existing
          state.records[existingIndex] = action.payload;
        } else {
          // Add new
          state.records.push(action.payload);
        }
      })
      .addCase(markAttendance.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })

      // Update attendance
      .addCase(updateAttendance.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateAttendance.fulfilled, (state, action) => {
        state.isLoading = false;

        const index = state.records.findIndex(r => r.id === action.payload.id);
        if (index !== -1) {
          state.records[index] = action.payload;
        }
      })
      .addCase(updateAttendance.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })

      // Delete attendance
      .addCase(deleteAttendance.fulfilled, (state, action) => {
        state.records = state.records.filter(r => r.id !== action.payload);
      });
  },
});

export const { clearAttendance, clearError } = attendanceSlice.actions;
export default attendanceSlice.reducer;
