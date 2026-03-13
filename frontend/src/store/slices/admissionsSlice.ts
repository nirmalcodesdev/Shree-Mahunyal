import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Admission } from '@/types';
import api from '@/utils/api';

interface AdmissionsState {
  applications: Admission[];
  selectedApplication: Admission | null;
  isLoading: boolean;
  error: string | null;
  filters: {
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

const initialState: AdmissionsState = {
  applications: [],
  selectedApplication: null,
  isLoading: false,
  error: null,
  filters: { status: '', class: '' },
  pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
};

export const fetchAdmissions = createAsyncThunk(
  'admissions/fetchAll',
  async (params: { page?: number; limit?: number; status?: string; applyingForClass?: string } = {}, { rejectWithValue }) => {
    try {
      const response: any = await api.get('/admissions', { params });
      const { data, meta } = response.data;

      const mappedAdmissions = data.map((admission: any) => ({
        id: admission._id,

        // Student Information
        applicantName: admission.applicantName,
        dateOfBirth: admission.dateOfBirth,
        gender: admission.gender,
        nationality: admission.nationality,

        // Contact Information
        email: admission.email,
        phone: admission.phone,
        permanentAddress: admission.permanentAddress,
        temporaryAddress: admission.temporaryAddress,
        address: admission.address, // Backward compatibility
        city: admission.city,
        district: admission.district,
        province: admission.province,

        // Guardian Information
        guardianName: admission.guardianName,
        guardianPhone: admission.guardianPhone,
        guardianEmail: admission.guardianEmail,
        guardianRelation: admission.guardianRelation,
        guardianOccupation: admission.guardianOccupation,
        guardianAddress: admission.guardianAddress,

        // Emergency Contact
        emergencyContactName: admission.emergencyContactName,
        emergencyContactPhone: admission.emergencyContactPhone,
        emergencyContactRelation: admission.emergencyContactRelation,

        // Academic Information
        applyingForClass: admission.applyingForClass,
        stream: admission.stream, // ← STREAM FIELD ADDED
        previousSchool: admission.previousSchool,
        previousClass: admission.previousClass,
        previousPercentage: admission.previousPercentage,
        hasTransferCertificate: admission.hasTransferCertificate,

        // Additional Information
        medicalConditions: admission.medicalConditions,
        specialNeeds: admission.specialNeeds,
        extracurricularInterests: admission.extracurricularInterests,

        // Application Status
        status: admission.status,
        appliedAt: admission.appliedAt,
        createdAt: admission.createdAt,
        reviewedAt: admission.reviewedAt,
        reviewedBy: admission.reviewedBy,
        documents: admission.documents || [],
        remarks: admission.remarks,
      }));

      return { applications: mappedAdmissions, meta };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch admissions');
    }
  }
);

export const createAdmission = createAsyncThunk(
  'admissions/create',
  async (data: Partial<Admission>, { rejectWithValue }) => {
    try {
      const response: any = await api.post('/admissions', data);
      // API interceptor already unwraps to { success, message, data }
      const admission = response.data;
      return {
        id: admission._id,

        // Student Information
        applicantName: admission.applicantName,
        dateOfBirth: admission.dateOfBirth,
        gender: admission.gender,
        nationality: admission.nationality,

        // Contact Information
        email: admission.email,
        phone: admission.phone,
        permanentAddress: admission.permanentAddress,
        temporaryAddress: admission.temporaryAddress,
        address: admission.address,
        city: admission.city,
        district: admission.district,
        province: admission.province,

        // Guardian Information
        guardianName: admission.guardianName,
        guardianPhone: admission.guardianPhone,
        guardianEmail: admission.guardianEmail,
        guardianRelation: admission.guardianRelation,
        guardianOccupation: admission.guardianOccupation,
        guardianAddress: admission.guardianAddress,

        // Emergency Contact
        emergencyContactName: admission.emergencyContactName,
        emergencyContactPhone: admission.emergencyContactPhone,
        emergencyContactRelation: admission.emergencyContactRelation,

        // Academic Information
        applyingForClass: admission.applyingForClass,
        stream: admission.stream, // ← STREAM FIELD
        previousSchool: admission.previousSchool,
        previousClass: admission.previousClass,
        previousPercentage: admission.previousPercentage,
        hasTransferCertificate: admission.hasTransferCertificate,

        // Additional Information
        medicalConditions: admission.medicalConditions,
        specialNeeds: admission.specialNeeds,
        extracurricularInterests: admission.extracurricularInterests,

        // Status
        status: admission.status,
        createdAt: admission.createdAt,
      };
    } catch (error: any) {
      // Error structure after axios interceptor rejects: error.response.data contains { success, message, error }
      return rejectWithValue(error.response?.data?.message || error.message || 'Failed to create admission');
    }
  }
);

export const updateAdmissionAsync = createAsyncThunk(
  'admissions/update',
  async ({ id, data }: { id: string; data: Partial<Admission> }, { rejectWithValue }) => {
    try {
      const response: any = await api.put(`/admissions/${id}`, data);
      // API interceptor already unwraps to { success, message, data }
      const admission = response.data;
      return {
        id: admission._id,

        // All fields
        applicantName: admission.applicantName,
        dateOfBirth: admission.dateOfBirth,
        gender: admission.gender,
        nationality: admission.nationality,
        email: admission.email,
        phone: admission.phone,
        permanentAddress: admission.permanentAddress,
        temporaryAddress: admission.temporaryAddress,
        address: admission.address,
        city: admission.city,
        district: admission.district,
        province: admission.province,
        guardianName: admission.guardianName,
        guardianPhone: admission.guardianPhone,
        guardianEmail: admission.guardianEmail,
        guardianRelation: admission.guardianRelation,
        guardianOccupation: admission.guardianOccupation,
        guardianAddress: admission.guardianAddress,
        emergencyContactName: admission.emergencyContactName,
        emergencyContactPhone: admission.emergencyContactPhone,
        emergencyContactRelation: admission.emergencyContactRelation,
        applyingForClass: admission.applyingForClass,
        stream: admission.stream, // ← STREAM FIELD
        previousSchool: admission.previousSchool,
        previousClass: admission.previousClass,
        previousPercentage: admission.previousPercentage,
        hasTransferCertificate: admission.hasTransferCertificate,
        medicalConditions: admission.medicalConditions,
        specialNeeds: admission.specialNeeds,
        extracurricularInterests: admission.extracurricularInterests,
        status: admission.status,
        reviewedAt: admission.reviewedAt,
        reviewedBy: admission.reviewedBy,
        documents: admission.documents || [],
        remarks: admission.remarks,
        createdAt: admission.createdAt,
        dateOfBirth: admission.dateOfBirth,
        guardianName: admission.guardianName,
        guardianPhone: admission.guardianPhone,
        address: admission.address,
        previousSchool: admission.previousSchool,
        applyingForClass: admission.applyingForClass,
        status: admission.status,
        reviewedAt: admission.reviewedAt,
        reviewedBy: admission.reviewedBy,
        remarks: admission.remarks,
        createdAt: admission.createdAt,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update admission');
    }
  }
);

export const deleteAdmissionAsync = createAsyncThunk(
  'admissions/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await api.delete(`/admissions/${id}`);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete admission');
    }
  }
);

