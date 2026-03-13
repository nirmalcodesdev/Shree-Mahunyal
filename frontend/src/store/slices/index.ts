// Export all slice reducers for easy import
export { default as authReducer } from './authSlice';
export { default as uiReducer } from './uiSlice';
export { default as dashboardReducer } from './dashboardSlice';
export { default as noticesReducer } from './noticesSlice';
export { default as studentsReducer } from './studentsSlice';
export { default as resultsReducer } from './resultsSlice';
export { default as libraryReducer } from './librarySlice';
export { default as admissionsReducer } from './admissionsSlice';
export { default as eventsReducer } from './eventsSlice';
export { default as galleryReducer } from './gallerySlice';
export { default as facultyReducer } from './facultySlice';
export { default as downloadsReducer } from './downloadsSlice';
export { default as feesReducer } from './feesSlice';
export { default as attendanceReducer } from './attendanceSlice';
export { default as assignmentsReducer } from './assignmentsSlice';
export { default as examsReducer } from './examsSlice';
export { default as teachersReducer } from './teachersSlice';
export { default as settingsReducer } from './settingsSlice';
export { default as contactsReducer } from './contactsSlice';
export { default as notificationsReducer } from './notificationsSlice';

// Note: Import actions directly from individual slice files to avoid naming conflicts
// Example: import { setStudents, addStudent } from '@/store/slices/studentsSlice';
