import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import GoogleLoginButton from '../components/GoogleLoginButton';

export default function RegisterStudent() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ name: '', email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...formData, role: 'STUDENT' })
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Gagal mendaftar');

            alert('Registrasi berhasil! Silakan masuk ke akun Anda.');
            navigate('/login');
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
                    <h2 className="text-3xl font-black text-white">Mulai Belajar Sekarang</h2>
                    <p className="mt-2 text-sm text-slate-400">Daftar gratis dan akses ratusan materi terproteksi.</p>
                </div>

                {error && (
                    <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-xl text-center">
                        {error}
                    </div>
                )}

                <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
                    <div>
                        <label className="text-xs font-semibold text-slate-400 uppercase">Nama Lengkap</label>
                        <input name="name" type="text" required onChange={handleChange} className="mt-1 block w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white focus:ring-2 focus:ring-blue-500 focus:outline-none" placeholder="Budi Santoso" />
                    </div>
                    <div>
                        <label className="text-xs font-semibold text-slate-400 uppercase">Email</label>
                        <input name="email" type="email" required onChange={handleChange} className="mt-1 block w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white focus:ring-2 focus:ring-blue-500 focus:outline-none" placeholder="budi@example.com" />
                    </div>
                    <div>
                        <label className="text-xs font-semibold text-slate-400 uppercase">Password</label>
                        <input name="password" type="password" required onChange={handleChange} className="mt-1 block w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white focus:ring-2 focus:ring-blue-500 focus:outline-none" placeholder="••••••••" />
                    </div>

                    <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-xl transition duration-200 disabled:opacity-50 shadow-lg shadow-blue-600/20">
                        {loading ? 'Memproses...' : 'Daftar Sebagai Siswa'}
                    </button>
                </form>

                <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-800"></div></div>
                    <div className="relative flex justify-center text-xs uppercase"><span className="px-2 bg-slate-950 text-slate-500">Atau daftar lewat</span></div>
                </div>

                {/* Integrasi Google OAuth Button */}
                <GoogleLoginButton />

                <p className="text-center text-xs text-slate-400 mt-4">
                    Sudah punya akun? <button onClick={() => navigate('/login')} className="text-blue-400 hover:underline font-semibold">Masuk di sini</button>
                </p>
            </div>
        </div>
    );
}