const admissionsSlice = createSlice({
  name: 'admissions',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setApplications: (state, action: PayloadAction<Admission[]>) => {
      state.applications = action.payload;
    },
    addApplication: (state, action: PayloadAction<Admission>) => {
      state.applications.push(action.payload);
    },
    updateApplication: (state, action: PayloadAction<Admission>) => {
      const index = state.applications.findIndex((a) => a.id === action.payload.id);
      if (index !== -1) {
        state.applications[index] = action.payload;
      }
    },
    deleteApplication: (state, action: PayloadAction<string>) => {
      state.applications = state.applications.filter((a) => a.id !== action.payload);
    },
    setSelectedApplication: (state, action: PayloadAction<Admission | null>) => {
      state.selectedApplication = action.payload;
    },
    setFilters: (state, action: PayloadAction<Partial<AdmissionsState['filters']>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = { status: '', class: '' };
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdmissions.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAdmissions.fulfilled, (state, action) => {
        state.isLoading = false;
        state.applications = action.payload.applications;
        state.pagination = action.payload.meta;
      })
      .addCase(fetchAdmissions.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(createAdmission.fulfilled, (state, action) => {
        state.applications.push(action.payload);
      })
      .addCase(updateAdmissionAsync.fulfilled, (state, action) => {
        const index = state.applications.findIndex((a) => a.id === action.payload.id);
        if (index !== -1) {
          state.applications[index] = action.payload;
        }
      })
      .addCase(deleteAdmissionAsync.fulfilled, (state, action) => {
        state.applications = state.applications.filter((a) => a.id !== action.payload);
      });
  },
});

export const {
  setLoading,
  setApplications,
  addApplication,
  updateApplication,
  deleteApplication,
  setSelectedApplication,
  setFilters,
  clearFilters,
  setError,
} = admissionsSlice.actions;

export default admissionsSlice.reducer;
