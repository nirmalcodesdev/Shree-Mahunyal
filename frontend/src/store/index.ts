import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import uiReducer from './slices/uiSlice';
import noticesReducer from './slices/noticesSlice';
import studentsReducer from './slices/studentsSlice';
import resultsReducer from './slices/resultsSlice';
import resultScheduleReducer from './slices/resultScheduleSlice';
import libraryReducer from './slices/librarySlice';
import admissionsReducer from './slices/admissionsSlice';
import eventsReducer from './slices/eventsSlice';
import galleryReducer from './slices/gallerySlice';
import facultyReducer from './slices/facultySlice';
import downloadsReducer from './slices/downloadsSlice';
import feesReducer from './slices/feesSlice';
import attendanceReducer from './slices/attendanceSlice';
import assignmentsReducer from './slices/assignmentsSlice';
import examsReducer from './slices/examsSlice';
import teachersReducer from './slices/teachersSlice';
import dashboardReducer from './slices/dashboardSlice';
import settingsReducer from './slices/settingsSlice';
import contactsReducer from './slices/contactsSlice';
import notificationsReducer from './slices/notificationsSlice';

export const store = configureStore({
  reducer: {
    // Core slices
    auth: authReducer,
    ui: uiReducer,
    dashboard: dashboardReducer,
    settings: settingsReducer,
    notifications: notificationsReducer,
    
    // Public pages data
    notices: noticesReducer,
    events: eventsReducer,
    gallery: galleryReducer,
    faculty: facultyReducer,
    downloads: downloadsReducer,
    contacts: contactsReducer,
    
    // Admin portal data
    students: studentsReducer,
    teachers: teachersReducer,
    admissions: admissionsReducer,
    library: libraryReducer,
    fees: feesReducer,
    attendance: attendanceReducer,
    results: resultsReducer,
    resultSchedule: resultScheduleReducer,
    
    // Student portal data
    assignments: assignmentsReducer,
    exams: examsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
