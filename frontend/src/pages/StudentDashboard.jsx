import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function StudentDashboard() {
    const navigate = useNavigate();
    const [myCourses, setMyCourses] = useState([]);
    const [selectedCourse, setSelectedCourse] = useState(null);
    const [activeTab, setActiveTab] = useState('video'); // video | ebook | certificate
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCourses = async () => {
            try {
                const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/student/enrolled-courses`, {
                    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
                });
                const data = await response.json();
                setMyCourses(data);
                if (data.length > 0) setSelectedCourse(data[0]);
            } catch (error) {
                console.error("Gagal memuat kelas:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchCourses();
    }, []);

    const handleLogout = () => {
        localStorage.clear();
        navigate('/login');
    };

    if (loading) return <div className="min-h-screen bg-slate-900 flex items-center justify-center text-slate-400">Memuat Ruang Belajar...</div>;

   // frontend/src/pages/StudentDashboard.jsx

return (
    <div className="flex h-screen bg-slate-900 text-slate-100 font-sans">
        {/* SIDEBAR DAFTAR KELAS (Biarkan kode sebelumnya) */}
        <aside className="w-80 bg-slate-950 border-r border-slate-800 flex flex-col justify-between">
            <div>
                <div className="p-6 border-b border-slate-800">
                    <h2 className="text-lg font-black tracking-wide text-blue-500">🎓 KELAS SAYA</h2>
                </div>
                <div className="p-3 space-y-2 overflow-y-auto">
                    {myCourses.map(course => (
                        <button
                            key={course.id}
                            onClick={() => setSelectedCourse(course)}
                            className={`w-full text-left p-4 rounded-xl border ${
                                selectedCourse?.id === course.id ? 'bg-blue-600/10 border-blue-500' : 'border-slate-800'
                            }`}
                        >
                            {course.title}
                        </button>
                    ))}
                </div>
            </div>
            <div className="p-4 border-t border-slate-800">
                <button onClick={() => { localStorage.clear(); navigate('/login'); }} className="w-full py-2.5 bg-slate-900 text-slate-400 text-xs font-bold rounded-xl">Keluar Akun</button>
            </div>
        </aside>

        {/* AREA UTAMA KONTEN (MODIFIKASI BAGIAN INI) */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-10 flex flex-col">
            {myCourses.length === 0 ? (
                // TAMPILAN JIKA SISWA BARU BELUM BELI KURSUS APA PUN
                <div className="m-auto text-center max-w-md p-8 bg-slate-950 rounded-2xl border border-slate-800 shadow-2xl">
                    <div className="text-5xl mb-4">🚀</div>
                    <h2 className="text-2xl font-black text-white mb-2">Selamat Datang di Akademi!</h2>
                    <p className="text-sm text-slate-400 mb-6 leading-relaxed">
                        Anda belum terdaftar di kelas apa pun saat ini. Mari mulai investasi ilmu dengan memilih e-course terbaik di katalog kami.
                    </p>
                    <button 
                        onClick={() => navigate('/courses')} 
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-xl text-sm shadow-lg shadow-blue-600/20 transition duration-200"
                    >
                        🛍️ Jelajahi Katalog & Beli Kursus
                    </button>
                </div>
            ) : selectedCourse ? (
                // TAMPILAN JIKA SISWA SUDAH MEMILIH KELAS YANG SUDAH DIBELI (Biarkan kode sebelumnya)
                <div>
                    <h1 className="text-2xl font-bold mb-4">{selectedCourse.title}</h1>
                    {/* ... sisa kode tab video/ebook/sertifikat Anda sebelumnya ... */}
                </div>
            ) : (
                <div className="m-auto text-slate-500 text-sm">Silakan klik salah satu kelas di sidebar untuk mulai belajar.</div>
            )}
        </main>
    </div>
);
}
