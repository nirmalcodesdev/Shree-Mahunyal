import { Provider } from 'react-redux';
import { store } from '@/store';
import { Toaster } from '@/components/ui/toaster';
import { Toaster as Sonner } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { RequireAdmin, RequireStudent } from '@/components/auth/RequireAuth';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { LanguagePrompt } from '@/components/LanguagePrompt';
import { ScrollToTop } from '@/components/ScrollToTop';

// Public Pages
import HomePage from '@/pages/HomePage';
import LoginPage from '@/pages/LoginPage';
import ForgotPasswordPage from '@/pages/ForgotPasswordPage';
import ResetPasswordPage from '@/pages/ResetPasswordPage';
import UnauthorizedPage from '@/pages/UnauthorizedPage';
import NotFound from '@/pages/NotFound';
import AboutPage from '@/pages/public/AboutPage';
import AcademicsPage from '@/pages/public/AcademicsPage';
import CurriculumPage from '@/pages/public/CurriculumPage';
import CoursesPage from '@/pages/public/CoursesPage';
import FacilitiesPage from '@/pages/public/FacilitiesPage';
import NoticesPage from '@/pages/public/NoticesPage';
import AdmissionsPage from '@/pages/public/AdmissionsPage';
import ApplyAdmissionPage from '@/pages/public/ApplyAdmissionPage';
import ContactPage from '@/pages/public/ContactPage';
import GalleryPage from '@/pages/public/GalleryPage';
import EventsPage from '@/pages/public/EventsPage';
import FacultyPage from '@/pages/public/FacultyPage';
import DownloadsPage from '@/pages/public/DownloadsPage';

// Student Pages
import StudentDashboard from '@/pages/student/StudentDashboard';
import StudentLibrary from '@/pages/student/StudentLibrary';
import StudentResults from '@/pages/student/StudentResults';
import StudentResultSchedule from '@/pages/student/StudentResultSchedule';
import StudentProfile from '@/pages/student/StudentProfile';
import StudentChangePassword from '@/pages/student/StudentChangePassword';
import StudentFees from '@/pages/student/StudentFees';
import StudentAttendance from '@/pages/student/StudentAttendance';
import StudentAssignments from '@/pages/student/StudentAssignments';
import StudentExams from '@/pages/student/StudentExams';

// Admin Pages
import AdminDashboard from '@/pages/admin/AdminDashboard';
import AdminStudents from '@/pages/admin/AdminStudents';
import AdminNotices from '@/pages/admin/AdminNotices';
import AdminResults from '@/pages/admin/AdminResults';
import AdminResultSchedule from '@/pages/admin/AdminExamSchedule';
import AdminLibrary from '@/pages/admin/AdminLibrary';
import AdminAdmissions from '@/pages/admin/AdminAdmissions';
import AdminSettings from '@/pages/admin/AdminSettings';
import AdminChangePassword from '@/pages/admin/AdminChangePassword';
import AdminPromotion from '@/pages/admin/AdminPromotion';
import AdminFees from '@/pages/admin/AdminFees';
import AdminAttendance from '@/pages/admin/AdminAttendance';
import AdminTeachers from '@/pages/admin/AdminTeachers';
import AdminReports from '@/pages/admin/AdminReports';
import AdminGallery from '@/pages/admin/AdminGallery';
import AdminEvents from '@/pages/admin/AdminEvents';
import AdminContacts from '@/pages/admin/AdminContacts';
import AdminExamSchedule from '@/pages/admin/AdminExamSchedule';

const queryClient = new QueryClient();

const App = () => (
  <Provider store={store}>
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <LanguagePrompt />
          <BrowserRouter>
            <ScrollToTop />
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/academics" element={<AcademicsPage />} />
              <Route path="/academics/curriculum" element={<CurriculumPage />} />
              <Route path="/academics/courses" element={<CoursesPage />} />
              <Route path="/academics/facilities" element={<FacilitiesPage />} />
              <Route path="/academics/faculty" element={<FacultyPage />} />
              <Route path="/notices" element={<NoticesPage />} />
              <Route path="/admissions" element={<AdmissionsPage />} />
              <Route path="/admissions/apply" element={<ApplyAdmissionPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/gallery" element={<GalleryPage />} />
              <Route path="/events" element={<EventsPage />} />
              <Route path="/downloads" element={<DownloadsPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/unauthorized" element={<UnauthorizedPage />} />

              {/* Student Routes */}
              <Route path="/student" element={<RequireStudent><StudentDashboard /></RequireStudent>} />
              <Route path="/student/library" element={<RequireStudent><StudentLibrary /></RequireStudent>} />
              <Route path="/student/results" element={<RequireStudent><StudentResults /></RequireStudent>} />
              <Route path="/student/result-schedule" element={<RequireStudent><StudentResultSchedule /></RequireStudent>} />
              <Route path="/student/profile" element={<RequireStudent><StudentProfile /></RequireStudent>} />
              <Route path="/student/change-password" element={<RequireStudent><StudentChangePassword /></RequireStudent>} />
              {/* <Route path="/student/fees" element={<RequireStudent><StudentFees /></RequireStudent>} /> */}
              <Route path="/student/attendance" element={<RequireStudent><StudentAttendance /></RequireStudent>} />
              <Route path="/student/assignments" element={<RequireStudent><StudentAssignments /></RequireStudent>} />
              <Route path="/student/exams" element={<RequireStudent><StudentExams /></RequireStudent>} />

              {/* Admin Routes */}
              <Route path="/admin" element={<RequireAdmin><AdminDashboard /></RequireAdmin>} />
              <Route path="/admin/students" element={<RequireAdmin><AdminStudents /></RequireAdmin>} />
              <Route path="/admin/results" element={<RequireAdmin><AdminResults /></RequireAdmin>} />
              {/* <Route path="/admin/result-schedules" element={<RequireAdmin><AdminResultSchedule /></RequireAdmin>} /> */}
              <Route path="/admin/notices" element={<RequireAdmin><AdminNotices /></RequireAdmin>} />
              <Route path="/admin/library" element={<RequireAdmin><AdminLibrary /></RequireAdmin>} />
              <Route path="/admin/admissions" element={<RequireAdmin><AdminAdmissions /></RequireAdmin>} />
              <Route path="/admin/promotion" element={<RequireAdmin><AdminPromotion /></RequireAdmin>} />
              {/* <Route path="/admin/fees" element={<RequireAdmin><AdminFees /></RequireAdmin>} /> */}
              <Route path="/admin/attendance" element={<RequireAdmin><AdminAttendance /></RequireAdmin>} />
              <Route path="/admin/teachers" element={<RequireAdmin><AdminTeachers /></RequireAdmin>} />
              <Route path="/admin/reports" element={<RequireAdmin><AdminReports /></RequireAdmin>} />
              <Route path="/admin/gallery" element={<RequireAdmin><AdminGallery /></RequireAdmin>} />
              <Route path="/admin/events" element={<RequireAdmin><AdminEvents /></RequireAdmin>} />
              <Route path="/admin/contacts" element={<RequireAdmin><AdminContacts /></RequireAdmin>} />
              <Route path="/admin/exam-schedules" element={<RequireAdmin><AdminExamSchedule /></RequireAdmin>} />
              <Route path="/admin/settings" element={<RequireAdmin><AdminSettings /></RequireAdmin>} />
              <Route path="/admin/change-password" element={<RequireAdmin><AdminChangePassword /></RequireAdmin>} />

              {/* Catch-all */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </LanguageProvider>
    </QueryClientProvider>
  </Provider>
);

export default App;
