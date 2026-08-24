import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';

export default function CoursePlayer() {
    const { courseId } = useParams();
    const videoRef = useRef(null);

    // State Manajemen
    const [lessons, setLessons] = useState([]);
    const [currentLesson, setCurrentLesson] = useState(null);
    const [completedLessonIds, setCompletedLessonIds] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // 1. Ambil data materi kursus dan progres siswa dari Backend
    useEffect(() => {
        const fetchCourseData = async () => {
            try {
                const token = localStorage.getItem('token');
                
                // Fetch daftar materi kursus
                const courseRes = await fetch(`${import.meta.env.VITE_API_BASE_URL}/courses/${courseId}/lessons`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const courseData = await courseRes.json();
                setLessons(courseData);
                if (courseData.length > 0) setCurrentLesson(courseData[0]);

                // Fetch progres checklist materi siswa
                const progressRes = await fetch(`${import.meta.env.VITE_API_BASE_URL}/progress/course/${courseId}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const progressData = await progressRes.json();
                setCompletedLessonIds(progressData.completed_lesson_ids || []);
                
            } catch (error) {
                console.error("Gagal memuat data kursus:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchCourseData();
    }, [courseId]);

    // 2. Logika Deteksi Nonton Video Otomatis (Enterprise Best Practice)
    const handleVideoTimeUpdate = async () => {
        if (!videoRef.current || !currentLesson || isSubmitting) return;

        // Cek jika materi ini sudah pernah selesai, tidak perlu hit API lagi
        if (completedLessonIds.includes(currentLesson.id)) return;

        const currentTime = videoRef.current.currentTime;
        const duration = videoRef.current.duration;

        if (duration > 0) {
            const progressRatio = currentTime / duration;
            // Jika siswa sudah menonton hingga 85% durasi video
            if (progressRatio >= 0.85) {
                await markAsComplete(currentLesson.id);
            }
        }
    };

    // 3. Fungsi Kirim Progres Selesai ke Backend
    const markAsComplete = async (lessonId) => {
        setIsSubmitting(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/progress/complete-lesson`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ lessonId })
            });

            const data = await response.json();

            if (response.ok) {
                // Tambahkan ID materi ke daftar materi yang selesai ditonton
                setCompletedLessonIds((prev) => [...prev, lessonId]);
                
                if (data.data.is_course_finished) {
                    alert("🎉 Selamat! Anda telah menyelesaikan seluruh kelas ini. Sertifikat Anda sedang dicetak di background!");
                }
            }
        } catch (error) {
            console.error("Gagal menyimpan progres:", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) return <div className="text-center py-20 font-medium">Memuat materi kelas...</div>;

    return (
        <div className="flex flex-col lg:flex-row min-h-screen bg-gray-900 text-white">
            
            {/* AREA UTAMA: Pemutar Video & Detail Konten (Kiri) */}
            <div className="flex-1 p-4 lg:p-8 flex flex-col justify-between">
                <div>
                    {currentLesson?.video_url ? (
                        <div className="aspect-video w-full rounded-xl overflow-hidden bg-black shadow-2xl border border-gray-800">
                            <video
                                ref={videoRef}
                                key={currentLesson.id} // Memaksa video reload saat ganti materi
                                src={currentLesson.video_url}
                                controls
                                onTimeUpdate={handleVideoTimeUpdate} // Listener waktu tontonan
                                className="w-full h-full object-contain"
                                controlsList="nodownload" // Keamanan dasar mencegah klik kanan unduh video
                            />
                        </div>
                    ) : (
                        <div className="aspect-video w-full flex items-center justify-center bg-gray-800 rounded-xl text-gray-400">
                            Tidak ada video untuk materi ini
                        </div>
                    )}

                    <div className="mt-6">
                        <h1 className="text-2xl font-bold">{currentLesson?.title}</h1>
                        <div className="mt-4 p-4 bg-gray-800 rounded-lg text-gray-300 whitespace-pre-line leading-relaxed">
                            {currentLesson?.content_text || "Tidak ada deskripsi teks untuk materi ini."}
                        </div>
                    </div>
                </div>
            </div>

            {/* AREA SIDEBAR: Daftar Putar Kursus / Playlist (Kanan) */}
            <div className="w-full lg:w-96 bg-gray-800 border-t lg:border-t-0 lg:border-l border-gray-700 flex flex-col">
                <div className="p-4 border-b border-gray-700">
                    <h2 className="text-lg font-bold text-blue-400">Daftar Materi Kelas</h2>
                    <p className="text-xs text-gray-400 mt-1">
                        Progres: {completedLessonIds.length} dari {lessons.length} Materi Selesai
                    </p>
                </div>

                <div className="flex-1 overflow-y-auto divide-y divide-gray-700">
                    {lessons.map((lesson, index) => {
                        const isCurrent = currentLesson?.id === lesson.id;
                        const isCompleted = completedLessonIds.includes(lesson.id);

                        return (
                            <button
                                key={lesson.id}
                                onClick={() => setCurrentLesson(lesson)}
                                className={`w-full p-4 flex items-start gap-3 transition text-left ${
                                    isCurrent ? 'bg-blue-600/20 text-blue-400 border-l-4 border-blue-500' : 'hover:bg-gray-700/50'
                                }`}
                            >
                                {/* Indikator Status Centang / Progres */}
                                <div className="mt-1 flex-shrink-0">
                                    {isCompleted ? (
                                        <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                        </svg>
                                    ) : (
                                        <div className="w-5 h-5 rounded-full border-2 border-gray-500 flex items-center justify-center text-[10px] font-bold text-gray-400">
                                            {index + 1}
                                        </div>
                                    )}
                                </div>

                                <div className="flex-1 min-w-0">
                                    <p className={`text-sm font-semibold truncate ${isCurrent ? 'text-blue-400' : 'text-gray-200'}`}>
                                        {lesson.title}
                                    </p>
                                    <span className="text-xs text-gray-400 block mt-0.5">Video Materi</span>
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>

        </div>
    );
}
