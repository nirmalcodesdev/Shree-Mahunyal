import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Notice } from '@/types';
import api from '@/utils/api';

interface NoticesState {
  notices: Notice[];
  selectedNotice: Notice | null;
  isLoading: boolean;
  error: string | null;
  filters: {
    priority: string;
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

const initialState: NoticesState = {
  notices: [],
  selectedNotice: null,
  isLoading: false,
  error: null,
  filters: {
    priority: '',
  },
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  },
};

// Async thunks
export const fetchNotices = createAsyncThunk(
  'notices/fetchAll',
  async (params: { page?: number; limit?: number; priority?: string } = {}, { rejectWithValue }) => {
    try {
      const response: any = await api.get('/notices', { params });
      const { data, meta } = response.data;
      
      const mappedNotices = data.map((notice: any) => ({
        id: notice._id,
        title: notice.title,
        content: notice.content,
        priority: notice.priority,
        createdBy: notice.createdBy,
        viewCount: notice.viewCount,
        isPublished: notice.isPublished,
        expiresAt: notice.expiresAt,
        createdAt: notice.createdAt,
        updatedAt: notice.updatedAt,
      }));

      return { notices: mappedNotices, meta };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch notices');
    }
  }
);

export const fetchNoticeById = createAsyncThunk(
  'notices/fetchById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response: any = await api.get(`/notices/${id}`);
      const notice = response.data;
      
      return {
        id: notice._id,
        title: notice.title,
        content: notice.content,
        priority: notice.priority,
        createdBy: notice.createdBy,
        viewCount: notice.viewCount,
        isPublished: notice.isPublished,
        expiresAt: notice.expiresAt,
        createdAt: notice.createdAt,
        updatedAt: notice.updatedAt,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch notice');
    }
  }
);

export const createNotice = createAsyncThunk(
  'notices/create',
  async (data: Partial<Notice>, { rejectWithValue }) => {
    try {
      const response: any = await api.post('/notices', data);
      const notice = response.data;
      
      return {
        id: notice._id,
        title: notice.title,
        content: notice.content,
        priority: notice.priority,
        createdBy: notice.createdBy,
        viewCount: notice.viewCount,
        isPublished: notice.isPublished,
        expiresAt: notice.expiresAt,
        createdAt: notice.createdAt,
        updatedAt: notice.updatedAt,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create notice');
    }
  }
);

export const updateNoticeAsync = createAsyncThunk(
  'notices/update',
  async ({ id, data }: { id: string; data: Partial<Notice> }, { rejectWithValue }) => {
    try {
      const response: any = await api.put(`/notices/${id}`, data);
      const notice = response.data;
      
      return {
        id: notice._id,
        title: notice.title,
        content: notice.content,
        priority: notice.priority,
        createdBy: notice.createdBy,
        viewCount: notice.viewCount,
        isPublished: notice.isPublished,
        expiresAt: notice.expiresAt,
        createdAt: notice.createdAt,
        updatedAt: notice.updatedAt,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update notice');
    }
  }
);

export const deleteNoticeAsync = createAsyncThunk(
  'notices/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await api.delete(`/notices/${id}`);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete notice');
    }
  }
);

export const incrementNoticeViewCount = createAsyncThunk(
  'notices/incrementView',
  async (id: string, { rejectWithValue }) => {
    try {
      const response: any = await api.post(`/notices/${id}/view`);
      const notice = response.data;
      
      return {
        id: notice._id,
        viewCount: notice.viewCount,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to increment view count');
    }
  }
);

const noticesSlice = createSlice({
  name: 'notices',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setNotices: (state, action: PayloadAction<Notice[]>) => {
      state.notices = action.payload;
    },
    addNotice: (state, action: PayloadAction<Notice>) => {
      state.notices.unshift(action.payload);
    },
    updateNotice: (state, action: PayloadAction<Notice>) => {
      const index = state.notices.findIndex((n) => n.id === action.payload.id);
      if (index !== -1) {
        state.notices[index] = action.payload;
      }
    },
    deleteNotice: (state, action: PayloadAction<string>) => {
      state.notices = state.notices.filter((n) => n.id !== action.payload);
    },
    setSelectedNotice: (state, action: PayloadAction<Notice | null>) => {
      state.selectedNotice = action.payload;
    },
    setFilters: (state, action: PayloadAction<Partial<NoticesState['filters']>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = { priority: '' };
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all notices
      .addCase(fetchNotices.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchNotices.fulfilled, (state, action) => {
        state.isLoading = false;
        state.notices = action.payload.notices;
        state.pagination = action.payload.meta;
      })
      .addCase(fetchNotices.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Fetch notice by ID
      .addCase(fetchNoticeById.fulfilled, (state, action) => {
        state.selectedNotice = action.payload;
      })
      // Create notice
      .addCase(createNotice.fulfilled, (state, action) => {
        state.notices.unshift(action.payload);
      })
      // Update notice
      .addCase(updateNoticeAsync.fulfilled, (state, action) => {
        const index = state.notices.findIndex((n) => n.id === action.payload.id);
        if (index !== -1) {
          state.notices[index] = action.payload;
        }
        if (state.selectedNotice?.id === action.payload.id) {
          state.selectedNotice = action.payload;
        }
      })
      // Delete notice
      .addCase(deleteNoticeAsync.fulfilled, (state, action) => {
        state.notices = state.notices.filter((n) => n.id !== action.payload);
        if (state.selectedNotice?.id === action.payload) {
          state.selectedNotice = null;
        }
      })
      // Increment view count
      .addCase(incrementNoticeViewCount.fulfilled, (state, action) => {
        const notice = state.notices.find((n) => n.id === action.payload.id);
        if (notice) {
          notice.viewCount = action.payload.viewCount;
        }
        if (state.selectedNotice?.id === action.payload.id) {
          state.selectedNotice.viewCount = action.payload.viewCount;
        }
      });
  },
});

export const {
  setLoading,
  setNotices,
  addNotice,
  updateNotice,
  deleteNotice,
  setSelectedNotice,
  setFilters,
  clearFilters,
  setError,
} = noticesSlice.actions;

export default noticesSlice.reducer;
