import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import StudentDashboard from './pages/StudentDashboard';
import MentorDashboard from './pages/MentorDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Login from './pages/Login';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        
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
