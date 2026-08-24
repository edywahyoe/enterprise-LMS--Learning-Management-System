import React, { useState, useEffect } from 'react';
import SecureVideoPlayer from '../components/SecureVideoPlayer';

export default function StudentDashboard() {
    const [myCourses, setMyCourses] = useState([]);
    const [selectedCourse, setSelectedCourse] = useState(null);
    const [activeTab, setActiveTab] = useState('video'); // video | ebook | certificate

    useEffect(() => {
        // Fetch kelas yang sudah di-enroll/dibeli siswa dari backend
        fetch(`${import.meta.env.VITE_API_BASE_URL}/student/enrolled-courses`, {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        })
        .then(res => res.json())
        .then(data => {
            setMyCourses(data);
            if (data.length > 0) setSelectedCourse(data[0]);
        });
    }, []);

    return (
        <div className="flex h-screen bg-gray-50">
            {/* Sidebar Daftar Kelas */}
            <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
                <div className="p-4 border-b border-gray-200">
                    <h2 className="text-xl font-bold text-gray-800">Ruang Belajar Saya</h2>
                </div>
                <div className="flex-1 overflow-y-auto p-2 space-y-2">
                    {myCourses.map(course => (
                        <button
                            key={course.id}
                            onClick={() => setSelectedCourse(course)}
                            className={`w-full text-left p-3 rounded-lg transition ${
                                selectedCourse?.id === course.id ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-gray-600 hover:bg-gray-100'
                            }`}
                        >
                            {course.title}
                            <div className="w-full bg-gray-200 h-1.5 rounded-full mt-2">
                                <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: `${course.Enrollment?.progress_percent || 0}%` }}></div>
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            {/* Area Utama Konten Pembelajaran */}
            <div className="flex-1 overflow-y-auto p-8">
                {selectedCourse ? (
                    <div>
                        <div className="flex justify-between items-center mb-6">
                            <h1 className="text-3xl font-extrabold text-gray-900">{selectedCourse.title}</h1>
                            <div className="flex gap-2 bg-gray-200 p-1 rounded-lg">
                                {['video', 'ebook', 'certificate'].map(tab => (
                                    <button
                                        key={tab}
                                        onClick={() => setActiveTab(tab)}
                                        className={`px-4 py-1.5 rounded-md text-sm font-medium uppercase transition ${
                                            activeTab === tab ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-900'
                                        }`}
                                    >
                                        {tab}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Konten Berdasarkan Tab Aktif */}
                        {activeTab === 'video' && (
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                                {/* Integrasi Player HLS yang sudah terproteksi CDN cookies sebelumnya */}
                                <SecureVideoPlayer 
                                    courseId={selectedCourse.id} 
                                    lessonVideoKey="materi-1" 
                                    onTimeUpdate={() => {}} 
                                />
                            </div>
                        )}

                        {activeTab === 'ebook' && (
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                                <div className="border border-gray-200 rounded-xl p-4 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="p-3 bg-red-50 text-red-500 rounded-lg font-bold">PDF</div>
                                        <div>
                                            <h3 className="font-semibold text-gray-800">Modul Utama E-Book.pdf</h3>
                                            <p className="text-sm text-gray-500">Materi bacaan pelengkap kelas</p>
                                        </div>
                                    </div>
                                    {/* Mencegah download langsung jika ingin dibaca via web-view saja */}
                                    <a 
                                        href={`${selectedCourse.ebook_url}`} 
                                        target="_blank" 
                                        rel="noreferrer"
                                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
                                    >
                                        Buka E-Book
                                    </a>
                                </div>
                            </div>
                        )}

                        {activeTab === 'certificate' && (
                            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-center">
                                {selectedCourse.Enrollment?.is_completed ? (
                                    <div>
                                        <div className="text-5xl mb-4">🏆</div>
                                        <h3 className="text-xl font-bold text-gray-800 mb-2">Selamat, Anda Telah Lulus!</h3>
                                        <p className="text-gray-500 mb-6">Sertifikat resmi Anda telah berhasil diterbitkan oleh sistem.</p>
                                        <a 
                                            href={selectedCourse.Enrollment?.certificate_url} 
                                            download 
                                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-xl font-semibold shadow-md inline-block"
                                        >
                                            Unduh Sertifikat PDF
                                        </a>
                                    </div>
                                ) : (
                                    <div className="text-gray-400 py-10">
                                        <p>Sertifikat belum tersedia. Selesaikan progres kelas hingga 100% untuk mengunduh.</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="text-center py-20 text-gray-400">Silakan pilih kelas di sidebar untuk mulai belajar.</div>
                )}
            </div>
        </div>
    );
}
