const { StudentLessonProgress, Enrollment, Lesson, sequelize } = require('../models');
const { addCertificateJob } = require('../queues/certificate.queue');

exports.markLessonAsComplete = async (req, res) => {
    // Menggunakan Database Transaction (ACID) untuk memastikan akurasi data enterprise
    const t = await sequelize.transaction();

    try {
        const { lessonId } = req.body;
        const userId = req.user.id; // Diambil dari JWT AuthGuard

        // 1. Validasi keberadaan lesson dan dapatkan course_id-nya
        const lesson = await Lesson.findByPk(lessonId);
        if (!lesson) {
            return res.status(404).json({ message: "Materi (Lesson) tidak ditemukan" });
        }

        const courseId = lesson.course_id;

        // 2. Cek apakah murid terdaftar (Enroll) di kursus tersebut
        const enrollment = await Enrollment.findOne({
            where: { user_id: userId, course_id: courseId }
        });

        if (!enrollment) {
            return res.status(403).json({ message: "Anda belum membeli/terdaftar di kursus ini" });
        }

        // 3. Catat progress lesson (Gunakan findOrCreate agar idempotent/tidak error jika diklik 2x)
        await StudentLessonProgress.findOrCreate({
            where: { user_id: userId, lesson_id: lessonId },
            defaults: { course_id: courseId },
            transaction: t
        });

        // 4. Hitung total materi yang ada di kursus ini
        const totalLessons = await Lesson.count({ where: { course_id: courseId }, transaction: t });

        // 5. Hitung berapa materi yang sudah diselesaikan siswa di kursus ini
        const completedLessons = await StudentLessonProgress.count({
            where: { user_id: userId, course_id: courseId },
            transaction: t
        });

        // 6. Hitung persentase progress matematika dasar
        const progressPercent = Math.round((completedLessons / totalLessons) * 100);
        
        // Cek status kelulusan
        let isCompleted = enrollment.is_completed;
        let completedAt = enrollment.completed_at;

        // Tambahkan import antrean di baris paling atas controller


         // ... potongan kode progress.controller.js sebelumnya pada langkah ke-6:
         if (progressPercent === 100 && !isCompleted) {
         isCompleted = true;
        completedAt = new Date();
    
        // PEMICU WORKER ENTERPRISE: Lempar ke antrean BullMQ tanpa memblokir response API utama
         await addCertificateJob({
          enrollmentId: enrollment.id,
          userId: userId,
          courseId: courseId
        });
        }


        // 7. Update tabel enrollment dengan progress terbaru
        await enrollment.update({
            progress_percent: progressPercent,
            is_completed: isCompleted,
            completed_at: completedAt
        }, { transaction: t });

        // Commit semua transaksi jika berhasil
        await t.commit();

        res.status(200).json({
            success: true,
            message: "Progress berhasil diperbarui",
            data: {
                current_progress: progressPercent,
                is_course_finished: isCompleted
            }
        });

    } catch (error) {
        // Rollback database jika terjadi error di tengah jalan
        await t.rollback();
        res.status(500).json({ success: false, error: error.message });
    }
};

// Endpoint untuk mengambil detail progress kursus tertentu bagi Siswa
exports.getCourseProgress = async (req, res) => {
    try {
        const { courseId } = req.params;
        const userId = req.user.id;

        const enrollment = await Enrollment.findOne({
            where: { user_id: userId, course_id: courseId }
        });

        if (!enrollment) {
            return res.status(404).json({ message: "Data progress tidak ditemukan" });
        }

        // Ambil daftar ID lesson yang sudah ditonton
        const watchedLessons = await StudentLessonProgress.findAll({
            where: { user_id: userId, course_id: courseId },
            attributes: ['lesson_id']
        });

        const watchedLessonIds = watchedLessons.map(p => p.lesson_id);

        res.status(200).json({
            progress_percent: enrollment.progress_percent,
            is_completed: enrollment.is_completed,
            completed_at: enrollment.completed_at,
            completed_lesson_ids: watchedLessonIds
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
