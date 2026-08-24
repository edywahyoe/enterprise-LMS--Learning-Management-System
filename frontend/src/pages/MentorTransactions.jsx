import React, { useState, useEffect } from 'react';

export default function MentorTransactions() {
    const [activeTab, setActiveTab] = useState('earnings'); // earnings | withdrawals
    const [wallet, setWallet] = useState({ balance: 0, bank_name: '', bank_account_number: '' });
    const [earningsList, setEarningsList] = useState([]);
    const [withdrawalsList, setWithdrawalsList] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchTransactionData = async () => {
            try {
                const token = localStorage.getItem('token');
                
                // 1. Ambil info saldo dompet & rekening mentor
                const walletRes = await fetch(`${import.meta.env.VITE_API_BASE_URL}/mentor/wallet`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const walletData = await walletRes.json();
                setWallet(walletData);

                // 2. Ambil data riwayat pendapatan (pembelian dari siswa)
                const earningsRes = await fetch(`${import.meta.env.VITE_API_BASE_URL}/mentor/earnings-history`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                setEarningsList(await earningsRes.json());

                // 3. Ambil data riwayat pengajuan penarikan (withdrawals)
                const withdrawalsRes = await fetch(`${import.meta.env.VITE_API_BASE_URL}/mentor/withdrawals-history`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                setWithdrawalsList(await withdrawalsRes.json());

            } catch (error) {
                console.error("Gagal memuat riwayat transaksi:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchTransactionData();
    }, []);

    if (loading) return <div className="text-center py-20 font-medium text-gray-500">Memuat riwayat keuangan...</div>;

    return (
        <div className="min-h-screen bg-gray-50 p-6 lg:p-10">
            
            {/* AREA UTAMA: Informasi Ringkasan Dompet Mentor */}
            <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-200/80 p-6 mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                    <span className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Saldo Pendapatan Anda</span>
                    <h1 className="text-3xl font-black text-gray-900 mt-1">Rp {parseFloat(wallet.balance).toLocaleString('id-ID')}</h1>
                    <p className="text-xs text-gray-500 mt-2">
                        Rekening Tujuan: <span className="font-bold text-gray-700">{wallet.bank_name} - {wallet.bank_account_number}</span> ({wallet.bank_account_name})
                    </p>
                </div>
                <button className="w-full md:w-auto bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-3 rounded-xl shadow-md shadow-blue-600/20 transition duration-200">
                    💸 Ajukan Penarikan Dana
                </button>
            </div>

            {/* SELEKTOR TAB MENU */}
            <div className="max-w-6xl mx-auto mb-6 flex border-b border-gray-200">
                <button
                    onClick={() => setActiveTab('earnings')}
                    className={`pb-3 px-4 text-sm font-bold transition-all border-b-2 ${
                        activeTab === 'earnings' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-400 hover:text-gray-600'
                    }`}
                >
                    📈 Pendapatan Penjualan Kelas (Bagi Hasil)
                </button>
                <button
                    onClick={() => setActiveTab('withdrawals')}
                    className={`pb-3 px-4 text-sm font-bold transition-all border-b-2 ${
                        activeTab === 'withdrawals' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-400 hover:text-gray-600'
                    }`}
                >
                    🔄 Mutasi Penarikan Saldo (Withdrawals)
                </button>
            </div>

            {/* AREA DATA TABEL RIWAYAT KEUANGAN */}
            <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-200/80 overflow-hidden">
                
                {/* TAB 1: LOG PENDAPATAN JUAL KELAS */}
                {activeTab === 'earnings' && (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50 text-gray-500 text-xs font-bold uppercase border-b border-gray-100">
                                    <th className="p-4">Tanggal</th>
                                    <th className="p-4">Order ID</th>
                                    <th className="p-4">Judul E-Course</th>
                                    <th className="p-4 text-right">Keuntungan Mentor (80%)</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
                                {earningsList.length === 0 ? (
                                    <tr><td colSpan="4" className="text-center py-10 text-gray-400">Belum ada riwayat penjualan kelas.</td></tr>
                                ) : (
                                    earningsList.map((item) => (
                                        <tr key={item.id} className="hover:bg-gray-50/50 transition">
                                            <td className="p-4 text-gray-500 font-mono text-xs">{new Date(item.created_at).toLocaleDateString('id-ID')}</td>
                                            <td className="p-4 font-bold text-gray-900 text-xs tracking-wider">{item.id}</td>
                                            <td className="p-4 font-medium">{item.course_title}</td>
                                            <td className="p-4 text-right font-bold text-emerald-600 font-mono">+ Rp {parseFloat(item.instructor_share).toLocaleString('id-ID')}</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* TAB 2: LOG PENARIKAN SALDO KELUAR */}
                {activeTab === 'withdrawals' && (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50 text-gray-500 text-xs font-bold uppercase border-b border-gray-100">
                                    <th className="p-4">Tanggal Pengajuan</th>
                                    <th className="p-4">ID Penarikan</th>
                                    <th className="p-4">Nominal</th>
                                    <th className="p-4">Status Verifikasi</th>
                                    <th className="p-4">Catatan Admin</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
                                {withdrawalsList.length === 0 ? (
                                    <tr><td colSpan="5" className="text-center py-10 text-gray-400">Belum ada pengajuan penarikan dana.</td></tr>
                                ) : (
                                    withdrawalsList.map((wd) => (
                                        <tr key={wd.id} className="hover:bg-gray-50/50 transition">
                                            <td className="p-4 text-gray-500 font-mono text-xs">{new Date(wd.created_at).toLocaleDateString('id-ID')}</td>
                                            <td className="p-4 font-bold text-gray-600 text-xs tracking-wider">{wd.id}</td>
                                            <td className="p-4 font-bold font-mono text-gray-900">Rp {parseFloat(wd.amount).toLocaleString('id-ID')}</td>
                                            <td className="p-4">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                                                    wd.status === 'APPROVED' ? 'bg-green-100 text-green-800' :
                                                    wd.status === 'REJECTED' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                                                }`}>
                                                    {wd.status}
                                                </span>
                                            </td>
                                            <td className="p-4 text-xs text-gray-500 italic max-w-xs truncate">{wd.admin_notes || '-'}</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}

            </div>
        </div>
    );
}
