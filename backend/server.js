require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Sequelize } = require('sequelize');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
require('./workers/certificate.worker');

app.use(helmet());

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 menit
    max: 100, // batasi setiap IP maksimal 100 request per windowMs
    message: "Terlalu banyak permintaan dari IP ini, silakan coba lagi nanti."
});
app.use('/api/', limiter);

const app = express();
app.use(cors());
app.use(express.json()); // Penting untuk parsing notification payload

// Koneksi Database
const sequelize = new Sequelize(process.env.DATABASE_URL, {
    dialect: 'postgres',
    logging: false
});

// Import Routes
const paymentRoutes = require('./routes/payment.routes');
app.use('/api/payments', paymentRoutes);

const authRoutes = require('./routes/auth.routes');
app.use('/api/auth', authRoutes);

const progressRoutes = require('./routes/progress.routes');
app.use('/api/progress', progressRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, async () => {
    try {
        await sequelize.authenticate();
        console.log('Database terhubung dengan sukses.');
        console.log(`Server berjalan di port ${PORT}`);
    } catch (error) {
        console.error('Gagal menghubungkan database:', error);
    }
});
