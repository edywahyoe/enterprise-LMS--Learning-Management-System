import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function LandingPage() {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-slate-900 text-white font-sans selection:bg-blue-500 selection:text-white">
            
            {/* 1. NAVBAR */}
            <nav className="border-b border-slate-800 bg-slate-950/50 backdrop-blur-md sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
                    <div className="text-xl font-black tracking-wider text-blue-500">🛡️ LMS.ENTERPRISE</div>
                    <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
                        <a href="#fitur" className="hover:text-blue-400 transition">Fitur Unggulan</a>
                        <a href="#mentor" className="hover:text-blue-400 transition">Untuk Mentor</a>
                        <a href="#keamanan" className="hover:text-blue-400 transition">Sistem Keamanan</a>
                    </div>
                    <div className="flex items-center gap-4">
                        <button onClick={() => navigate('/login')} className="text-sm font-medium hover:text-blue-400 transition">Masuk</button>
                        <button onClick={() => navigate('/login')} className="bg-blue-600 hover:bg-blue-700 px-5 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-blue-600/20 transition">Mulai Belajar</button>
                    </div>
                </div>
            </nav>

            {/* 2. HERO SECTION */}
            <header className="relative overflow-hidden pt-20 pb-16 lg:pt-32 lg:pb-28">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,#1e3a8a,transparent_40%)] opacity-40"></div>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20 mb-6 uppercase tracking-wider">
                        🚀 Next-Gen Learning Platform
                    </span>
                    <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white max-w-4xl mx-auto leading-[1.15]">
                        Bangun Kelas Online Anda dengan <span className="bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">Proteksi Konten Tingkat Tinggi</span>
                    </h1>
                    <p className="mt-6 text-base sm:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
                        Satu-satunya platform LMS lokal yang mengamankan aset video pengajar dari pembajakan, mendukung pembayaran instan, dan menerbitkan sertifikat otomatis tanpa lemot.
                    </p>
                    <div className="mt-10 flex flex-col sm:flex-row justify-center gap-4 max-w-md mx-auto">
                        <button 
                            onClick={() => navigate('/courses')} 
                             className="bg-blue-600 hover:bg-blue-700 px-5 py-2.5 rounded-xl text-sm font-bold shadow-lg transition"
                              >
                          Mulai Belajar
                          </button>
                        <button onClick={() => navigate('/login')} className="bg-slate-800 hover:bg-slate-700 text-white font-bold py-4 px-8 rounded-2xl border border-slate-700 transition transform hover:-translate-y-0.5">
                            Mulai Mengajar (Mentor)
                        </button>
                    </div>
                </div>
            </header>

            {/* 3. TIGA USP UTAMA (VALUE PROPOSITION) */}
            <section id="fitur" className="py-20 bg-slate-950/50 border-y border-slate-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center max-w-3xl mx-auto mb-16">
                        <h2 className="text-3xl sm:text-4xl font-black text-white">Kenapa Memilih LMS Kami?</h2>
                        <p className="mt-4 text-slate-400">Kami memecahkan masalah terbesar yang dialami pengajar dan siswa di platform konvensional.</p>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {/* Card 1 */}
                        <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl hover:border-blue-500/50 transition duration-300 group">
                            <div className="w-12 h-12 bg-blue-500/10 text-blue-400 rounded-xl flex items-center justify-center text-2xl font-bold mb-6 group-hover:bg-blue-600 group-hover:text-white transition duration-300">🔒</div>
                            <h3 className="text-xl font-bold text-white mb-3">Anti-Piracy Video Protection</h3>
                            <p className="text-sm text-slate-400 leading-relaxed">
                                Video Anda dipecah menggunakan protokol streaming HLS terenkripsi AWS CloudFront. Mustahil diunduh utuh oleh extension browser ilegal atau IDM.
                            </p>
                        </div>
                        {/* Card 2 */}
                        <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl hover:border-emerald-500/50 transition duration-300 group">
                            <div className="w-12 h-12 bg-emerald-500/10 text-emerald-400 rounded-xl flex items-center justify-center text-2xl font-bold mb-6 group-hover:bg-emerald-600 group-hover:text-white transition duration-300">⚡</div>
                            <h3 className="text-xl font-bold text-white mb-3">Bagi Hasil Instan & Transparan</h3>
                            <p className="text-sm text-slate-400 leading-relaxed">
                                Terintegrasi dengan payment gateway Midtrans. Begitu siswa membayar lewat QRIS atau VA, komisi bagi hasil 80% langsung masuk ke dompet saldo mentor detik itu juga.
                            </p>
                        </div>
                        {/* Card 3 */}
                        <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl hover:border-purple-500/50 transition duration-300 group">
                            <div className="w-12 h-12 bg-purple-500/10 text-purple-400 rounded-xl flex items-center justify-center text-2xl font-bold mb-6 group-hover:bg-purple-600 group-hover:text-white transition duration-300">🏆</div>
                            <h3 className="text-xl font-bold text-white mb-3">Sertifikasi Cloud Otomatis</h3>
                            <p className="text-sm text-slate-400 leading-relaxed">
                                Siswa mendapatkan sertifikat kelulusan berbentuk PDF secara instan setelah progres belajar 100%, diproses asinkron via Redis Worker tanpa membebani server.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* 4. SEKSI GERBANG PEMBAYARAN LOKAL */}
            <section className="py-20 relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_70%,#065f46,transparent_40%)] opacity-20"></div>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col lg:flex-row items-center gap-12">
                    <div className="flex-1">
                        <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider block mb-3">💳 Kemudahan Akses Pembayaran</span>
                        <h2 className="text-3xl sm:text-5xl font-black text-white leading-tight">
                            Mendukung Pembayaran Lokal Terlengkap
                        </h2>
                        <p className="mt-4 text-slate-400 leading-relaxed">
                            Tidak perlu kartu kredit atau akun PayPal. Siswa Anda dapat membeli e-course dengan mudah melalui transfer bank lokal (Virtual Account), instant QRIS (GoPay, OVO, Dana, LinkAja), hingga gerai retail Alfamart dan Indomaret.
                        </p>
                        <div className="mt-6 flex flex-wrap gap-3 text-xs font-bold text-slate-300">
                            {['Virtual Account', 'QRIS', 'E-Wallet', 'Convenience Store'].map((pay) => (
                                <span key={pay} className="px-3 py-1.5 bg-slate-800 rounded-lg border border-slate-700">{pay}</span>
                            ))}
                        </div>
                    </div>
                    <div className="flex-1 bg-slate-950/40 p-8 rounded-2xl border border-slate-800 w-full max-w-md shadow-2xl backdrop-blur-sm">
                        <div className="flex justify-between items-center pb-4 border-b border-slate-800">
                            <span className="font-bold text-sm">Ringkasan Checkout</span>
                            <span className="text-xs font-mono text-slate-500">Order ID: LMS-2026</span>
                        </div>
                        <div className="my-6">
                            <div className="text-xs text-slate-400 uppercase font-semibold">Nama Kelas</div>
                            <div className="text-lg font-bold text-white mt-1">Masterclass Node.js Enterprise Backend</div>
                            <div className="flex justify-between items-center mt-4 pt-4 border-t border-slate-900">
                                <span className="text-sm font-semibold text-slate-400">Total Bayar:</span>
                                <span className="text-xl font-black text-blue-400">Rp 249.000</span>
                            </div>
                        </div>
                       
                        <button className="w-full bg-emerald-600 hover:bg-emerald-700 py-3 rounded-xl font-bold transition text-sm">
                            Bayar Instan Lewat Pop-up Midtrans
                        </button>
                    </div>
                </div>
            </section>

            {/* 5. CALL TO ACTION (CTA) AKHIR */}
            <section className="bg-gradient-to-r from-blue-900 to-indigo-900 py-16 text-center relative">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <h2 className="text-3xl sm:text-5xl font-black text-white">Siap Memulai Akademi Online Anda?</h2>
                    <p className="mt-4 text-blue-200 max-w-xl mx-auto text-sm sm:text-base">
                        Baik Anda seorang siswa yang ingin belajar dengan nyaman, atau seorang mentor yang ingin menjual karya dengan aman, platform kami adalah tempat terbaik untuk Anda.
                    </p>
                    <button onClick={() => navigate('/login')} className="mt-8 bg-white hover:bg-slate-100 text-slate-900 font-extrabold py-4 px-10 rounded-2xl text-base shadow-xl transition transform hover:-translate-y-0.5">
                        Daftar Akun Sekarang Gratis
                    </button>
                </div>
            </section>

            {/* 6. FOOTER */}
            <footer className="bg-slate-950 py-8 border-t border-slate-900 text-center text-xs text-slate-500 font-medium">
                <p>© 2026 LMS.ENTERPRISE Platform. Semua hak dilindungi undang-undang.</p>
            </footer>

        </div>
    );
}
