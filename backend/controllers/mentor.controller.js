const { Transaction, WithdrawalRequest, InstructorWallet, Course } = require('../models');

// 1. Ambil detail saldo dompet & data bank pengajar
exports.getMentorWallet = async (req, res) => {
    try {
        const wallet = await InstructorWallet.findOne({ where: { user_id: req.user.id } });
        if (!wallet) return res.status(404).json({ message: "Dompet pengajar belum diinisialisasi" });
        res.status(200).json(wallet);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 2. Ambil riwayat pendapatan jual kelas (Siswa beli kursus sang mentor)
exports.getEarningsHistory = async (req, res) => {
    try {
        const mentorId = req.user.id;

        // Ambil data transaksi berstatus SETTLEMENT yang produknya dibuat oleh mentor ini
        const earnings = await Transaction.findAll({
            where: { status: 'SETTLEMENT' },
            include: [{
                model: Course,
                as: 'course',
                where: { instructor_id: mentorId },
                attributes: ['title']
            }],
            order: [['created_at', 'DESC']]
        });

        // Format data yang bersih untuk dikonsumsi frontend
        const formattedEarnings = earnings.map(tx => ({
            id: tx.id,
            created_at: tx.created_at,
            course_title: tx.course.title,
            instructor_share: parseFloat(tx.amount) * 0.80 // Nilai pembagian 80%
        }));

        res.status(200).json(formattedEarnings);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 3. Ambil daftar riwayat penarikan dana (Log Withdrawals)
exports.getWithdrawalsHistory = async (req, res) => {
    try {
        const withdrawals = await WithdrawalRequest.findAll({
            where: { user_id: req.user.id },
            order: [['created_at', 'DESC']]
        });
        res.status(200).json(withdrawals);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
