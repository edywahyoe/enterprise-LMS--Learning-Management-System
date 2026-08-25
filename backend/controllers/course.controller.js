const cookieOptions = {
    httpOnly: true, // Mengamankan cookie dari pencurian lewat JavaScript (XSS)
    secure: true,   // WAJIB TRUE: Cookie hanya akan terkirim jika lewat jaringan HTTPS
    sameSite: 'None', // WAJIB 'None': Mengizinkan cookie dikirim antar subdomain yang berbeda
    
    // PENTING: Gunakan tanda titik (.) di depan domain utama Anda 
    // agar cookie ini berlaku untuk ALL SUBDOMAINS (api, media, app)
    domain: process.env.NODE_ENV === 'production' ? '.lmsplatformanda.com' : 'localhost',
    
    path: '/', // Berlaku untuk semua path URL
    maxAge: 3 * 60 * 60 * 1000 // Kedaluwarsa dalam 3 jam (sesuai durasi Signed Cookies AWS)
};

// Kirim ke browser pelanggan
//res.cookie("CloudFront-Policy", cookies["CloudFront-Policy"], cookieOptions);
// backend/controllers/course.controller.js
const { Course, Lesson, User } = require('../models');
const { generateVideoAccessCookies } = require('../services/cloudfront.service');
const { Enrollment } = require('../models');



// [MENTOR] Membuat Kelas Online Baru
exports.createCourseByMentor = async (req, res, next) => {
    try {
        const { title, description, price } = req.body;
        const instructorId = req.user.id; // Bersumber dari injeksi middleware JWT

        if (!title || price === undefined) {
            return res.status(400).json({ message: "Judul materi kursus dan nominal harga wajib didefinisikan." });
        }
        const cleanPrice = parseFloat(price);

        if (isNaN(cleanPrice) || cleanPrice < 0) {
            return res.status(400).json({ message: "Harga tidak valid atau tidak boleh bernilai negatif." });
        }

        const newCourse = await Course.create({
            title,
            description,
            price: cleanPrice, // <-- Masukkan variabel angka yang sudah dibersihkan
            instructor_id: instructorId
        });

        res.status(201).json({
            success: true,
            message: "Materi e-course baru berhasil dibentuk dan dipasarkan ke katalog.",
            course: newCourse
        });
      } catch (error) {
        // Mencetak log error asli di terminal backend jika validasi PostgreSQL gagal
        console.error("❌ [COURSE CREATION ERROR]:", error);
        next(error);
    }
};
// [MENTOR] Mengunggah Bagian Silabus / Bab Pembelajaran Baru ke dalam Kelas
exports.addLessonToCourse = async (req, res, next) => {
    try {
        const { courseId } = req.params;
        const { title, content_text, video_url, order_index } = req.body;

        // Validasi kepemilikan kelas (Cegah mentor mengedit kelas milik orang lain)
        const course = await Course.findByPk(courseId);
        if (!course || course.instructor_id !== req.user.id) {
            return res.status(403).json({ message: "Hak akses ditolak. Anda bukan pemegang lisensi kelas ini." });
        }

        const newLesson = await Lesson.create({
            course_id: courseId,
            title,
            content_text,
            video_url,
            order_index
        });

        res.status(201).json({
            success: true,
            message: "Modul bab pembelajaran (video streaming) sukses diintegrasikan.",
            lesson: newLesson
        });
    } catch (error) {
        next(error);
    }
};

exports.authorizeVideoStream = async (req, res, next) => {
    try {
        const { courseId } = req.params;
        const userId = req.user.id; // Diambil dari JWT AuthGuard

        // 1. Validasi hak akses siswa di database
        const isEnrolled = await Enrollment.findOne({
            where: { user_id: userId, course_id: courseId }
        });

        if (!isEnrolled) {
            return res.status(403).json({ message: "Akses ditolak. Anda belum terdaftar di kelas ini." });
        }

        // 2. Panggil service untuk mendapatkan data token cookie AWS CloudFront
        const { cookies } = generateVideoAccessCookies(courseId);

        // 3. Definisikan opsi keamanan Cookie tingkat Enterprise
        const cookieOptions = {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production', // True jika di server production (HTTPS)
            sameSite: process.env.NODE_ENV === 'production' ? 'None' : 'Lax',
            domain: process.env.NODE_ENV === 'production' ? '.lmsplatformanda.com' : 'localhost',
            path: '/',
            maxAge: 3 * 60 * 60 * 1000 // 3 Jam kedaluwarsa
        };

        // 4. Kiriim / Tanamkan cookie ke browser siswa secara aman (OBJEK res VALID DI SINI!)
        res.cookie("CloudFront-Policy", cookies["CloudFront-Policy"], cookieOptions);
        res.cookie("CloudFront-Signature", cookies["CloudFront-Signature"], cookieOptions);
        res.cookie("CloudFront-Key-Pair-Id", cookies["CloudFront-Key-Pair-Id"], cookieOptions);

        // 5. Kembalikan respons sukses ke Frontend React
        res.status(200).json({ 
            success: true, 
            message: "Izin akses streaming CDN berhasil diberikan.",
            base_cdn_url: `${process.env.CLOUDFRONT_URL}/courses/${courseId}`
        });

    } catch (error) {
        next(error);
    }
};
exports.getAllCourses = async (req, res, next) => {
    try {
        const courses = await Course.findAll({
            include: [{
                model: User,
                as: 'instructor', // Pastikan alias asosiasi di models/index.js sesuai (misal 'instructor' atau 'User')
                attributes: ['name']
            }],
            order: [['created_at', 'DESC']]
        });

        return res.status(200).json(courses || []);
    } catch (error) {
        console.error("❌ Error Get All Courses:", error);
        next(error);
    }
};