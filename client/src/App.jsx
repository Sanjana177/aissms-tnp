import { Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';
import PublicLayout from './layouts/PublicLayout';
import AnnouncementsFeed from './pages/student/Announcements';
import StudentApplications from './pages/student/Applications';
import DriveDetail from './pages/student/DriveDetail';
import StudentDrives from './pages/student/Drives';
import StudentOverview from './pages/student/Overview';
import PlacementStatus from './pages/student/PlacementStatus';
import Profile from './pages/student/Profile';
import Announcements from './pages/staff/Announcements';
import Applications from './pages/staff/Applications';
import Companies from './pages/staff/Companies';
import Drives from './pages/staff/Drives';
import StaffOverview from './pages/staff/Overview';
import Reports from './pages/staff/Reports';
import Students from './pages/staff/Students';
import Tpos from './pages/staff/Tpos';
import About from './pages/public/About';
import Home from './pages/public/Home';
import Login from './pages/public/Login';
import NotFound from './pages/public/NotFound';
import Recruiters from './pages/public/Recruiters';
import Register from './pages/public/Register';
import Statistics from './pages/public/Statistics';

const dashboardFor = (role) => (
  <ProtectedRoute role={role}>
    <DashboardLayout />
  </ProtectedRoute>
);

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="statistics" element={<Statistics />} />
        <Route path="recruiters" element={<Recruiters />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Admin and TPO share these pages. Each page shows the actions that the role may use. */}
      <Route path="admin" element={dashboardFor('admin')}>
        <Route index element={<StaffOverview />} />
        <Route path="students" element={<Students />} />
        <Route path="tpos" element={<Tpos />} />
        <Route path="companies" element={<Companies />} />
        <Route path="drives" element={<Drives />} />
        <Route path="applications" element={<Applications />} />
        <Route path="announcements" element={<Announcements />} />
        <Route path="reports" element={<Reports />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route path="tpo" element={dashboardFor('tpo')}>
        <Route index element={<StaffOverview />} />
        <Route path="students" element={<Students />} />
        <Route path="companies" element={<Companies />} />
        <Route path="drives" element={<Drives />} />
        <Route path="applications" element={<Applications />} />
        <Route path="announcements" element={<Announcements />} />
        <Route path="statistics" element={<Reports />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route path="student" element={dashboardFor('student')}>
        <Route index element={<StudentOverview />} />
        <Route path="profile" element={<Profile />} />
        <Route path="drives" element={<StudentDrives />} />
        <Route path="drives/:id" element={<DriveDetail />} />
        <Route path="applications" element={<StudentApplications />} />
        <Route path="announcements" element={<AnnouncementsFeed />} />
        <Route path="status" element={<PlacementStatus />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
