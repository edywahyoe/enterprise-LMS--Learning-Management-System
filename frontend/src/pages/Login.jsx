import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import GoogleLoginButton from '../components/GoogleLoginButton';

export default function Login() {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleLocalLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Kredensial salah');

            // Simpan token aplikasi internal
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));

            alert(`Selamat datang kembali, ${data.user.name}!`);
            
            // Redirect berdasarkan Role
            if (data.user.role === 'ADMIN') navigate('/admin/dashboard');
            else if (data.user.role === 'INSTRUCTOR') navigate('/mentor/dashboard');
            else navigate('/dashboard');

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-900 px-4 py-12 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8 bg-slate-950 p-8 rounded-2xl border border-slate-800 shadow-xl">
                
                <div className="text-center">
                    <h2 className="text-3xl font-black text-white">Masuk ke LMS Platform</h2>
                    <p className="mt-2 text-sm text-slate-400">Silakan masuk untuk melanjutkan pembelajaran Anda.</p>
                </div>

                {error && (
                    <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-xl text-center">
                        {error}
                    </div>
                )}

                {/* Form Login Lokal */}
                <form className="mt-6 space-y-4" onSubmit={handleLocalLogin}>
                    <div>
                        <label className="text-xs font-semibold text-slate-400 uppercase">Email</label>
                        <input
                            type="email"
                            required
                            className="mt-1 block w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
                            placeholder="budi@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                    <div>
                        <div className="flex justify-between items-center">
                            <label className="text-xs font-semibold text-slate-400 uppercase">Password</label>
                            {/* LINK LUPA PASSWORD */}
                            <Link 
                                to="/forgot-password" 
                                className="text-xs text-blue-400 hover:underline font-medium"
                            >
                                Lupa Password?
                            </Link>
                        </div>
                        <input
                            type="password"
                            required
                            className="mt-1 block w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>

                    <button 
                        type="submit" 
                        disabled={loading}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-xl transition duration-200 disabled:opacity-50 shadow-lg shadow-blue-600/20 text-sm"
                    >
                        {loading ? "Memverifikasi..." : "Masuk dengan Email"}
                    </button>
                </form>

                {/* Divider */}
                <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-slate-800"></div>
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                        <span className="px-2 bg-slate-950 text-slate-500">Atau masuk lewat</span>
                    </div>
                </div>

                {/* Integrasi Google OAuth */}
                <GoogleLoginButton />

                {/* LINK REGISTRASI SEGMENTASI SISWA & MENTOR */}
                <div className="mt-6 pt-4 border-t border-slate-900 text-center space-y-2">
                    <p className="text-xs text-slate-400">
                        Belum punya akun siswa?{' '}
                        <Link to="/register/student" className="text-blue-400 hover:underline font-bold">
                            Daftar Belajar Gratis
                        </Link>
                    </p>
                    <p className="text-xs text-slate-400">
                        Ingin mengajar & menjual kelas?{' '}
                        <Link to="/register/mentor" className="text-emerald-400 hover:underline font-bold">
                            Gabung Sebagai Mentor
                        </Link>
                    </p>
                </div>

            </div>
        </div>
    );
}
