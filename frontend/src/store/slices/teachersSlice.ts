import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Teacher } from '@/types';
import api from '@/utils/api';

interface TeachersState {
  teachers: Teacher[];
  selectedTeacher: Teacher | null;
  isLoading: boolean;
  error: string | null;
  filters: {
    department: string;
    search: string;
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

const initialState: TeachersState = {
  teachers: [],
  selectedTeacher: null,
  isLoading: false,
  error: null,
  filters: {
    department: '',
    search: '',
  },
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  },
};

export const fetchTeachers = createAsyncThunk(
  'teachers/fetchAll',
  async (params: { page?: number; limit?: number; department?: string; search?: string } = {}, { rejectWithValue }) => {
    try {
      const response: any = await api.get('/teachers', { params });
      const { data, meta } = response.data;
      
      const mappedTeachers = data.map((teacher: any) => ({
        id: teacher._id,
        employeeId: teacher.employeeId,
        name: teacher.name,
        email: teacher.email,
        phone: teacher.phone,
        address: teacher.address,
        department: teacher.department,
        designation: teacher.designation,
        qualification: teacher.qualification,
        experience: teacher.experience,
        dateOfJoining: teacher.dateOfJoining,
        subjects: teacher.subjects,
        classes: teacher.classes,
        status: teacher.status,
        avatar: teacher.avatar,
      }));

      return { teachers: mappedTeachers, meta };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch teachers');
    }
  }
);

export const fetchTeacherById = createAsyncThunk(
  'teachers/fetchById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response: any = await api.get(`/teachers/${id}`);
      const teacher = response.data;
      
      return {
        id: teacher._id,
        employeeId: teacher.employeeId,
        name: teacher.name,
        email: teacher.email,
        phone: teacher.phone,
        address: teacher.address,
        department: teacher.department,
        designation: teacher.designation,
        qualification: teacher.qualification,
        experience: teacher.experience,
        dateOfJoining: teacher.dateOfJoining,
        subjects: teacher.subjects,
        classes: teacher.classes,
        status: teacher.status,
        avatar: teacher.avatar,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch teacher');
    }
  }
);

export const createTeacher = createAsyncThunk(
  'teachers/create',
  async (data: Partial<Teacher>, { rejectWithValue }) => {
    try {
      const response: any = await api.post('/teachers', data);
      const teacher = response.data;
      
      return {
        id: teacher._id,
        employeeId: teacher.employeeId,
        name: teacher.name,
        email: teacher.email,
        phone: teacher.phone,
        address: teacher.address,
        department: teacher.department,
        designation: teacher.designation,
        qualification: teacher.qualification,
        experience: teacher.experience,
        dateOfJoining: teacher.dateOfJoining,
        subjects: teacher.subjects,
        classes: teacher.classes,
        status: teacher.status,
        avatar: teacher.avatar,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create teacher');
    }
  }
);

export const updateTeacherAsync = createAsyncThunk(
  'teachers/update',
  async ({ id, data }: { id: string; data: Partial<Teacher> }, { rejectWithValue }) => {
    try {
      const response: any = await api.put(`/teachers/${id}`, data);
      const teacher = response.data;
      
      return {
        id: teacher._id,
        employeeId: teacher.employeeId,
        name: teacher.name,
        email: teacher.email,
        phone: teacher.phone,
        address: teacher.address,
        department: teacher.department,
        designation: teacher.designation,
        qualification: teacher.qualification,
        experience: teacher.experience,
        dateOfJoining: teacher.dateOfJoining,
        subjects: teacher.subjects,
        classes: teacher.classes,
        status: teacher.status,
        avatar: teacher.avatar,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update teacher');
    }
  }
);

export const deleteTeacherAsync = createAsyncThunk(
  'teachers/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await api.delete(`/teachers/${id}`);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete teacher');
    }
  }
);

const teachersSlice = createSlice({
  name: 'teachers',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setTeachers: (state, action: PayloadAction<Teacher[]>) => {
      state.teachers = action.payload;
    },
    addTeacher: (state, action: PayloadAction<Teacher>) => {
      state.teachers.push(action.payload);
    },
    updateTeacher: (state, action: PayloadAction<Teacher>) => {
      const index = state.teachers.findIndex((t) => t.id === action.payload.id);
      if (index !== -1) {
        state.teachers[index] = action.payload;
      }
    },
    deleteTeacher: (state, action: PayloadAction<string>) => {
      state.teachers = state.teachers.filter((t) => t.id !== action.payload);
    },
    setSelectedTeacher: (state, action: PayloadAction<Teacher | null>) => {
      state.selectedTeacher = action.payload;
    },
    setFilters: (state, action: PayloadAction<Partial<TeachersState['filters']>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = { department: '', search: '' };
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTeachers.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTeachers.fulfilled, (state, action) => {
        state.isLoading = false;
        state.teachers = action.payload.teachers;
        state.pagination = action.payload.meta;
      })
      .addCase(fetchTeachers.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchTeacherById.fulfilled, (state, action) => {
        state.selectedTeacher = action.payload;
      })
      .addCase(createTeacher.fulfilled, (state, action) => {
        state.teachers.push(action.payload);
      })
      .addCase(updateTeacherAsync.fulfilled, (state, action) => {
        const index = state.teachers.findIndex((t) => t.id === action.payload.id);
        if (index !== -1) {
          state.teachers[index] = action.payload;
        }
        if (state.selectedTeacher?.id === action.payload.id) {
          state.selectedTeacher = action.payload;
        }
      })
      .addCase(deleteTeacherAsync.fulfilled, (state, action) => {
        state.teachers = state.teachers.filter((t) => t.id !== action.payload);
        if (state.selectedTeacher?.id === action.payload) {
          state.selectedTeacher = null;
        }
      });
  },
});

export const {
  setLoading,
  setTeachers,
  addTeacher,
  updateTeacher,
  deleteTeacher,
  setSelectedTeacher,
  setFilters,
  clearFilters,
  setError,
} = teachersSlice.actions;

export default teachersSlice.reducer;
