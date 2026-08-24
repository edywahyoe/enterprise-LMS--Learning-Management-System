const snap = require('../config/midtrans');
// Asumsi model Sequelize diimpor dari folder models
const { Transaction, Enrollment, Course, User } = require('../models'); 
const crypto = require('crypto');

exports.checkout = async (req, res) => {
    try {
        const { courseId } = req.body;
        const userId = req.user.id; // Didapat dari JWT middleware auth

        const course = await Course.findByPk(courseId);
        const user = await User.findByPk(userId);

        if (!course) return res.status(404).json({ message: "Kursus tidak ditemukan" });

        const orderId = `LMS-${Date.now()}-${userId}`;

        // 1. Siapkan Parameter Midtrans Snap
        const parameter = {
            transaction_details: {
                order_id: orderId,
                gross_amount: parseInt(course.price)
            },
            customer_details: {
                first_name: user.name,
                email: user.email
            },
            item_details: [{
                id: course.id.toString(),
                price: parseInt(course.price),
                quantity: 1,
                name: course.title
            }]
        };

        // 2. Minta Token dari Midtrans
        const transaction = await snap.createTransaction(parameter);

        // 3. Simpan transaksi awal ke DB dengan status PENDING
        await Transaction.create({
            id: orderId,
            user_id: userId,
            course_id: course.id,
            amount: course.price,
            status: 'PENDING',
            snap_token: transaction.token
        });

        res.status(200).json({
            token: transaction.token,
            redirect_url: transaction.redirect_url
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.webhookNotification = async (req, res) => {
    try {
        const notification = req.body;

        // Verifikasi keaslian signature key dari Midtrans (Security Best Practice)
        const hash = crypto.createHash('sha512')
            .update(notification.order_id + notification.status_code + notification.gross_amount + process.env.MIDTRANS_SERVER_KEY)
            .digest('hex');

        if (hash !== notification.signature_key) {
            return res.status(403).json({ message: "Invalid Signature Key" });
        }

        const orderId = notification.order_id;
        const transactionStatus = notification.transaction_status;
        const fraudStatus = notification.fraud_status;

        let dbStatus = 'PENDING';

        if (transactionStatus === 'capture' || transactionStatus === 'settlement') {
            if (fraudStatus === 'challenge') {
                dbStatus = 'PENDING';
            } else {
                dbStatus = 'SETTLEMENT';
            }
        } else if (transactionStatus === 'cancel' || transactionStatus === 'deny') {
            dbStatus = 'CANCEL';
        } else if (transactionStatus === 'expire') {
            dbStatus = 'EXPIRE';
        }

        // Cari transaksi terkait di database
        const localTx = await Transaction.findByPk(orderId);
        if (!localTx) return res.status(404).json({ message: "Transaksi tidak ditemukan" });

        // Update status transaksi di database
        localTx.status = dbStatus;
        localTx.payment_type = notification.payment_type;
        await localTx.save();

        // Jika transaksi sukses/lunas, daftarkan user ke kursus (Enrollment)
        // ... Di dalam file payment.controller.js (bagian webhook settlement):
if (dbStatus === 'SETTLEMENT') {
    // 1. Daftarkan siswa ke kelas
    await Enrollment.findOrCreate({ where: { user_id: localTx.user_id, course_id: localTx.course_id } });

    // 2. Ambil data kursus untuk tahu siapa pengajarnya dan berapa harganya
    const course = await Course.findByPk(localTx.course_id);
    
    if (course && course.instructor_id) {
        // Contoh bagi hasil platform enterprise: Pengajar dapat 80%, Platform 20%
        const shareForInstructor = parseFloat(course.price) * 0.80;

        // 3. Tambahkan nominal tersebut ke dompet digital sang Mentor
        const [wallet] = await InstructorWallet.findOrCreate({
            where: { user_id: course.instructor_id },
            defaults: { bank_name: '-', bank_account_number: '-', bank_account_name: '-' }
        });

        wallet.balance = parseFloat(wallet.balance) + shareForInstructor;
        await wallet.save();
    }
}

        res.status(200).json({ status: "OK" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
