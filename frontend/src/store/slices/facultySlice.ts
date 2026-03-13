import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Faculty } from '@/types';

interface FacultyState {
  faculty: Faculty[];
  selectedFaculty: Faculty | null;
  isLoading: boolean;
  error: string | null;
  filters: {
    department: string;
    search: string;
  };
}

const initialState: FacultyState = {
  faculty: [],
  selectedFaculty: null,
  isLoading: false,
  error: null,
  filters: {
    department: '',
    search: '',
  },
};

const facultySlice = createSlice({
  name: 'faculty',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setFaculty: (state, action: PayloadAction<Faculty[]>) => {
      state.faculty = action.payload;
    },
    addFaculty: (state, action: PayloadAction<Faculty>) => {
      state.faculty.push(action.payload);
    },
    updateFaculty: (state, action: PayloadAction<Faculty>) => {
      const index = state.faculty.findIndex((f) => f.id === action.payload.id);
      if (index !== -1) {
        state.faculty[index] = action.payload;
      }
    },
    deleteFaculty: (state, action: PayloadAction<string>) => {
      state.faculty = state.faculty.filter((f) => f.id !== action.payload);
    },
    setSelectedFaculty: (state, action: PayloadAction<Faculty | null>) => {
      state.selectedFaculty = action.payload;
    },
    setFilters: (state, action: PayloadAction<Partial<FacultyState['filters']>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = { department: '', search: '' };
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
});

export const {
  setLoading,
  setFaculty,
  addFaculty,
  updateFaculty,
  deleteFaculty,
  setSelectedFaculty,
  setFilters,
  clearFilters,
  setError,
} = facultySlice.actions;

export default facultySlice.reducer;
