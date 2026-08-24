import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

export default function ProtectedRoute({ allowedRoles }) {
    // 1. Ambil data user dari localStorage
    const token = localStorage.getItem('token');
    const userJson = localStorage.getItem('user');
    
    if (!token || !userJson) {
        // Jika belum login, tendang ke halaman login utama
        return <Navigate to="/login" replace />;
    }

    const user = JSON.parse(userJson);

    // 2. Cek apakah Role user terdaftar di dalam array role yang diizinkan
    if (allowedRoles && !allowedRoles.includes(user.role)) {
        // Jika role tidak sesuai (misal Student coba masuk ke Admin), lempar ke halaman unauthorized
        return <Navigate to="/unauthorized" replace />;
    }

    // 3. Jika lolos validasi, tampilkan komponen anak (Dashboard terkait)
    return <Outlet />;
}
