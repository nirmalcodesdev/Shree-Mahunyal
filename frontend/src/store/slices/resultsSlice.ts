import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Result } from '@/types';
import api from '@/utils/api';

interface ResultsState {
  results: Result[];
  selectedResult: Result | null;
  statistics: any | null;
  isLoading: boolean;
  isLoadingStats: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

const initialState: ResultsState = {
  results: [],
  selectedResult: null,
  statistics: null,
  isLoading: false,
  isLoadingStats: false,
  error: null,
  pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
};

export const fetchResults = createAsyncThunk(
  'results/fetchAll',
  async (params: { page?: number; limit?: number; studentId?: string; examType?: string; academicYear?: string } = {}, { rejectWithValue }) => {
    try {
      const response: any = await api.get('/results', { params });
      const { data, meta } = response.data;

      const mappedResults = data.map((result: any) => ({
        id: result._id,
        studentId: result.studentId,
        studentName: result.studentName,
        class: result.class,
        stream: result.stream,
        section: result.section,
        rollNumber: result.rollNumber,
        examType: result.examType,
        academicYear: result.academicYear,
        subjects: result.subjects,
        totalMarks: result.totalMarks,
        obtainedMarks: result.obtainedMarks,
        percentage: result.percentage,
        gpa: result.gpa,
        cgpa: result.cgpa,
        overallGrade: result.overallGrade,
        overallGradePoint: result.overallGradePoint,
        passed: result.passed,
        failedSubjects: result.failedSubjects,
        rank: result.rank,
        totalStudents: result.totalStudents,
        remarks: result.remarks,
        teacherComments: result.teacherComments,
        principalComments: result.principalComments,
        totalWorkingDays: result.totalWorkingDays,
        daysPresent: result.daysPresent,
        attendancePercentage: result.attendancePercentage,
        isPublished: result.isPublished,
        publishedAt: result.publishedAt,
        publishedBy: result.publishedBy,
        gradingSystem: result.gradingSystem,
        createdAt: result.createdAt,
        updatedAt: result.updatedAt,
      }));

      return { results: mappedResults, meta };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch results');
    }
  }
);

export const createResult = createAsyncThunk(
  'results/create',
  async (data: Partial<Result>, { rejectWithValue }) => {
    try {
      const response: any = await api.post('/results', data);
      const result = response.data;
      return {
        id: result._id,
        studentId: result.studentId,
        studentName: result.studentName,
        class: result.class,
        section: result.section,
        examType: result.examType,
        academicYear: result.academicYear,
        subjects: result.subjects,
        totalMarks: result.totalMarks,
        obtainedMarks: result.obtainedMarks,
        percentage: result.percentage,
        gpa: result.gpa,
        rank: result.rank,
        remarks: result.remarks,
        isPublished: result.isPublished,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create result');
    }
  }
);

export const updateResultAsync = createAsyncThunk(
  'results/update',
  async ({ id, data }: { id: string; data: Partial<Result> }, { rejectWithValue }) => {
    try {
      const response: any = await api.put(`/results/${id}`, data);
      const result = response.data;
      return {
        id: result._id,
        studentId: result.studentId,
        studentName: result.studentName,
        class: result.class,
        stream: result.stream,
        section: result.section,
        rollNumber: result.rollNumber,
        examType: result.examType,
        academicYear: result.academicYear,
        subjects: result.subjects,
        totalMarks: result.totalMarks,
        obtainedMarks: result.obtainedMarks,
        percentage: result.percentage,
        gpa: result.gpa,
        cgpa: result.cgpa,
        overallGrade: result.overallGrade,
        overallGradePoint: result.overallGradePoint,
        passed: result.passed,
        failedSubjects: result.failedSubjects,
        rank: result.rank,
        totalStudents: result.totalStudents,
        remarks: result.remarks,
        teacherComments: result.teacherComments,
        principalComments: result.principalComments,
        totalWorkingDays: result.totalWorkingDays,
        daysPresent: result.daysPresent,
        attendancePercentage: result.attendancePercentage,
        isPublished: result.isPublished,
        publishedAt: result.publishedAt,
        publishedBy: result.publishedBy,
        gradingSystem: result.gradingSystem,
        createdAt: result.createdAt,
        updatedAt: result.updatedAt,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update result');
    }
  }
);

export const deleteResultAsync = createAsyncThunk(
  'results/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await api.delete(`/results/${id}`);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete result');
    }
  }
);

export const publishResult = createAsyncThunk(
  'results/publish',
  async (id: string, { rejectWithValue }) => {
    try {
      const response: any = await api.post(`/results/${id}/publish`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to publish result');
    }
  }
);

// Bulk publish results
export const bulkPublishResults = createAsyncThunk(
  'results/bulkPublish',
  async (params: { class: string; stream?: string; section?: string; examType: string; academicYear: string }, { rejectWithValue }) => {
    try {
      const response: any = await api.post('/results/bulk-publish', params);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to bulk publish results');
    }
  }
);

// Fetch class statistics
export const fetchResultStatistics = createAsyncThunk(
  'results/fetchStatistics',
  async (params: { class: string; stream?: string; section?: string; examType: string; academicYear: string }, { rejectWithValue }) => {
    try {
      const response: any = await api.get('/results/statistics', { params });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch statistics');
    }
  }
);

const resultsSlice = createSlice({
  name: 'results',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setResults: (state, action: PayloadAction<Result[]>) => {
      state.results = action.payload;
    },
    addResult: (state, action: PayloadAction<Result>) => {
      state.results.push(action.payload);
    },
    updateResult: (state, action: PayloadAction<Result>) => {
      const index = state.results.findIndex((r) => r.id === action.payload.id);
      if (index !== -1) {
        state.results[index] = action.payload;
      }
    },
    deleteResult: (state, action: PayloadAction<string>) => {
      state.results = state.results.filter((r) => r.id !== action.payload);
    },
    setSelectedResult: (state, action: PayloadAction<Result | null>) => {
      state.selectedResult = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchResults.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchResults.fulfilled, (state, action) => {
        state.isLoading = false;
        state.results = action.payload.results;
        state.pagination = action.payload.meta;
      })
      .addCase(fetchResults.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(createResult.fulfilled, (state, action) => {
        state.results.push(action.payload);
      })
      .addCase(updateResultAsync.fulfilled, (state, action) => {
        const index = state.results.findIndex((r) => r.id === action.payload.id);
        if (index !== -1) {
          state.results[index] = action.payload;
        }
      })
      .addCase(deleteResultAsync.fulfilled, (state, action) => {
        state.results = state.results.filter((r) => r.id !== action.payload);
      })
      .addCase(publishResult.fulfilled, (state, action) => {
        const index = state.results.findIndex((r) => r.id === action.payload.id);
        if (index !== -1) {
          state.results[index].isPublished = true;
        }
      })

      // Bulk publish
      .addCase(bulkPublishResults.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(bulkPublishResults.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(bulkPublishResults.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })

      // Fetch statistics
      .addCase(fetchResultStatistics.pending, (state) => {
        state.isLoadingStats = true;
        state.error = null;
      })
      .addCase(fetchResultStatistics.fulfilled, (state, action) => {
        state.isLoadingStats = false;
        state.statistics = action.payload;
      })
      .addCase(fetchResultStatistics.rejected, (state, action) => {
        state.isLoadingStats = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  setLoading,
  setResults,
  addResult,
  updateResult,
  deleteResult,
  setSelectedResult,
  setError,
} = resultsSlice.actions;

export default resultsSlice.reducer;
