import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { FeePayment } from '@/types';
import api from '@/utils/api';

interface FeesState {
  payments: FeePayment[];
  selectedPayment: FeePayment | null;
  isLoading: boolean;
  error: string | null;
  filters: {
    studentId: string;
    status: string;
    class: string;
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

const initialState: FeesState = {
  payments: [],
  selectedPayment: null,
  isLoading: false,
  error: null,
  filters: { studentId: '', status: '', class: '' },
  pagination: { page: 1, limit: 1000, total: 0, totalPages: 0 },
};

export const fetchFeePayments = createAsyncThunk(
  'fees/fetchAll',
  async (params: { page?: number; limit?: number; studentId?: string; status?: string; class?: string } = {}, { rejectWithValue }) => {
    try {
      const response: any = await api.get('/fees', { params });
      const { data, meta } = response.data;
      
      const mappedPayments = data.map((payment: any) => ({
        id: payment._id,
        studentId: payment.studentId,
        studentName: payment.studentName,
        class: payment.class,
        section: payment.section,
        feeType: payment.feeType,
        amount: payment.amount,
        paidAmount: payment.paidAmount,
        dueAmount: payment.dueAmount,
        paymentDate: payment.paymentDate,
        dueDate: payment.dueDate,
        status: payment.status,
        receiptNumber: payment.receiptNumber,
        paymentMethod: payment.paymentMethod,
        remarks: payment.remarks,
      }));

      return { payments: mappedPayments, meta };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch fee payments');
    }
  }
);

export const createFeePayment = createAsyncThunk(
  'fees/create',
  async (data: Partial<FeePayment>, { rejectWithValue }) => {
    try {
      const response: any = await api.post('/fees', data);
      const payment = response.data;
      return {
        id: payment._id,
        studentId: payment.studentId,
        studentName: payment.studentName,
        class: payment.class,
        section: payment.section,
        feeType: payment.feeType,
        amount: payment.amount,
        paidAmount: payment.paidAmount,
        dueAmount: payment.dueAmount,
        paymentDate: payment.paymentDate,
        dueDate: payment.dueDate,
        status: payment.status,
        receiptNumber: payment.receiptNumber,
        paymentMethod: payment.paymentMethod,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create fee payment');
    }
  }
);

export const updateFeePaymentAsync = createAsyncThunk(
  'fees/update',
  async ({ id, data }: { id: string; data: Partial<FeePayment> }, { rejectWithValue }) => {
    try {
      const response: any = await api.put(`/fees/${id}`, data);
      const payment = response.data;
      return {
        id: payment._id,
        studentId: payment.studentId,
        studentName: payment.studentName,
        class: payment.class,
        section: payment.section,
        feeType: payment.feeType,
        amount: payment.amount,
        paidAmount: payment.paidAmount,
        dueAmount: payment.dueAmount,
        paymentDate: payment.paymentDate,
        dueDate: payment.dueDate,
        status: payment.status,
        receiptNumber: payment.receiptNumber,
        paymentMethod: payment.paymentMethod,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update fee payment');
    }
  }
);

export const deleteFeePaymentAsync = createAsyncThunk(
  'fees/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await api.delete(`/fees/${id}`);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete fee payment');
    }
  }
);

const feesSlice = createSlice({
  name: 'fees',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setPayments: (state, action: PayloadAction<FeePayment[]>) => {
      state.payments = action.payload;
    },
    addPayment: (state, action: PayloadAction<FeePayment>) => {
      state.payments.push(action.payload);
    },
    updatePayment: (state, action: PayloadAction<FeePayment>) => {
      const index = state.payments.findIndex((p) => p.id === action.payload.id);
      if (index !== -1) {
        state.payments[index] = action.payload;
      }
    },
    deletePayment: (state, action: PayloadAction<string>) => {
      state.payments = state.payments.filter((p) => p.id !== action.payload);
    },
    setSelectedPayment: (state, action: PayloadAction<FeePayment | null>) => {
      state.selectedPayment = action.payload;
    },
    setFilters: (state, action: PayloadAction<Partial<FeesState['filters']>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = { studentId: '', status: '', class: '' };
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFeePayments.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchFeePayments.fulfilled, (state, action) => {
        state.isLoading = false;
        state.payments = action.payload.payments;
        state.pagination = action.payload.meta;
      })
      .addCase(fetchFeePayments.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(createFeePayment.fulfilled, (state, action) => {
        state.payments.push(action.payload);
      })
      .addCase(updateFeePaymentAsync.fulfilled, (state, action) => {
        const index = state.payments.findIndex((p) => p.id === action.payload.id);
        if (index !== -1) {
          state.payments[index] = action.payload;
        }
      })
      .addCase(deleteFeePaymentAsync.fulfilled, (state, action) => {
        state.payments = state.payments.filter((p) => p.id !== action.payload);
      });
  },
});

export const {
  setLoading,
  setPayments,
  addPayment,
  updatePayment,
  deletePayment,
  setSelectedPayment,
  setFilters,
  clearFilters,
  setError,
} = feesSlice.actions;

export default feesSlice.reducer;
