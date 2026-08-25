import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function RegisterMentor() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ name: '', email: '', password: '', expertise: '', linkedinUrl: '' });
    const [cvFile, setCvFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e) => {
        setCvFile(e.target.files[0]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        // Gunakan FormData karena mengirimkan berkas fisik (file upload)
        const dataPayload = new FormData();
        dataPayload.append('name', formData.name);
        dataPayload.append('email', formData.email);
        dataPayload.append('password', formData.password);
        dataPayload.append('expertise', formData.expertise);
        dataPayload.append('linkedin_url', formData.linkedinUrl);
        dataPayload.append('role', 'INSTRUCTOR');
        if (cvFile) dataPayload.append('cv_portfolio', cvFile);

        try {
           const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/auth/register/mentor`, {
            method: 'POST',
            body: dataPayload // Tetap biarkan dataPayload FormData Anda di sini
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Gagal mendaftar sebagai mentor');

            alert('Pendaftaran berhasil! Akun Anda sedang ditinjau oleh Admin (Maksimal 2x24 Jam).');
            navigate('/login');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-900 px-4 py-12 sm:px-6 lg:px-8">
            <div className="max-w-lg w-full space-y-8 bg-slate-950 p-8 rounded-2xl border border-slate-800 shadow-xl">
                <div className="text-center">
                    <h2 className="text-3xl font-black text-white">Gabung Sebagai Mentor</h2>
                    <p className="mt-2 text-sm text-slate-400">Salurkan ilmu Anda, bangun akademi mandiri, dan dapatkan bagi hasil hingga 80%.</p>
                </div>

                {error && (
                    <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-xl text-center">
                        {error}
                    </div>
                )}

                <form className="mt-6 space-y-4" onSubmit={handleSubmit} encType="multipart/form-data">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="text-xs font-semibold text-slate-400 uppercase">Nama Lengkap & Gelar</label>
                            <input name="name" type="text" required onChange={handleChange} className="mt-1 block w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" placeholder="Dr. Ir. Eko Wijaya" />
                        </div>
                        <div>
                            <label className="text-xs font-semibold text-slate-400 uppercase">Bidang Keahlian / Silabus</label>
                            <input name="expertise" type="text" required onChange={handleChange} className="mt-1 block w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" placeholder="Data Science / DevOps" />
                        </div>
                    </div>

                    <div>
                        <label className="text-xs font-semibold text-slate-400 uppercase">Email Resmi Pengajar</label>
                        <input name="email" type="email" required onChange={handleChange} className="mt-1 block w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" placeholder="eko.wijaya@akademi.com" />
                    </div>

                    <div>
                        <label className="text-xs font-semibold text-slate-400 uppercase">Password Akun</label>
                        <input name="password" type="password" required onChange={handleChange} className="mt-1 block w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" placeholder="••••••••" />
                    </div>

                    <div>
                        <label className="text-xs font-semibold text-slate-400 uppercase">Tautan Profil LinkedIn</label>
                        <input name="linkedinUrl" type="url" required onChange={handleChange} className="mt-1 block w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" placeholder="https://linkedin.com" />
                    </div>

                    <div>
                        <label className="text-xs font-semibold text-slate-400 uppercase">Unggah CV / Portofolio Mengajar (PDF/JPG)</label>
                        <div className="mt-1 flex items-center justify-center px-6 pt-4 pb-4 border-2 border-slate-800 border-dashed rounded-xl bg-slate-900 hover:border-slate-700 transition">
                            <div className="space-y-1 text-center">
                                <span className="text-xs text-slate-400 block mb-1">
                                    {cvFile ? `File terpilih: ${cvFile.name}` : 'Pilih file resume Anda'}
                                </span>
                                <input type="file" required accept=".pdf,.jpg,.jpeg,.png" onChange={handleFileChange} className="text-xs text-slate-500 file:mr-4 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700 cursor-pointer" />
                            </div>
                        </div>
                    </div>

                    <button type="submit" disabled={loading} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-xl transition duration-200 disabled:opacity-50 shadow-lg shadow-emerald-600/20 mt-2">
                        {loading ? 'Mengunggah Data...' : 'Ajukan Kemitraan Mentor'}
                    </button>
                </form>

                <p className="text-center text-xs text-slate-400 mt-2">
                    Kembali ke halaman utama? <button onClick={() => navigate('/')} className="text-emerald-400 hover:underline font-semibold">Klik di sini</button>
                </p>
            </div>
        </div>
    );
}
