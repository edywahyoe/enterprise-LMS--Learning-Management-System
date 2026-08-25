import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import StudentDashboard from './pages/StudentDashboard';
import MentorDashboard from './pages/MentorDashboard';
import AdminDashboard from './pages/AdminDashboard';
import RegisterStudent from './pages/RegisterStudent';
import RegisterMentor from './pages/RegisterMentor';
import CourseCatalog from './pages/CourseCatalog';
import Login from './pages/Login';
import LandingPage from './pages/LandingPage';
import tailwindConfig from '../tailwind.config';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/courses" element={<CourseCatalog />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register/student" element={<RegisterStudent />} />
        <Route path="/register/mentor" element={<RegisterMentor />} />
        
        {/* rute terproteksi untuk siswa */}
        <Route element={<ProtectedRoute allowedRoles={['STUDENT', 'INSTRUCTOR', 'ADMIN']} />}>
          <Route path="/dashboard" element={<StudentDashboard />} />
        </Route>

        {/* rute terproteksi khusus mentor/instructor */}
        <Route element={<ProtectedRoute allowedRoles={['INSTRUCTOR']} />}>
          <Route path="/mentor/dashboard" element={<MentorDashboard />} />
        </Route>

        {/* rute terproteksi khusus admin */}
        <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
