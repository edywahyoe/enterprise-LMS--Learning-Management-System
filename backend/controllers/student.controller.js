// backend/controllers/student.controller.js
const db = require('../models');

exports.getEnrolledCourses = async (req, res, next) => {
    try {
        const userId = req.user.id; // Diambil dari JWT AuthGuard

        // 1. Ambil model secara aman dari objek db master
        const Enrollment = db.Enrollment || db.enrollments;
        const Course = db.Course || db.courses;

        if (!Enrollment || !Course) {
            console.error("[LMS ERROR] Model Enrollment atau Course tidak terdefinisi di Sequelize!");
            return res.status(500).json({ success: false, message: "Kesalahan internal konfigurasi model database." });
        }

        // 2. Cari semua data pendaftaran (enrollment) milik siswa ini
        const enrollments = await Enrollment.findAll({
            where: { user_id: userId }
        });

        // Jika siswa belum membeli kelas apa pun, langsung kembalikan array kosong (200 OK)
        if (!enrollments || enrollments.length === 0) {
            return res.status(200).json([]);
        }

        // 3. Ambil semua id kursus yang terdaftar
        const courseIds = enrollments.map(e => e.course_id);

        // 4. Tarik data detail kursus berdasarkan kumpulan ID tersebut
        const courses = await Course.findAll({
            where: { id: courseIds }
        });

        // 5. Satukan data kelas dan progres siswa menjadi format final
        const formattedCourses = courses.map(course => {
            const matchingEnroll = enrollments.find(e => e.course_id === course.id);
            return {
                id: course.id,
                title: course.title,
                description: course.description,
                Enrollment: {
                    progress_percent: matchingEnroll ? matchingEnroll.progress_percent : 0,
                    is_completed: matchingEnroll ? matchingEnroll.is_completed : false,
                    certificate_url: matchingEnroll ? matchingEnroll.certificate_url : null
                }
            };
        });

        // 6. Kembalikan data dengan status sukses 200 OK
        return res.status(200).json(formattedCourses);

    } catch (error) {
        // PENTING: Mencetak error asli di terminal backend untuk mempermudah debugging
        console.error("❌ [LMS DATABASE ERROR 500]:", error);
        
        return res.status(500).json({ 
            success: false, 
            message: "Terjadi kesalahan internal pada server database.",
            error: error.message 
        });
    }
};
