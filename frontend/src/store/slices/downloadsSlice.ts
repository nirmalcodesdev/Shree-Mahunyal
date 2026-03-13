import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { DownloadResource } from '@/types';
import api from '@/utils/api';

interface DownloadsState {
  resources: DownloadResource[];
  selectedResource: DownloadResource | null;
  isLoading: boolean;
  error: string | null;
  filters: { category: string; };
  pagination: { page: number; limit: number; total: number; totalPages: number; };
}

const initialState: DownloadsState = {
  resources: [],
  selectedResource: null,
  isLoading: false,
  error: null,
  filters: { category: '' },
  pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
};

export const fetchDownloadResources = createAsyncThunk('downloads/fetchAll', async (params: { page?: number; limit?: number; category?: string } = {}, { rejectWithValue }) => {
  try {
    const response: any = await api.get('/downloads', { params });
    const { data, meta } = response.data;
    const mappedResources = data.map((r: any) => ({ id: r._id, title: r.title, category: r.category, fileUrl: r.fileUrl, fileSize: r.fileSize, description: r.description, uploadedAt: r.createdAt }));
    return { resources: mappedResources, meta };
  } catch (error: any) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch download resources');
  }
});

export const createDownloadResource = createAsyncThunk('downloads/create', async (data: Partial<DownloadResource>, { rejectWithValue }) => {
  try {
    const response: any = await api.post('/downloads', data);
    const r = response.data;
    return { id: r._id, title: r.title, category: r.category, fileUrl: r.fileUrl, fileSize: r.fileSize, description: r.description, uploadedAt: r.createdAt };
  } catch (error: any) {
    return rejectWithValue(error.response?.data?.message || 'Failed to create download resource');
  }
});

export const deleteDownloadResourceAsync = createAsyncThunk('downloads/delete', async (id: string, { rejectWithValue }) => {
  try { await api.delete(`/downloads/${id}`); return id; } catch (error: any) { return rejectWithValue(error.response?.data?.message || 'Failed to delete download resource'); }
});

const downloadsSlice = createSlice({
  name: 'downloads',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => { state.isLoading = action.payload; },
    setResources: (state, action: PayloadAction<DownloadResource[]>) => { state.resources = action.payload; },
    addResource: (state, action: PayloadAction<DownloadResource>) => { state.resources.push(action.payload); },
    deleteResource: (state, action: PayloadAction<string>) => { state.resources = state.resources.filter((r) => r.id !== action.payload); },
    setSelectedResource: (state, action: PayloadAction<DownloadResource | null>) => { state.selectedResource = action.payload; },
    setFilters: (state, action: PayloadAction<Partial<DownloadsState['filters']>>) => { state.filters = { ...state.filters, ...action.payload }; },
    clearFilters: (state) => { state.filters = { category: '' }; },
    setError: (state, action: PayloadAction<string | null>) => { state.error = action.payload; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDownloadResources.pending, (state) => { state.isLoading = true; state.error = null; })
      .addCase(fetchDownloadResources.fulfilled, (state, action) => { state.isLoading = false; state.resources = action.payload.resources; state.pagination = action.payload.meta; })
      .addCase(fetchDownloadResources.rejected, (state, action) => { state.isLoading = false; state.error = action.payload as string; })
      .addCase(createDownloadResource.fulfilled, (state, action) => { state.resources.push(action.payload); })
      .addCase(deleteDownloadResourceAsync.fulfilled, (state, action) => { state.resources = state.resources.filter((r) => r.id !== action.payload); });
  },
});

export const { setLoading, setResources, addResource, deleteResource, setSelectedResource, setFilters, clearFilters, setError } = downloadsSlice.actions;
export default downloadsSlice.reducer;
