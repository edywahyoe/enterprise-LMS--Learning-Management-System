import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function CourseCatalog() {
    const navigate = useNavigate();
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState(null);

    useEffect(() => {
        // Ambil semua data kursus yang dipasarkan oleh mentor
        fetch(`${import.meta.env.VITE_API_BASE_URL}/courses`)
            .then(res => res.json())
            .then(data => {
                setCourses(data);
                setLoading(false);
            })
            .catch(err => console.error("Gagal memuat katalog:", err));
    }, []);

    const handleBuyCourse = async (courseId) => {
        const token = localStorage.getItem('token');
        if (!token) {
            alert("Silakan masuk (login) terlebih dahulu untuk membeli kursus!");
            navigate('/login');
            return;
        }

        setProcessingId(courseId);
        try {
            // 1. Panggil backend untuk mendapatkan snap_token Midtrans
            const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/payments/checkout`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ courseId })
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.message || "Gagal checkout");

            // 2. Triger Pop-up Snap Midtrans menggunakan window.snap.pay
            window.snap.pay(data.token, {
                onSuccess: function (result) {
                    alert("Pembayaran Berhasil! Silakan cek dashboard belajar Anda.");
                    navigate('/dashboard'); // Alihkan ke Dashboard Student
                },
                onPending: function (result) {
                    alert("Menunggu pembayaran Anda diselesaikan.");
                },
                onError: function (result) {
                    alert("Pembayaran gagal, silakan coba lagi.");
                },
                onClose: function () {
                    alert('Anda menutup halaman pembayaran.');
                }
            });

        } catch (error) {
            alert(error.message);
        } finally {
            setProcessingId(null);
        }
    };

    if (loading) return <div className="min-h-screen bg-slate-900 text-slate-400 flex items-center justify-center">Memuat Katalog E-Course...</div>;

    return (
        <div className="min-h-screen bg-slate-900 text-slate-100 font-sans">
            {/* Header Mini Navigasi */}
            <div className="max-w-7xl mx-auto px-4 py-6 border-b border-slate-800 flex justify-between items-center">
                <h1 className="text-xl font-black text-blue-500 cursor-pointer" onClick={() => navigate('/')}>🛡️ LMS.ACADEMY</h1>
                <button onClick={() => navigate('/dashboard')} className="text-xs font-bold bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-xl transition">🔑 Ke Ruang Belajar Saya</button>
            </div>

            {/* Konten Utama Katalog */}
            <div className="max-w-7xl mx-auto px-4 py-12">
                <div className="mb-10 text-center md:text-left">
                    <h2 className="text-3xl font-black text-white">Katalog Kursus Tersedia</h2>
                    <p className="text-sm text-slate-400 mt-2">Investasikan waktu Anda untuk mempelajari keahlian enterprise terbaru.</p>
                </div>

                {courses.length === 0 ? (
                    <div className="text-center py-20 bg-slate-950 rounded-2xl border border-slate-800 text-slate-500">Belum ada kelas yang dipasarkan oleh mentor saat ini.</div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {courses.map(course => (
                            <div key={course.id} className="bg-slate-950 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between hover:border-slate-700 transition">
                                <div>
                                    <span className="text-[10px] bg-blue-500/10 text-blue-400 px-2 py-1 rounded-md font-bold uppercase tracking-wider">Premium E-Course</span>
                                    <h3 className="text-xl font-bold text-white mt-3 mb-2">{course.title}</h3>
                                    <p className="text-sm text-slate-400 leading-relaxed line-clamp-3">{course.description || "Tidak ada deskripsi kelas."}</p>
                                </div>
                                <div className="mt-6 pt-6 border-t border-slate-900">
                                    <div className="flex justify-between items-center mb-4">
                                        <span className="text-xs text-slate-500 font-medium">Investasi Kelas:</span>
                                        <span className="text-xl font-black text-emerald-400">Rp {parseInt(course.price).toLocaleString('id-ID')}</span>
                                    </div>
                                    <button 
                                        onClick={() => handleBuyCourse(course.id)}
                                        disabled={processingId === course.id}
                                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition text-sm shadow-md disabled:opacity-50"
                                    >
                                        {processingId === course.id ? "Memproses..." : "Beli Kursus Lewat Midtrans"}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
