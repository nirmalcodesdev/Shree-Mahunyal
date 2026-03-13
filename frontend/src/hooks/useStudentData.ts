import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import api from '@/utils/api';
import { Student } from '@/types';

/**
 * Hook to fetch complete student data from backend
 * Uses studentId from JWT token to fetch full student record
 */
export const useStudentData = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const [student, setStudent] = useState<Student | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStudentData = async () => {
      console.log('🔵 [useStudentData] Starting fetch...');
      console.log('🔵 [useStudentData] user:', user);
      console.log('🔵 [useStudentData] user.studentId:', user?.studentId);
      
      if (!user?.studentId) {
        console.log('❌ [useStudentData] No studentId found in user object!');
        setIsLoading(false);
        setError('Student ID not found in your account. Please contact administration.');
        return;
      }

      try {
        setIsLoading(true);
        setError(null);

        console.log('🔵 [useStudentData] Fetching with studentId:', user.studentId);
        
        // Fetch student by studentId
        const response: any = await api.get('/students', {
          params: {
            studentId: user.studentId,
            limit: 1,
          },
        });

        console.log('🔵 [useStudentData] API Response:', response);
        console.log('🔵 [useStudentData] response.success:', response.success);
        console.log('🔵 [useStudentData] response.data:', response.data);

        // Handle paginated response structure
        // Backend sends: {success: true, data: {data: [...], meta: {...}}}
        // Extract the actual students array from the nested structure
        const students = response.data?.data || response.data || [];
        
        console.log('🔵 [useStudentData] Extracted students array:', students);
        console.log('🔵 [useStudentData] Students length:', students.length);

        if (response.success && Array.isArray(students) && students.length > 0) {
          console.log('✅ [useStudentData] Student data found!', students[0]);
          setStudent(students[0]);
        } else {
          console.log('❌ [useStudentData] No student data found');
          console.log('❌ [useStudentData] response.data structure:', response.data);
          setError('Student data not found');
        }
      } catch (err: any) {
        console.error('❌ [useStudentData] Error fetching student data:', err);
        console.error('❌ [useStudentData] Error response:', err.response);
        
        // Handle different error types
        let errorMessage = 'Failed to fetch student data';
        
        if (err.response?.status === 429) {
          errorMessage = 'Too many requests. Please wait a moment and refresh the page.';
        } else if (err.response?.status === 401) {
          errorMessage = 'Session expired. Please login again.';
        } else if (err.response?.status === 403) {
          errorMessage = 'Access denied. You do not have permission to view this data.';
        } else if (err.response?.status === 404) {
          errorMessage = 'Student data not found. Please contact administration.';
        } else if (err.response?.status >= 500) {
          errorMessage = 'Server error. Please try again later.';
        } else if (err.response?.data?.message) {
          errorMessage = err.response.data.message;
        } else if (!navigator.onLine) {
          errorMessage = 'No internet connection. Please check your network.';
        }
        
        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStudentData();
  }, [user?.studentId]);

  const refetch = () => {
    if (user?.studentId) {
      setIsLoading(true);
      setError(null);
      // Re-trigger the effect by forcing a re-render
      setStudent(null);
    }
  };

  return { student, isLoading, error, refetch };
};

/**
 * Hook to get merged user and student data
 * Combines JWT user data with full student data from backend
 */
export const useCompleteStudentProfile = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const { student, isLoading, error, refetch } = useStudentData();

  // Merge user data (from JWT) with student data (from DB)
  const completeProfile = student ? {
    ...student,
    // Ensure JWT data takes precedence for consistency
    email: user?.email || student.email,
    name: user?.name || student.name,
  } : null;

  return {
    profile: completeProfile,
    user, // Original user from JWT
    student, // Full student data from DB
    isLoading,
    error,
    refetch,
  };
};
