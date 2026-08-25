// backend/routes/api.routes.js
const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs'); 

const authController = require('../controllers/auth.controller');
const courseController = require('../controllers/course.controller');
const paymentController = require('../controllers/payment.controller'); 
const studentController = require('../controllers/student.controller'); // <-- TAMBAHKAN INI
const adminController = require('../controllers/admin.controller');


const { authenticateJWT, authorizeRoles } = require('../middlewares/auth.middleware');

// Konfigurasi Penyimpanan Amankan Berkas CV Mentor (Multer Storage Gateway)
const storageConfig = multer.diskStorage({
    destination: (req, file, cb) => {
        const dir = 'uploads/cv/';
        
        // Cek otomatis: Jika folder belum terbuat, Node.js akan membuatnya secara aman
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        
        cb(null, dir); // Arahkan file ke folder uploads/cv/
    },
    filename: (req, file, cb) => {
        // Berikan nama unik berbasis timestamp + ekstensi file asli agar tidak tumpang tindih
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, `CV-${uniqueSuffix}${path.extname(file.originalname)}`);
    }
});

// Middleware Upload Gateway dengan batasan ukuran file 5MB
const uploadGateway = multer({ 
    storage: storageConfig,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB Maksimal
    fileFilter: (req, file, cb) => {
        // Validasi Enterprise: Hanya izinkan format PDF atau gambar (JPG/PNG)
        const allowedExtensions = /pdf|jpg|jpeg|png/;
        const extname = allowedExtensions.test(path.extname(file.originalname).toLowerCase());
        
        if (extname) {
            return cb(null, true);
        } else {
            cb(new Error('Format file tidak didukung! Hanya diperbolehkan mengunggah PDF, JPG, atau PNG.'));
        }
    }
});

// ----------------------------------------------------
// 🔐 ENDPOINT STRATEGI PENGAMANAN & AUTENTIKASI (AUTH)
// ----------------------------------------------------
router.post('/auth/register/student', authController.registerStudent);
router.post('/auth/register/mentor', uploadGateway.single('cv_portfolio'), authController.registerMentor);
//router.post('/auth/register/mentor', authController.registerMentor);
router.post('/auth/loginLocal', authController.loginLocal);
router.post('/auth/forgot-password', authController.forgotPassword);


// PEMBAYARAN
router.post('/payments/checkout', authenticateJWT, paymentController.checkout);
router.post('/payments/notification', paymentController.webhookNotification); 

// ----------------------------------------------------
// 📖 ENDPOINT MANAJEMEN AKADEMI & MATERI (MENTOR CRUD)
// ----------------------------------------------------
router.post('/mentor/courses', authenticateJWT, authorizeRoles('INSTRUCTOR'), courseController.createCourseByMentor);
router.post('/mentor/courses/:courseId/lessons', authenticateJWT, authorizeRoles('INSTRUCTOR'), courseController.addLessonToCourse);

router.get('/courses/:courseId/authorize-stream', authenticateJWT, courseController.authorizeVideoStream);
router.get('/student/enrolled-courses', authenticateJWT, studentController.getEnrolledCourses);

// 🛡️ KUMPULAN ENDPOINT KHUSUS SUPER ADMIN PANEL
// ----------------------------------------------------
router.get('/admin/stats', authenticateJWT, authorizeRoles('ADMIN'), adminController.getStats);
router.get('/admin/mentor-applications', authenticateJWT, authorizeRoles('ADMIN'), adminController.getMentorApplications);
router.get('/admin/students', authenticateJWT, authorizeRoles('ADMIN'), adminController.getStudents);
router.get('/admin/mentors', authenticateJWT, authorizeRoles('ADMIN'), adminController.getMentors);
router.get('/admin/transactions', authenticateJWT, authorizeRoles('ADMIN'), adminController.getTransactions);
router.put('/admin/mentor-applications/:applicationId', authenticateJWT, authorizeRoles('ADMIN'), adminController.verifyMentorApplication);



// Rute Publik/Siswa untuk melihat katalog kursus
router.get('/courses', courseController.getAllCourses);

module.exports = router;
