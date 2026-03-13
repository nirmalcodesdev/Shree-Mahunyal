import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Student } from '@/types';
import api from '@/utils/api';

interface StudentsState {
  students: Student[];
  selectedStudent: Student | null;
  isLoading: boolean;
  error: string | null;
  filters: {
    class: string;
    stream: string;
    section: string;
    search: string;
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

const initialState: StudentsState = {
  students: [],
  selectedStudent: null,
  isLoading: false,
  error: null,
  filters: {
    class: '',
    stream: '',
    section: '',
    search: '',
  },
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  },
};

// Async thunks
export const fetchStudents = createAsyncThunk(
  'students/fetchAll',
  async (params: { page?: number; limit?: number; class?: string; section?: string; search?: string } = {}, { rejectWithValue }) => {
    try {
      const response: any = await api.get('/students', { params });
      const { data, meta } = response.data;

      // Map backend data to frontend format
      const mappedStudents = data.map((student: any) => ({
        id: student._id,
        studentId: student.studentId,
        name: student.name,
        email: student.email,
        class: student.class,
        stream: student.stream,
        section: student.section,
        rollNumber: student.rollNumber,
        phone: student.phone,
        address: student.address,
        guardianName: student.guardianName,
        guardianPhone: student.guardianPhone,
        dateOfBirth: student.dateOfBirth,
        enrollmentDate: student.enrollmentDate,
        status: student.status,
        avatar: student.avatar,
      }));

      return { students: mappedStudents, meta };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch students');
    }
  }
);

export const fetchStudentById = createAsyncThunk(
  'students/fetchById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response: any = await api.get(`/students/${id}`);
      const student = response.data;

      return {
        id: student._id,
        studentId: student.studentId,
        name: student.name,
        email: student.email,
        class: student.class,
        stream: student.stream,
        section: student.section,
        rollNumber: student.rollNumber,
        phone: student.phone,
        address: student.address,
        guardianName: student.guardianName,
        guardianPhone: student.guardianPhone,
        dateOfBirth: student.dateOfBirth,
        enrollmentDate: student.enrollmentDate,
        status: student.status,
        avatar: student.avatar,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch student');
    }
  }
);

export const createStudent = createAsyncThunk(
  'students/create',
  async (data: Partial<Student>, { rejectWithValue }) => {
    try {
      const response: any = await api.post('/students', data);
      const student = response.data;

      return {
        id: student._id,
        studentId: student.studentId,
        name: student.name,
        email: student.email,
        class: student.class,
        stream: student.stream,
        section: student.section,
        rollNumber: student.rollNumber,
        phone: student.phone,
        address: student.address,
        guardianName: student.guardianName,
        guardianPhone: student.guardianPhone,
        dateOfBirth: student.dateOfBirth,
        enrollmentDate: student.enrollmentDate,
        status: student.status,
        avatar: student.avatar,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create student');
    }
  }
);

export const updateStudentAsync = createAsyncThunk(
  'students/update',
  async ({ id, data }: { id: string; data: Partial<Student> }, { rejectWithValue }) => {
    try {
      const response: any = await api.put(`/students/${id}`, data);
      const student = response.data;

      return {
        id: student._id,
        studentId: student.studentId,
        name: student.name,
        email: student.email,
        class: student.class,
        stream: student.stream,
        section: student.section,
        rollNumber: student.rollNumber,
        phone: student.phone,
        address: student.address,
        guardianName: student.guardianName,
        guardianPhone: student.guardianPhone,
        dateOfBirth: student.dateOfBirth,
        enrollmentDate: student.enrollmentDate,
        status: student.status,
        avatar: student.avatar,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update student');
    }
  }
);

export const deleteStudentAsync = createAsyncThunk(
  'students/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await api.delete(`/students/${id}`);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete student');
    }
  }
);

const studentsSlice = createSlice({
  name: 'students',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setStudents: (state, action: PayloadAction<Student[]>) => {
      state.students = action.payload;
    },
    addStudent: (state, action: PayloadAction<Student>) => {
      state.students.push(action.payload);
    },
    updateStudent: (state, action: PayloadAction<Student>) => {
      const index = state.students.findIndex((s) => s.id === action.payload.id);
      if (index !== -1) {
        state.students[index] = action.payload;
      }
    },
    deleteStudent: (state, action: PayloadAction<string>) => {
      state.students = state.students.filter((s) => s.id !== action.payload);
    },
    setSelectedStudent: (state, action: PayloadAction<Student | null>) => {
      state.selectedStudent = action.payload;
    },
    setFilters: (state, action: PayloadAction<Partial<StudentsState['filters']>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = { class: '', stream: '', section: '', search: '' };
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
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
        state.students = action.payload.students;
        state.pagination = action.payload.meta;
      })
      .addCase(fetchStudents.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Fetch student by ID
      .addCase(fetchStudentById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchStudentById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.selectedStudent = action.payload;
      })
      .addCase(fetchStudentById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Create student
      .addCase(createStudent.fulfilled, (state, action) => {
        state.students.push(action.payload);
      })
      // Update student
      .addCase(updateStudentAsync.fulfilled, (state, action) => {
        const index = state.students.findIndex((s) => s.id === action.payload.id);
        if (index !== -1) {
          state.students[index] = action.payload;
        }
        if (state.selectedStudent?.id === action.payload.id) {
          state.selectedStudent = action.payload;
        }
      })
      // Delete student
      .addCase(deleteStudentAsync.fulfilled, (state, action) => {
        state.students = state.students.filter((s) => s.id !== action.payload);
        if (state.selectedStudent?.id === action.payload) {
          state.selectedStudent = null;
        }
      });
  },
});

export const {
  setLoading,
  setStudents,
  addStudent,
  updateStudent,
  deleteStudent,
  setSelectedStudent,
  setFilters,
  clearFilters,
  setError,
} = studentsSlice.actions;

export default studentsSlice.reducer;
