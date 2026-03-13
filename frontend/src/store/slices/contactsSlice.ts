import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Contact, ContactStats } from '@/types';
import api from '@/utils/api';

interface ContactsState {
  contacts: Contact[];
  selectedContact: Contact | null;
  stats: ContactStats | null;
  isLoading: boolean;
  isUpdating: boolean; // Added for specific update loading state
  isDeleting: boolean; // Added for specific delete loading state
  error: string | null;
  updateError: string | null; // Separate error for updates to avoid UI confusion
  filters: {
    status: string;
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

const initialState: ContactsState = {
  contacts: [],
  selectedContact: null,
  stats: null,
  isLoading: false,
  isUpdating: false,
  isDeleting: false,
  error: null,
  updateError: null,
  filters: { status: '' },
  pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
};

// Helper to safely extract error message
const getErrorMessage = (error: any, defaultMsg: string): string => {
  if (error.response?.data?.message) return error.response.data.message;
  if (error.response?.data?.error) return error.response.data.error;
  if (error.message) return error.message;
  return defaultMsg;
};

// Async thunks with better error handling
export const fetchContacts = createAsyncThunk(
  'contacts/fetchAll',
  async (params: { page?: number; limit?: number; status?: string } = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/contacts', { params });
      const { data, meta } = response.data;

      const mappedContacts = data.map((contact: any) => ({
        id: contact._id || contact.id, // Handle both _id and id
        name: contact.name,
        email: contact.email,
        phone: contact.phone,
        subject: contact.subject,
        message: contact.message,
        status: contact.status,
        response: contact.response,
        respondedBy: contact.respondedBy,
        respondedAt: contact.respondedAt,
        createdAt: contact.createdAt,
        updatedAt: contact.updatedAt,
      }));

      return { contacts: mappedContacts, meta };
    } catch (error: any) {
      console.error('Fetch contacts error:', error);
      return rejectWithValue(getErrorMessage(error, 'Failed to fetch contacts'));
    }
  }
);

export const fetchContactStats = createAsyncThunk(
  'contacts/fetchStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/contacts/stats');
      return response.data.data;
    } catch (error: any) {
      console.error('Fetch stats error:', error);
      return rejectWithValue(getErrorMessage(error, 'Failed to fetch contact stats'));
    }
  }
);

export const submitContactForm = createAsyncThunk(
  'contacts/submit',
  async (data: Partial<Contact>, { rejectWithValue }) => {
    try {
      const response = await api.post('/contacts', data);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(getErrorMessage(error, 'Failed to submit contact form'));
    }
  }
);

// FIXED: Better error handling and response validation
export const updateContactAsync = createAsyncThunk(
  'contacts/update',
  async ({ id, data }: { id: string; data: Partial<Contact> }, { rejectWithValue, dispatch }) => {
    try {
      const response = await api.put(`/contacts/${id}`, data);

      // Handle different response structures
      const contactData = response.data?.data || response.data;

      if (!contactData) {
        throw new Error('No data returned from server');
      }

      const mappedContact = {
        id: contactData._id || contactData.id || id,
        name: contactData.name,
        email: contactData.email,
        phone: contactData.phone,
        subject: contactData.subject,
        message: contactData.message,
        status: contactData.status,
        response: contactData.response,
        respondedBy: contactData.respondedBy,
        respondedAt: contactData.respondedAt,
        createdAt: contactData.createdAt,
        updatedAt: contactData.updatedAt,
      };

      return mappedContact;
    } catch (error: any) {
      console.error('Update contact error:', error);

      // CRITICAL FIX: Check if error is actually a success (204 No Content)
      if (error.response?.status === 204 || error.response?.status === 200) {
        // If status update succeeded but no content returned, fetch fresh data
        dispatch(fetchContacts({ limit: 200 }));
        dispatch(fetchContactStats());
        return null; // Return null to indicate success without data
      }

      return rejectWithValue(getErrorMessage(error, 'Failed to update contact'));
    }
  }
);

export const deleteContactAsync = createAsyncThunk(
  'contacts/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await api.delete(`/contacts/${id}`);
      return id;
    } catch (error: any) {
      console.error('Delete contact error:', error);
      return rejectWithValue(getErrorMessage(error, 'Failed to delete contact'));
    }
  }
);

const contactsSlice = createSlice({
  name: 'contacts',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setContacts: (state, action: PayloadAction<Contact[]>) => {
      state.contacts = action.payload;
    },
    setSelectedContact: (state, action: PayloadAction<Contact | null>) => {
      state.selectedContact = action.payload;
    },
    setFilters: (state, action: PayloadAction<Partial<ContactsState['filters']>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = { status: '' };
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    clearUpdateError: (state) => {
      state.updateError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch contacts
      .addCase(fetchContacts.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchContacts.fulfilled, (state, action) => {
        state.isLoading = false;
        state.contacts = action.payload.contacts;
        state.pagination = action.payload.meta;
      })
      .addCase(fetchContacts.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })

      // Fetch stats
      .addCase(fetchContactStats.fulfilled, (state, action) => {
        state.stats = action.payload;
      })

      // FIXED: Update contact with proper state handling
      .addCase(updateContactAsync.pending, (state) => {
        state.isUpdating = true;
        state.updateError = null;
      })
      .addCase(updateContactAsync.fulfilled, (state, action) => {
        state.isUpdating = false;

        // If action.payload is null (204 response), we already dispatched refresh
        if (action.payload) {
          const index = state.contacts.findIndex((c) => c.id === action.payload.id);
          if (index !== -1) {
            state.contacts[index] = action.payload;
          }
          // Update selected contact if it matches
          if (state.selectedContact?.id === action.payload.id) {
            state.selectedContact = action.payload;
          }
        }
      })
      .addCase(updateContactAsync.rejected, (state, action) => {
        state.isUpdating = false;
        state.updateError = action.payload as string;
      })

      // Delete contact
      .addCase(deleteContactAsync.pending, (state) => {
        state.isDeleting = true;
      })
      .addCase(deleteContactAsync.fulfilled, (state, action) => {
        state.isDeleting = false;
        state.contacts = state.contacts.filter((c) => c.id !== action.payload);
        if (state.selectedContact?.id === action.payload) {
          state.selectedContact = null;
        }
      })
      .addCase(deleteContactAsync.rejected, (state, action) => {
        state.isDeleting = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  setLoading,
  setContacts,
  setSelectedContact,
  setFilters,
  clearFilters,
  setError,
  clearUpdateError,
} = contactsSlice.actions;

export default contactsSlice.reducer;