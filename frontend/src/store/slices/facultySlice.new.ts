import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Teacher } from '@/types';
import api from '@/utils/api';

interface FacultyState {
  faculty: Teacher[];
  selectedFaculty: Teacher | null;
  isLoading: boolean;
  error: string | null;
  filters: { department: string; };
}

const initialState: FacultyState = {
  faculty: [],
  selectedFaculty: null,
  isLoading: false,
  error: null,
  filters: { department: '' },
};

export const fetchFaculty = createAsyncThunk('faculty/fetchAll', async (params: { department?: string } = {}, { rejectWithValue }) => {
  try {
    const response: any = await api.get('/teachers', { params });
    const { data } = response.data;
    const mappedFaculty = data.map((t: any) => ({ id: t._id, employeeId: t.employeeId, name: t.name, email: t.email, phone: t.phone, address: t.address, department: t.department, designation: t.designation, qualification: t.qualification, experience: t.experience, dateOfJoining: t.dateOfJoining, subjects: t.subjects, classes: t.classes, status: t.status, avatar: t.avatar }));
    return mappedFaculty;
  } catch (error: any) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch faculty');
  }
});

const facultySlice = createSlice({
  name: 'faculty',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => { state.isLoading = action.payload; },
    setFaculty: (state, action: PayloadAction<Teacher[]>) => { state.faculty = action.payload; },
    setSelectedFaculty: (state, action: PayloadAction<Teacher | null>) => { state.selectedFaculty = action.payload; },
    setFilters: (state, action: PayloadAction<Partial<FacultyState['filters']>>) => { state.filters = { ...state.filters, ...action.payload }; },
    clearFilters: (state) => { state.filters = { department: '' }; },
    setError: (state, action: PayloadAction<string | null>) => { state.error = action.payload; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFaculty.pending, (state) => { state.isLoading = true; state.error = null; })
      .addCase(fetchFaculty.fulfilled, (state, action) => { state.isLoading = false; state.faculty = action.payload; })
      .addCase(fetchFaculty.rejected, (state, action) => { state.isLoading = false; state.error = action.payload as string; });
  },
});

export const { setLoading, setFaculty, setSelectedFaculty, setFilters, clearFilters, setError } = facultySlice.actions;
export default facultySlice.reducer;
