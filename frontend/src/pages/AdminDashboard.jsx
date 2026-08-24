import React, { useState } from 'react';

export default function AdminDashboard() {
    const [currentMenu, setCurrentMenu] = useState('users'); // users | mentors | finance | content
    
    // Simulasi Data Statis Master
    const [users] = useState([
        { id: 1, name: 'Budi Santoso', email: 'budi@mail.com', role: 'STUDENT' },
        { id: 2, name: 'Siti Rahma', email: 'siti@mail.com', role: 'STUDENT' }
    ]);
    const [mentors] = useState([
        { id: 101, name: 'Alex Wijaya', email: 'alex@mentor.com', status: 'VERIFIED', coursesCount: 5 }
    ]);
    const [transactions] = useState([
        { id: 'LMS-10023', user: 'Budi', amount: 250000, status: 'SETTLEMENT', date: '2026-08-24' },
        { id: 'LMS-10024', user: 'Siti', amount: 150000, status: 'PENDING', date: '2026-08-24' }
    ]);

    return (
        <div className="flex h-screen bg-gray-100 font-sans">
            {/* Sidebar Utama Admin */}
            <div className="w-64 bg-gray-950 text-gray-400 flex flex-col">
                <div className="p-5 text-white font-extrabold text-xl border-b border-gray-800 tracking-wide">🛡️ LMS ADMIN PANEL</div>
                <nav className="flex-1 p-4 space-y-1">
                    {[
                        { id: 'users', label: 'Kelola User / Siswa', icon: '👥' },
                        { id: 'mentors', label: 'Kelola Guru / Mentor', icon: '👨‍🏫' },
                        { id: 'content', label: 'Materi Ajar (Ebook/Video)', icon: '📖' },
                        { id: 'finance', label: 'Laporan Keuangan', icon: '📊' }
                    ].map(menu => (
                        <button
                            key={menu.id}
                            onClick={() => setCurrentMenu(menu.id)}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${
                                currentMenu === menu.id ? 'bg-blue-600 text-white shadow-md' : 'hover:bg-gray-900 hover:text-white'
                            }`}
                        >
                            <span>{menu.icon}</span> {menu.label}
                        </button>
                    ))}
                </nav>
            </div>

            {/* Konten Dashboard Dinamis */}
            <div className="flex-1 overflow-y-auto p-8">
                {currentMenu === 'users' && (
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
                        <h2 className="text-xl font-bold text-gray-900 mb-4">Daftar Pengguna Platform (Siswa)</h2>
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-200 text-gray-600 text-sm font-semibold"><th className="p-3">ID</th><th className="p-3">Nama</th><th className="p-3">Email</th><th className="p-3">Aksi</th></tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
                                {users.map(u => (
                                    <tr key={u.id}>
                                        <td className="p-3">#{u.id}</td><td className="p-3 font-medium text-gray-900">{u.name}</td><td className="p-3">{u.email}</td>
                                        <td className="p-3"><button className="text-red-600 hover:underline">Suspend</button></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {currentMenu === 'mentors' && (
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
                        <h2 className="text-xl font-bold text-gray-900 mb-4">Manajemen Guru & Mentor</h2>
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-200 text-gray-600 text-sm font-semibold"><th className="p-3">ID Pengajar</th><th className="p-3">Nama</th><th className="p-3">Jumlah Kelas</th><th className="p-3">Status</th></tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
                                {mentors.map(m => (
                                    <tr key={m.id}>
                                        <td className="p-3">#{m.id}</td><td className="p-3 font-medium text-gray-900">{m.name}</td><td className="p-3">{m.coursesCount} Kelas</td>
                                        <td className="p-3"><span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-bold">{m.status}</span></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {currentMenu === 'content' && (
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
                        <h2 className="text-xl font-bold text-gray-900 mb-2">Kurasi Materi Ajar</h2>
                        <p className="text-sm text-gray-500 mb-4">Setujui atau tolak kiriman materi kelas (Video HLS / Berkas PDF Ebook) dari para mentor sebelum dipublikasikan ke katalog.</p>
                        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-xl flex items-center justify-between text-sm">
                            <div className="flex gap-2"><span>📂</span> <div><strong>[EBOOK] Master Pemrograman Go-Lang.pdf</strong> oleh Mentor Alex</div></div>
                            <div className="flex gap-2"><button className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold">Tinjau File</button><button className="bg-green-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold">Approve</button></div>
                        </div>
                    </div>
                )}

                {currentMenu === 'finance' && (
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
                        <h2 className="text-xl font-bold text-gray-900 mb-4">Log Transaksi Real-time (Gateway Midtrans)</h2>
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-200 text-gray-600 text-sm font-semibold"><th className="p-3">Order ID</th><th className="p-3">Pembeli</th><th className="p-3">Nominal</th><th className="p-3">Status</th></tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
                                {transactions.map(t => (
                                    <tr key={t.id}>
                                        <td className="p-3 font-mono font-bold text-xs">{t.id}</td><td className="p-3">{t.user}</td><td className="p-3">Rp {t.amount.toLocaleString()}</td>
                                        <td className="p-3">
                                            <span className={`px-2 py-0.5 rounded text-xs font-semibold ${t.status === 'SETTLEMENT' ? 'bg-emerald-100 text-emerald-800' : 'bg-orange-100 text-orange-800'}`}>
                                                {t.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
