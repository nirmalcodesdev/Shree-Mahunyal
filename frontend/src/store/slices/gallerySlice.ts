import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { GalleryImage } from '@/types';
import api from '@/utils/api';

interface GalleryState {
  images: GalleryImage[];
  selectedImage: GalleryImage | null;
  isLoading: boolean;
  error: string | null;
  filters: { category: string; };
  pagination: { page: number; limit: number; total: number; totalPages: number; };
}

const initialState: GalleryState = {
  images: [],
  selectedImage: null,
  isLoading: false,
  error: null,
  filters: { category: '' },
  pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
};

export const fetchGalleryImages = createAsyncThunk('gallery/fetchAll', async (params: { page?: number; limit?: number; category?: string } = {}, { rejectWithValue }) => {
  try {
    const response: any = await api.get('/gallery', { params });
    const { data, meta } = response.data;
    const mappedImages = data.map((img: any) => ({ id: img._id, title: img.title, url: img.url, category: img.category, date: img.date, description: img.description }));
    return { images: mappedImages, meta };
  } catch (error: any) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch gallery images');
  }
});

export const createGalleryImage = createAsyncThunk('gallery/create', async (data: Partial<GalleryImage>, { rejectWithValue }) => {
  try {
    const response: any = await api.post('/gallery', data);
    const img = response.data;
    return { id: img._id, title: img.title, url: img.url, category: img.category, date: img.date, description: img.description };
  } catch (error: any) {
    return rejectWithValue(error.response?.data?.message || 'Failed to create gallery image');
  }
});

export const deleteGalleryImageAsync = createAsyncThunk('gallery/delete', async (id: string, { rejectWithValue }) => {
  try { await api.delete(`/gallery/${id}`); return id; } catch (error: any) { return rejectWithValue(error.response?.data?.message || 'Failed to delete gallery image'); }
});

const gallerySlice = createSlice({
  name: 'gallery',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => { state.isLoading = action.payload; },
    setImages: (state, action: PayloadAction<GalleryImage[]>) => { state.images = action.payload; },
    addImage: (state, action: PayloadAction<GalleryImage>) => { state.images.push(action.payload); },
    deleteImage: (state, action: PayloadAction<string>) => { state.images = state.images.filter((i) => i.id !== action.payload); },
    setSelectedImage: (state, action: PayloadAction<GalleryImage | null>) => { state.selectedImage = action.payload; },
    setFilters: (state, action: PayloadAction<Partial<GalleryState['filters']>>) => { state.filters = { ...state.filters, ...action.payload }; },
    clearFilters: (state) => { state.filters = { category: '' }; },
    setError: (state, action: PayloadAction<string | null>) => { state.error = action.payload; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchGalleryImages.pending, (state) => { state.isLoading = true; state.error = null; })
      .addCase(fetchGalleryImages.fulfilled, (state, action) => { state.isLoading = false; state.images = action.payload.images; state.pagination = action.payload.meta; })
      .addCase(fetchGalleryImages.rejected, (state, action) => { state.isLoading = false; state.error = action.payload as string; })
      .addCase(createGalleryImage.fulfilled, (state, action) => { state.images.push(action.payload); })
      .addCase(deleteGalleryImageAsync.fulfilled, (state, action) => { state.images = state.images.filter((i) => i.id !== action.payload); });
  },
});

export const { setLoading, setImages, addImage, deleteImage, setSelectedImage, setFilters, clearFilters, setError } = gallerySlice.actions;
export default gallerySlice.reducer;
