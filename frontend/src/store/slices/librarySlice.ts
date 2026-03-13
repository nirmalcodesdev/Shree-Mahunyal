import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { LibraryItem } from '@/types';
import api from '@/utils/api';

interface LibraryState {
  items: LibraryItem[];
  selectedItem: LibraryItem | null;
  isLoading: boolean;
  error: string | null;
  filters: {
    class: string;
    subject: string;
    type: string;
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

const initialState: LibraryState = {
  items: [],
  selectedItem: null,
  isLoading: false,
  error: null,
  filters: { class: '', subject: '', type: '' },
  pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
};

export const fetchLibraryItems = createAsyncThunk(
  'library/fetchAll',
  async (params: { page?: number; limit?: number; class?: string; subject?: string; type?: string } = {}, { rejectWithValue }) => {
    try {
      const response: any = await api.get('/library', { params });
      const { data, meta } = response.data;
      
      const mappedItems = data.map((item: any) => ({
        id: item._id,
        title: item.title,
        author: item.author,
        subject: item.subject,
        class: item.class,
        type: item.type,
        fileUrl: item.fileUrl,
        fileSize: item.fileSize,
        thumbnailUrl: item.thumbnailUrl,
        downloads: item.downloads,
        uploadedBy: item.uploadedBy,
        description: item.description,
        uploadedAt: item.createdAt,
      }));

      return { items: mappedItems, meta };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch library items');
    }
  }
);

export const createLibraryItem = createAsyncThunk(
  'library/create',
  async (data: Partial<LibraryItem>, { rejectWithValue }) => {
    try {
      const response: any = await api.post('/library', data);
      const item = response.data;
      return {
        id: item._id,
        title: item.title,
        author: item.author,
        subject: item.subject,
        class: item.class,
        type: item.type,
        fileUrl: item.fileUrl,
        fileSize: item.fileSize,
        downloads: item.downloads,
        uploadedBy: item.uploadedBy,
        uploadedAt: item.createdAt,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create library item');
    }
  }
);

export const updateLibraryItemAsync = createAsyncThunk(
  'library/update',
  async ({ id, data }: { id: string; data: Partial<LibraryItem> }, { rejectWithValue }) => {
    try {
      const response: any = await api.put(`/library/${id}`, data);
      const item = response.data;
      return {
        id: item._id,
        title: item.title,
        author: item.author,
        subject: item.subject,
        class: item.class,
        type: item.type,
        fileUrl: item.fileUrl,
        fileSize: item.fileSize,
        downloads: item.downloads,
        uploadedBy: item.uploadedBy,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update library item');
    }
  }
);

export const deleteLibraryItemAsync = createAsyncThunk(
  'library/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await api.delete(`/library/${id}`);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete library item');
    }
  }
);

export const uploadLibraryFile = createAsyncThunk(
  'library/uploadFile',
  async (formData: FormData, { rejectWithValue }) => {
    try {
      const response: any = await api.post('/library/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      // Backend returns { success, data, message }
      const item = response.data?.data || response.data;
      
      return {
        id: item._id || item.id,
        title: item.title,
        author: item.author,
        subject: item.subject,
        class: item.class,
        type: item.type,
        fileUrl: item.fileUrl,
        fileSize: item.fileSize,
        downloads: item.downloads || 0,
        uploadedBy: item.uploadedBy,
        description: item.description,
        uploadedAt: item.createdAt || item.uploadedAt,
      };
    } catch (error: any) {
      console.error('Upload error:', error);
      return rejectWithValue(error.response?.data?.message || error.message || 'Failed to upload file');
    }
  }
);

export const downloadLibraryFile = createAsyncThunk(
  'library/downloadFile',
  async ({ id, title }: { id: string; title: string }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/library/${id}/download`, {
        responseType: 'blob',
      });
      
      // Create blob and download
      const blob = new Blob([response.data]);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${title}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to download file');
    }
  }
);

export const incrementDownloads = createAsyncThunk(
  'library/incrementDownloads',
  async (id: string, { rejectWithValue }) => {
    try {
      await api.post(`/library/${id}/download`);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to increment downloads');
    }
  }
);

const librarySlice = createSlice({
  name: 'library',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setItems: (state, action: PayloadAction<LibraryItem[]>) => {
      state.items = action.payload;
    },
    addItem: (state, action: PayloadAction<LibraryItem>) => {
      state.items.push(action.payload);
    },
    updateItem: (state, action: PayloadAction<LibraryItem>) => {
      const index = state.items.findIndex((i) => i.id === action.payload.id);
      if (index !== -1) {
        state.items[index] = action.payload;
      }
    },
    deleteItem: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((i) => i.id !== action.payload);
    },
    setSelectedItem: (state, action: PayloadAction<LibraryItem | null>) => {
      state.selectedItem = action.payload;
    },
    setFilters: (state, action: PayloadAction<Partial<LibraryState['filters']>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = { class: '', subject: '', type: '' };
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchLibraryItems.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchLibraryItems.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload.items;
        state.pagination = action.payload.meta;
      })
      .addCase(fetchLibraryItems.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(createLibraryItem.fulfilled, (state, action) => {
        state.items.push(action.payload);
      })
      .addCase(updateLibraryItemAsync.fulfilled, (state, action) => {
        const index = state.items.findIndex((i) => i.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })
      .addCase(deleteLibraryItemAsync.fulfilled, (state, action) => {
        state.items = state.items.filter((i) => i.id !== action.payload);
      })
      .addCase(uploadLibraryFile.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(uploadLibraryFile.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items.push(action.payload);
      })
      .addCase(uploadLibraryFile.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(downloadLibraryFile.fulfilled, (state, action) => {
        const item = state.items.find((i) => i.id === action.payload);
        if (item) {
          item.downloads = (item.downloads || 0) + 1;
        }
      })
      .addCase(incrementDownloads.fulfilled, (state, action) => {
        const item = state.items.find((i) => i.id === action.payload);
        if (item) {
          item.downloads = (item.downloads || 0) + 1;
        }
      });
  },
});

export const {
  setLoading,
  setItems,
  addItem,
  updateItem,
  deleteItem,
  setSelectedItem,
  setFilters,
  clearFilters,
  setError,
} = librarySlice.actions;

export default librarySlice.reducer;
