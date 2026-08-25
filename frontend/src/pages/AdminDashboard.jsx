import React, { useState, useEffect } from 'react';

export default function AdminDashboard() {
    const [currentTab, setCurrentTab] = useState('overview'); // overview | applications | students | mentors | finance
    const [stats, setStats] = useState({ totalRevenue: 0, totalStudents: 0, totalMentors: 0, pendingApps: 0 });
    const [mentorApplications, setMentorApplications] = useState([]);
    const [students, setStudents] = useState([]);
    const [mentors, setMentors] = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);

    // 1. Fetch seluruh data master administrasi dari backend
   useEffect(() => {
    const fetchAdminData = async () => {
        try {
            const token = localStorage.getItem('token');
            const headers = { 'Authorization': `Bearer ${token}` };
            const baseUrl = import.meta.env.VITE_API_BASE_URL;

            // Helper aman untuk memastikan respons adalah JSON
            const safeFetch = async (url) => {
                const res = await fetch(url, { headers });
                const contentType = res.headers.get("content-type");
                
                if (!contentType || !contentType.includes("application/json")) {
                    const text = await res.text();
                    throw new Error(`Server mengembalikan HTML/Bukan JSON (URL: ${url}). Cek VITE_API_BASE_URL Anda!`);
                }
                return res.json();
            };

            const [statsRes, appsRes, studentsRes, mentorsRes, txRes] = await Promise.all([
                safeFetch(`${baseUrl}/admin/stats`),
                safeFetch(`${baseUrl}/admin/mentor-applications`),
                safeFetch(`${baseUrl}/admin/students`),
                safeFetch(`${baseUrl}/admin/mentors`),
                safeFetch(`${baseUrl}/admin/transactions`)
            ]);

            setStats(statsRes);
            setMentorApplications(appsRes);
            setStudents(studentsRes);
            setMentors(mentorsRes);
            setTransactions(txRes);
        } catch (err) {
            console.error("Gagal memuat data administrasi:", err.message);
            // Anda bisa memasukkan err.message ke state error jika ada
        } finally {
            setLoading(false);
        }
    };
    fetchAdminData();
}, []);


    // 2. Logika Verifikasi Pendaftaran Mentor (Approve / Reject)
    const handleVerifyMentor = async (id, status, notes) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/admin/mentor-applications/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ status, adminNotes: notes })
            });

            if (response.ok) {
                alert(`Mentor berhasil di-${status.toLowerCase()}`);
                // Refresh data aplikasi pendaftaran di UI
                setMentorApplications(prev => prev.filter(app => app.id !== id));
            }
        } catch (error) {
            alert("Gagal memproses verifikasi mentor");
        }
    };

    if (loading) return <div className="text-center py-20 text-slate-400 font-medium">Membuka panel kontrol admin...</div>;

    return (
        <div className="flex h-screen bg-slate-900 text-slate-100 font-sans">
            
            {/* SIDEBAR NAVIGASI UTAMA ADMIN */}
            <aside className="w-64 bg-slate-950 border-r border-slate-800 flex flex-col justify-between">
                <div>
                    <div className="h-20 flex items-center px-6 border-b border-slate-800 bg-slate-950">
                        <span className="text-lg font-black tracking-wider text-blue-500">🛡️ SUPER ADMIN</span>
                    </div>
                    <nav className="p-4 space-y-1">
                        {[
                            { id: 'overview', label: 'Ringkasan Sistem', icon: '📊' },
                            { id: 'applications', label: 'Pengajuan Mentor', count: mentorApplications.length, icon: '📥' },
                            { id: 'students', label: 'Manajemen Siswa', icon: '👥' },
                            { id: 'mentors', label: 'Manajemen Mentor', icon: '👨‍🏫' },
                            { id: 'finance', label: 'Laporan Finansial', icon: '💳' }
                        ].map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setCurrentTab(tab.id)}
                                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold transition ${
                                    currentTab === tab.id ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/10' : 'text-slate-400 hover:bg-slate-900 hover:text-white'
                                }`}
                            >
                                <div className="flex items-center gap-3"><span>{tab.icon}</span> {tab.label}</div>
                                {tab.count > 0 && <span className="px-2 py-0.5 text-xs bg-red-500 text-white rounded-full font-black animate-pulse">{tab.count}</span>}
                            </button>
                        ))}
                    </nav>
                </div>
                <div className="p-4 border-t border-slate-800">
                    <button className="w-full bg-slate-900 hover:bg-red-950 hover:text-red-400 text-slate-400 text-sm font-bold py-2.5 rounded-xl transition">Keluar Panel</button>
                </div>
            </aside>

            {/* AREA UTAMA KONTEN DASHBOARD */}
            <main className="flex-1 overflow-y-auto p-6 lg:p-10">
                
                {/* TAB 1: OVERVIEW RINGKASAN METRIK PLATFORM */}
                {currentTab === 'overview' && (
                    <div>
                        <h1 className="text-3xl font-black text-white mb-8">Ringkasan Operasional Platform</h1>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800">
                                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Omset Platform (Gross)</p>
                                <h3 className="text-2xl font-black text-emerald-400 mt-2">Rp {stats.totalRevenue?.toLocaleString('id-ID')}</h3>
                            </div>
                            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800">
                                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Siswa Aktif</p>
                                <h3 className="text-2xl font-black text-white mt-2">{stats.totalStudents} Akun</h3>
                            </div>
                            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800">
                                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Mentor Terverifikasi</p>
                                <h3 className="text-2xl font-black text-white mt-2">{stats.totalMentors} Mentor</h3>
                            </div>
                            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800">
                                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Butuh Verifikasi</p>
                                <h3 className="text-2xl font-black text-amber-400 mt-2">{mentorApplications.length} Aplikasi</h3>
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB 2: HALAMAN DAFTAR PENAJUAN MENTOR (KURASI CV & LINKEDIN) */}
                {currentTab === 'applications' && (
                    <div className="bg-slate-950 rounded-2xl border border-slate-800 p-6">
                        <h2 className="text-xl font-bold text-white mb-2">Kurasi Berkas Pengajuan Kemitraan Mentor</h2>
                        <p className="text-xs text-slate-400 mb-6">Tinjau kelayakan latar belakang profesional pengajar sebelum memberikan lisensi hak akses publikasi kursus komersial.</p>
                        
                        {mentorApplications.length === 0 ? (
                            <div className="text-center py-10 text-slate-500 text-sm">Tidak ada berkas pengajuan mentor yang tertunda.</div>
                        ) : (
                            <div className="space-y-4">
                                {mentorApplications.map(app => (
                                    <div key={app.id} className="p-5 bg-slate-900 rounded-xl border border-slate-800 flex flex-col lg:flex-row justify-between lg:items-center gap-4">
                                        <div className="space-y-1">
                                            <h3 className="font-bold text-white text-base">{app.name}</h3>
                                            <p className="text-xs text-slate-400">Email: {app.email} | Keahlian: <span className="text-blue-400 font-semibold">{app.expertise}</span></p>
                                            <div className="pt-2 flex gap-4 text-xs font-medium text-slate-400">
                                                <a href={app.linkedin_url} target="_blank" rel="noreferrer" className="text-blue-400 hover:underline">🔗 Profil LinkedIn</a>
                                                <a href={app.cv_url} target="_blank" rel="noreferrer" className="text-amber-400 hover:underline">📄 Berkas Resume CV.pdf</a>
                                            </div>
                                        </div>
                                                                              <div className="flex gap-2">
                                            <button 
                                                onClick={() => handleVerifyMentor(app.id, 'APPROVED', 'Lolos kualifikasi platform')} 
                                                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2 rounded-lg transition"
                                            >
                                                Terima & Aktifkan
                                            </button>
                                            <button 
                                                onClick={() => handleVerifyMentor(app.id, 'REJECTED', 'Profil belum memenuhi kriteria minimum')} 
                                                className="bg-red-950 text-red-400 hover:bg-red-900/40 text-xs font-bold px-4 py-2 rounded-lg transition border border-red-900/40"
                                            >
                                                Tolak
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* TAB 3: MANAJEMEN SISWA */}
                {currentTab === 'students' && (
                    <div className="bg-slate-950 rounded-2xl border border-slate-800 p-6 overflow-x-auto">
                        <h2 className="text-xl font-bold text-white mb-6">Manajemen Akun Siswa</h2>
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-slate-800 text-xs text-slate-500 font-bold uppercase">
                                    <th className="p-3">ID</th>
                                    <th className="p-3">Nama</th>
                                    <th className="p-3">Email</th>
                                    <th className="p-3">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-900 text-sm text-slate-300">
                                {students.length === 0 ? (
                                    <tr><td colSpan="4" className="text-center py-6 text-slate-500">Tidak ada data siswa.</td></tr>
                                ) : (
                                    students.map(s => (
                                        <tr key={s.id} className="hover:bg-slate-900/30">
                                            <td className="p-3 font-mono text-xs text-slate-500">#{s.id}</td>
                                            <td className="p-3 font-semibold text-white">{s.name}</td>
                                            <td className="p-3">{s.email}</td>
                                            <td className="p-3"><button className="text-red-500 text-xs hover:underline">Suspend Akun</button></td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* TAB 4: MANAJEMEN MENTOR */}
                {currentTab === 'mentors' && (
                    <div className="bg-slate-950 rounded-2xl border border-slate-800 p-6 overflow-x-auto">
                        <h2 className="text-xl font-bold text-white mb-6">Manajemen Guru / Instruktur Terverifikasi</h2>
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-slate-800 text-xs text-slate-500 font-bold uppercase">
                                    <th className="p-3">ID Mentor</th>
                                    <th className="p-3">Nama Pengajar</th>
                                    <th className="p-3">Keahlian</th>
                                    <th className="p-3">Status Sistem</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-900 text-sm text-slate-300">
                                {mentors.length === 0 ? (
                                    <tr><td colSpan="4" className="text-center py-6 text-slate-500">Tidak ada data mentor terverifikasi.</td></tr>
                                ) : (
                                    mentors.map(m => (
                                        <tr key={m.id} className="hover:bg-slate-900/30">
                                            <td className="p-3 font-mono text-xs text-slate-500">#{m.id}</td>
                                            <td className="p-3 font-semibold text-white">{m.name}</td>
                                            <td className="p-3 text-blue-400">{m.expertise}</td>
                                            <td className="p-3"><span className="px-2 py-0.5 text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-md">VERIFIED</span></td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* TAB 5: LAPORAN FINANSIAL AUDIT MIDTRANS */}
                {currentTab === 'finance' && (
                    <div className="bg-slate-950 rounded-2xl border border-slate-800 p-6 overflow-x-auto">
                        <h2 className="text-xl font-bold text-white mb-6">Rekapitulasi Jurnal Transaksi Masuk (Midtrans Settlement)</h2>
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-slate-800 text-xs text-slate-500 font-bold uppercase">
                                    <th className="p-3">Order ID</th>
                                    <th className="p-3">Siswa</th>
                                    <th className="p-3">Nominal Transaksi</th>
                                    <th className="p-3">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-900 text-sm text-slate-300">
                                {transactions.length === 0 ? (
                                    <tr><td colSpan="4" className="text-center py-6 text-slate-500">Belum ada riwayat transaksi keuangan.</td></tr>
                                ) : (
                                    transactions.map(tx => (
                                        <tr key={tx.id} className="hover:bg-slate-900/30">
                                            <td className="p-3 font-mono text-xs text-white font-bold">{tx.id}</td>
                                            <td className="p-3">{tx.student_name}</td>
                                            <td className="p-3 font-mono text-emerald-400">Rp {tx.amount?.toLocaleString('id-ID')}</td>
                                            <td className="p-3"><span className="px-2 py-0.5 text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-md">{tx.status}</span></td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}

            </main>
        </div>
    );
}
