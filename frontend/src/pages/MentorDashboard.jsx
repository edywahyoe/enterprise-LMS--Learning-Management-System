import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function MentorDashboard() {
    const navigate = useNavigate();
    const [title, setTitle] = useState('');
    const [price, setPrice] = useState('');
    const [description, setDescription] = useState('');
    const [wallet, setWallet] = useState({ balance: 0, bank_name: '-', bank_account_number: '-' });
    const [activeMenu, setActiveMenu] = useState('create'); // create | history

    useEffect(() => {
        // Fetch info keuangan dompet mentor
         fetch(`${import.meta.env.VITE_API_BASE_URL}/mentor/wallet`, {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        })
        .then(res => res.json())
        .then(data => setWallet(data))
        .catch(() => {});
    }, []);

    const handleCreateCourse = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/mentor/courses`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({ title, description, price })
            });
            if (response.ok) {
                alert(`E-Course "${title}" berhasil didaftarkan ke pasar katalog!`);
                setTitle(''); setPrice(''); setDescription('');
            }
        } catch {
            alert("Gagal merilis e-course baru.");
        }
    };

    return (
        <div className="min-h-screen bg-slate-900 text-slate-100 p-6 lg:p-10 font-sans">
            <div className="max-w-6xl mx-auto">
                
                {/* HEADER KARTU KEUANGAN MENTOR */}
                <div className="bg-gradient-to-br from-blue-700 to-indigo-800 p-6 lg:p-8 rounded-2xl shadow-xl border border-blue-500/20 mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div>
                        <span className="text-xs font-bold text-blue-200 uppercase tracking-widest block">Dompet Saldo Pengajar (Komisi Bagi Hasil 80%)</span>
                        <h2 className="text-3xl lg:text-4xl font-black text-white mt-1">Rp {parseFloat(wallet.balance).toLocaleString('id-ID')}</h2>
                        <span className="text-xs text-blue-200/70 block mt-2 font-mono">Tujuan Pencairan: {wallet.bank_name} - {wallet.bank_account_number}</span>
                    </div>
                    <button className="w-full md:w-auto bg-white text-blue-700 font-extrabold px-6 py-3 rounded-xl text-sm shadow-lg hover:bg-slate-100 transition">Tarik Saldo Pendapatan</button>
                </div>

                {/* PILIHAN MENU SUB-TAB */}
                <div className="flex gap-4 border-b border-slate-800 mb-8 text-sm font-bold">
                    <button onClick={() => setActiveMenu('create')} className={`pb-3 px-2 border-b-2 transition ${activeMenu === 'create' ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-400'}`}>🚀 Rilis E-Course Baru</button>
                    <button onClick={() => setActiveMenu('history')} className={`pb-3 px-2 border-b-2 transition ${activeMenu === 'history' ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-400'}`}>📊 Riwayat Finansial</button>
                </div>

                {activeMenu === 'create' && (
                    <div className="bg-slate-950 p-6 lg:p-8 rounded-2xl border border-slate-800 max-w-3xl shadow-xl">
                        <h3 className="text-xl font-bold text-white mb-6">Detail Publikasi E-Course</h3>
                        <form onSubmit={handleCreateCourse} className="space-y-5">
                            <div>
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Nama / Judul Materi Kursus</label>
                                <input type="text" required value={title} onChange={e => setTitle(e.target.value)} className="mt-1.5 block w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" placeholder="Contoh: Master Pemrograman Go-Lang Berskala Enterprise" />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Deskripsi & Silabus Pembelajaran</label>
                                <textarea rows="4" required value={description} onChange={e => setDescription(e.target.value)} className="mt-1.5 block w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" placeholder="Jelaskan garis besar bab video materi yang akan didapatkan siswa..." />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Harga Jual Komersial (Rupiah)</label>
                                <input type="number" required value={price} onChange={e => setPrice(e.target.value)} className="mt-1.5 block w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" placeholder="Contoh: 149000" />
                            </div>
                            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-3.5 rounded-xl transition text-sm shadow-lg shadow-blue-600/10">Luncurkan E-Course Komersial</button>
                        </form>
                    </div>
                )}

                {activeMenu === 'history' && (
                    <div className="bg-slate-950 rounded-2xl border border-slate-800 p-6 text-center text-slate-500 text-sm">
                        🗄️ Modul riwayat pendapatan eksternal siap dikoneksikan ke database mutasi Anda.
                    </div>
                )}
            </div>
        </div>
    );
}
