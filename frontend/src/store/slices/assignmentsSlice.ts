import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Assignment } from '@/types';
import api from '@/utils/api';

interface AssignmentsState {
  assignments: Assignment[];
  selectedAssignment: Assignment | null;
  isLoading: boolean;
  error: string | null;
  filters: {
    class: string;
    section: string;
    subject: string;
    status: string;
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

const initialState: AssignmentsState = {
  assignments: [],
  selectedAssignment: null,
  isLoading: false,
  error: null,
  filters: { class: '', section: '', subject: '', status: '' },
  pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
};

export const fetchAssignments = createAsyncThunk(
  'assignments/fetchAll',
  async (params: { page?: number; limit?: number; class?: string; section?: string; subject?: string; status?: string } = {}, { rejectWithValue }) => {
    try {
      const response: any = await api.get('/assignments', { params });
      const { data, meta } = response.data;
      
      const mappedAssignments = data.map((assignment: any) => ({
        id: assignment._id,
        title: assignment.title,
        description: assignment.description,
        subject: assignment.subject,
        class: assignment.class,
        section: assignment.section,
        teacherId: assignment.teacherId,
        teacherName: assignment.teacherName,
        assignedDate: assignment.assignedDate,
        dueDate: assignment.dueDate,
        status: assignment.status,
        attachments: assignment.attachments,
        maxMarks: assignment.maxMarks,
      }));

      return { assignments: mappedAssignments, meta };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch assignments');
    }
  }
);

export const createAssignment = createAsyncThunk(
  'assignments/create',
  async (data: Partial<Assignment>, { rejectWithValue }) => {
    try {
      const response: any = await api.post('/assignments', data);
      const assignment = response.data;
      return {
        id: assignment._id,
        title: assignment.title,
        description: assignment.description,
        subject: assignment.subject,
        class: assignment.class,
        section: assignment.section,
        teacherId: assignment.teacherId,
        teacherName: assignment.teacherName,
        assignedDate: assignment.assignedDate,
        dueDate: assignment.dueDate,
        status: assignment.status,
        attachments: assignment.attachments,
        maxMarks: assignment.maxMarks,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create assignment');
    }
  }
);

export const updateAssignmentAsync = createAsyncThunk(
  'assignments/update',
  async ({ id, data }: { id: string; data: Partial<Assignment> }, { rejectWithValue }) => {
    try {
      const response: any = await api.put(`/assignments/${id}`, data);
      const assignment = response.data;
      return {
        id: assignment._id,
        title: assignment.title,
        description: assignment.description,
        subject: assignment.subject,
        class: assignment.class,
        section: assignment.section,
        teacherId: assignment.teacherId,
        teacherName: assignment.teacherName,
        assignedDate: assignment.assignedDate,
        dueDate: assignment.dueDate,
        status: assignment.status,
        attachments: assignment.attachments,
        maxMarks: assignment.maxMarks,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update assignment');
    }
  }
);

export const deleteAssignmentAsync = createAsyncThunk(
  'assignments/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await api.delete(`/assignments/${id}`);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete assignment');
    }
  }
);

const assignmentsSlice = createSlice({
  name: 'assignments',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setAssignments: (state, action: PayloadAction<Assignment[]>) => {
      state.assignments = action.payload;
    },
    addAssignment: (state, action: PayloadAction<Assignment>) => {
      state.assignments.push(action.payload);
    },
    updateAssignment: (state, action: PayloadAction<Assignment>) => {
      const index = state.assignments.findIndex((a) => a.id === action.payload.id);
      if (index !== -1) {
        state.assignments[index] = action.payload;
      }
    },
    deleteAssignment: (state, action: PayloadAction<string>) => {
      state.assignments = state.assignments.filter((a) => a.id !== action.payload);
    },
    setSelectedAssignment: (state, action: PayloadAction<Assignment | null>) => {
      state.selectedAssignment = action.payload;
    },
    setFilters: (state, action: PayloadAction<Partial<AssignmentsState['filters']>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = { class: '', section: '', subject: '', status: '' };
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAssignments.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAssignments.fulfilled, (state, action) => {
        state.isLoading = false;
        state.assignments = action.payload.assignments;
        state.pagination = action.payload.meta;
      })
      .addCase(fetchAssignments.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(createAssignment.fulfilled, (state, action) => {
        state.assignments.push(action.payload);
      })
      .addCase(updateAssignmentAsync.fulfilled, (state, action) => {
        const index = state.assignments.findIndex((a) => a.id === action.payload.id);
        if (index !== -1) {
          state.assignments[index] = action.payload;
        }
      })
      .addCase(deleteAssignmentAsync.fulfilled, (state, action) => {
        state.assignments = state.assignments.filter((a) => a.id !== action.payload);
      });
  },
});

export const {
  setLoading,
  setAssignments,
  addAssignment,
  updateAssignment,
  deleteAssignment,
  setSelectedAssignment,
  setFilters,
  clearFilters,
  setError,
} = assignmentsSlice.actions;

export default assignmentsSlice.reducer;
