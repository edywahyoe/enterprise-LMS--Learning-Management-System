const { WithdrawalRequest, InstructorWallet, sequelize } = require('../models');

// [MENTOR] Mengajukan Penarikan Uang
exports.requestWithdrawal = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const userId = req.user.id; // Didapat dari JWT AuthGuard
        const { amount } = req.body;

        if (amount <= 0) return res.status(400).json({ message: "Nominal penarikan harus lebih dari 0" });

        // 1. Cek ketersediaan dompet dan saldo mentor
        const wallet = await InstructorWallet.findOne({ where: { user_id: userId }, transaction: t });
        if (!wallet || parseFloat(wallet.balance) < parseFloat(amount)) {
            return res.status(400).json({ message: "Saldo Anda tidak mencukupi untuk melakukan penarikan" });
        }

        // 2. Kunci/Kurangi saldo mentor terlebih dahulu (Sistem Hold Saldo)
        wallet.balance = parseFloat(wallet.balance) - parseFloat(amount);
        await wallet.save({ transaction: t });

        // 3. Buat baris pengajuan transaksi baru
        const withdrawalId = `WWD-${Date.now()}-${userId}`;
        const request = await WithdrawalRequest.create({
            id: withdrawalId,
            user_id: userId,
            amount: amount,
            status: 'PENDING'
        }, { transaction: t });

        await t.commit();
        res.status(201).json({ success: true, message: "Pengajuan penarikan dana berhasil dikirim, menunggu verifikasi admin.", withdrawalId });

    } catch (error) {
        await t.rollback();
        res.status(500).json({ error: error.message });
    }
};

// [ADMIN] Menyetujui atau Menolak Penarikan Uang
exports.processWithdrawalByAdmin = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { withdrawalId } = req.params;
        const { status, adminNotes } = req.body; // status: APPROVED atau REJECTED

        const request = await WithdrawalRequest.findByPk(withdrawalId, { transaction: t });
        if (!request) return res.status(404).json({ message: "Data pengajuan tidak ditemukan" });
        if (request.status !== 'PENDING') return res.status(400).json({ message: "Pengajuan ini sudah diproses sebelumnya" });

        if (status === 'APPROVED') {
            // Jika disetujui, admin tinggal mentransfer manual via bank atau menggunakan API Payouts (seperti Midtrans Iris)
            request.status = 'APPROVED';
            request.admin_notes = adminNotes || "Dana berhasil ditransfer.";
        } else if (status === 'REJECTED') {
            // Jika ditolak, kembalikan uang ke saldo dompet pengajar semula
            request.status = 'REJECTED';
            request.admin_notes = adminNotes || "Pengajuan ditolak oleh admin.";

            const wallet = await InstructorWallet.findOne({ where: { user_id: request.user_id }, transaction: t });
            wallet.balance = parseFloat(wallet.balance) + parseFloat(request.amount);
            await wallet.save({ transaction: t });
        }

        await request.save({ transaction: t });
        await t.commit();

        res.status(200).json({ success: true, message: `Status penarikan berhasil diubah menjadi ${status}` });

    } catch (error) {
        await t.rollback();
        res.status(500).json({ error: error.message });
    }
};
