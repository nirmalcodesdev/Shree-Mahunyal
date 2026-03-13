import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { AuthState, User } from '@/types';
import api from '@/utils/api';

// Load initial state from localStorage
const loadInitialState = (): AuthState => {
  const storedUser = localStorage.getItem('user');
  const accessToken = localStorage.getItem('accessToken');

  return {
    user: storedUser ? JSON.parse(storedUser) : null,
    token: accessToken,
    isAuthenticated: !!accessToken,
    isLoading: false,
    error: null,
  };
};

const initialState: AuthState = loadInitialState();

// Async thunk for login
export const loginAsync = createAsyncThunk(
  'auth/login',
  async ({ email, password }: { email: string; password: string }, { rejectWithValue }) => {
    try {
      // api.post returns response.data directly (see api.ts interceptor line 29)
      const response: any = await api.post('/auth/login', { email, password });

      // Check if response has the expected structure
      // Backend returns: { success: true, data: { user, accessToken, refreshToken } }
      if (!response || !response.data) {
        return rejectWithValue('Invalid response from server');
      }

      const { user, accessToken, refreshToken } = response.data;

      // Validate required fields
      if (!user || !accessToken || !refreshToken) {
        return rejectWithValue('Missing required authentication data');
      }

      // Map backend user to frontend User type
      const mappedUser: User = {
        id: user._id || user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatar: user.avatar,
        status: user.isActive ? 'active' : 'inactive',
        studentId: user.studentId,
        teacherId: user.teacherId,
        // Student-specific fields from JWT
        class: user.class,
        stream: user.stream,
        section: user.section,
        rollNumber: user.rollNumber,
      };

      // Store in localStorage
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);
      localStorage.setItem('user', JSON.stringify(mappedUser));

      return { user: mappedUser, token: accessToken };
    } catch (error: any) {
      console.error('Login error caught:', error);
      console.error('Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        code: error.code
      });

      // Handle network errors
      if (error.code === 'ECONNABORTED' || error.code === 'ERR_NETWORK') {
        console.error('Network error detected');
        return rejectWithValue('Unable to connect to server. Please check your internet connection.');
      }

      if (error.message === 'Network Error' || !error.response) {
        console.error('No response from server');
        return rejectWithValue('Network error. Unable to connect to the server. Please check your internet connection.');
      }

      // Extract error message from response
      // Backend error format: { success: false, message: "error message", error: "error message" }
      let message = 'Invalid email or password'; // Default message for auth errors

      if (error.response?.data) {
        console.error('Extracting message from response.data:', error.response.data);
        // Extract from response.data (backend error structure)
        const extractedMessage = error.response.data.message ||
          error.response.data.error;

        // Only use extracted message if it's not empty
        if (extractedMessage && extractedMessage.trim()) {
          message = extractedMessage;
        } else {
          console.warn('Backend returned empty error message, using default');
          // Provide specific message based on status code
          if (error.response.status === 401) {
            message = 'Invalid email or password';
          } else if (error.response.status === 403) {
            message = 'Access denied. You do not have permission to login.';
          } else if (error.response.status >= 500) {
            message = 'Server error. Please try again later.';
          }
        }
        console.error('Extracted message:', message);
      } else if (error.message && error.message !== 'Request failed with status code 401') {
        console.error('Using error.message:', error.message);
        // Fallback to error message (but ignore generic axios errors)
        message = error.message;
      }

      console.error('Final error message to display:', message);
      return rejectWithValue(message);
    }
  }
);

// Async thunk for logout
export const logoutAsync = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      await api.post('/auth/logout');
    } catch (error: any) {
      console.error('Logout API error:', error);
    } finally {
      // Always clear local storage
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
    }
  }
);

// Async thunk for getting current user
export const getCurrentUser = createAsyncThunk(
  'auth/getCurrentUser',
  async (_, { rejectWithValue }) => {
    try {
      // api.get returns response.data directly (see api.ts interceptor line 29)
      const response: any = await api.get('/auth/me');

      // Backend returns: { success: true, data: user }
      if (!response || !response.data) {
        return rejectWithValue('Invalid response from server');
      }

      const user = response.data;

      const mappedUser: User = {
        id: user._id || user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatar: user.avatar,
        status: user.isActive ? 'active' : 'inactive',
        studentId: user.studentId,
        teacherId: user.teacherId,
        // Student-specific fields from JWT
        class: user.class,
        stream: user.stream,
        section: user.section,
        rollNumber: user.rollNumber,
      };

      localStorage.setItem('user', JSON.stringify(mappedUser));
      return mappedUser;
    } catch (error: any) {
      // Clear local storage on auth failure
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');

      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        'Failed to authenticate user';

      return rejectWithValue(message);
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    loginSuccess: (state, action: PayloadAction<{ user: User; token: string }>) => {
      state.isLoading = false;
      state.isAuthenticated = true;
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.error = null;
    },
    loginFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.isAuthenticated = false;
      state.user = null;
      state.token = null;
      state.error = action.payload;
    },
    logout: (state) => {
      state.isAuthenticated = false;
      state.user = null;
      state.token = null;
      state.error = null;
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
    },
    updateProfile: (state, action: PayloadAction<Partial<User>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
        localStorage.setItem('user', JSON.stringify(state.user));
      }
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(loginAsync.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginAsync.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = true;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.error = null;
      })
      .addCase(loginAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = false;
        state.user = null;
        state.token = null;
        state.error = action.payload as string;
      })
      // Logout
      .addCase(logoutAsync.fulfilled, (state) => {
        state.isAuthenticated = false;
        state.user = null;
        state.token = null;
        state.error = null;
      })
      // Get current user
      .addCase(getCurrentUser.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getCurrentUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(getCurrentUser.rejected, (state) => {
        state.isLoading = false;
        state.isAuthenticated = false;
        state.user = null;
        state.token = null;
      });
  },
});

export const { loginStart, loginSuccess, loginFailure, logout, updateProfile, clearError } = authSlice.actions;

// Legacy sync login action for backward compatibility
export const login = (email: string, password: string) => (dispatch: any) => {
  dispatch(loginAsync({ email, password }));
};

export default authSlice.reducer;
