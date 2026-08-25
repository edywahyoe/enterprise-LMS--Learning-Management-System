// backend/controllers/admin.controller.js
const db = require('../models');
const { User, Enrollment, Transaction, sequelize } = db;

// 1. GET /api/admin/stats
exports.getStats = async (req, res, next) => {
    try {
        // Hitung total omset dari transaksi yang lunas (SETTLEMENT)
        const totalRevenueResult = await Transaction.sum('amount', { where: { status: 'SETTLEMENT' } });
        
        // Hitung jumlah siswa dan mentor
        const totalStudents = await User.count({ where: { role: 'STUDENT' } });
        const totalMentors = await User.count({ where: { role: 'INSTRUCTOR' } });

        return res.status(200).json({
            totalRevenue: totalRevenueResult || 0,
            totalStudents: totalStudents || 0,
            totalMentors: totalMentors || 0
        });
    } catch (error) {
        next(error);
    }
};

// 2. GET /api/admin/mentor-applications
exports.getMentorApplications = async (req, res, next) => {
    try {
        // Mengambil user yang mendaftar jadi pengajar (role tertahan STUDENT tapi punya data keahlian)
        const applications = await User.findAll({
            where: {
                role: 'STUDENT',
                expertise: { [db.Sequelize.Op.ne]: null } // Tidak null artinya dia mengajukan diri jadi mentor
            },
            attributes: ['id', 'name', 'email', 'expertise', 'linkedin_url', 'cv_url'],
            order: [['created_at', 'DESC']]
        });
        return res.status(200).json(applications);
    } catch (error) {
        next(error);
    }
};

// 3. GET /api/admin/students
exports.getStudents = async (req, res, next) => {
    try {
        const students = await User.findAll({
            where: { role: 'STUDENT', expertise: null },
            attributes: ['id', 'name', 'email'],
            order: [['created_at', 'DESC']]
        });
        return res.status(200).json(students);
    } catch (error) {
        next(error);
    }
};

// 4. GET /api/admin/mentors
exports.getMentors = async (req, res, next) => {
    try {
        const mentors = await User.findAll({
            where: { role: 'INSTRUCTOR' },
            attributes: ['id', 'name', 'email', 'expertise'],
            order: [['created_at', 'DESC']]
        });
        return res.status(200).json(mentors);
    } catch (error) {
        next(error);
    }
};

// 5. GET /api/admin/transactions
exports.getTransactions = async (req, res, next) => {
    try {
        // Ambil riwayat log transaksi Midtrans beserta nama siswa pembelinya
        const transactions = await Transaction.findAll({
            include: [{
                model: User,
                as: 'user', // Sesuaikan alias relasi di models/index.js Anda
                attributes: ['name']
            }],
            order: [['created_at', 'DESC']]
        });

        // Format agar sesuai dengan kebutuhan variabel di AdminDashboard.jsx
        const formattedTx = transactions.map(tx => ({
            id: tx.id,
            amount: tx.amount,
            status: tx.status,
            student_name: tx.user ? tx.user.name : 'Unknown Student'
        }));

        return res.status(200).json(formattedTx);
    } catch (error) {
        next(error);
    }
};
// Tambahkan fungsi ini di bagian paling bawah backend/controllers/admin.controller.js

exports.verifyMentorApplication = async (req, res, next) => {
    const t = await db.sequelize.transaction();
    try {
        const { applicationId } = req.params;
        const { status } = req.body; // status berisi 'APPROVED' atau 'REJECTED'

        // Cari user pendaftar di database
        const user = await User.findByPk(applicationId, { transaction: t });
        if (!user) {
            return res.status(404).json({ message: "Data pendaftaran tidak ditemukan." });
        }

        if (status === 'APPROVED') {
            user.role = 'INSTRUCTOR'; // Ubah role menjadi guru/instruktur komersial sah
        } else if (status === 'REJECTED') {
            // Jika ditolak, kosongkan data CV agar ia bisa mendaftar ulang secara bersih
            user.expertise = null;
            user.cv_url = null;
            user.linkedin_url = null;
        }

        await user.save({ transaction: t });
        await t.commit();

        return res.status(200).json({ 
            success: true, 
            message: `Mentor berhasil diverifikasi dengan status: ${status}` 
        });
    } catch (error) {
        await t.rollback();
        console.error("❌ Error Verifikasi Mentor:", error);
        return res.status(500).json({ success: false, error: error.message });
    }
};
