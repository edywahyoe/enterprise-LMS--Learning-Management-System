require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Sequelize } = require('sequelize');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
require('./workers/certificate.worker');
const cookieParser = require('cookie-parser'); // Wajib untuk membaca cookies




const app = express();

app.use(helmet());
const allowedOrigins = [
    'http://localhost:5173', // Domain Frontend saat Development (Vite)
    'https://lmsplatformanda.com', // Domain Frontend saat Production
    'https://lmsplatformanda.com'
];
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 menit
    max: 100, // batasi setiap IP maksimal 100 request per windowMs
    message: "Terlalu banyak permintaan dari IP ini, silakan coba lagi nanti."
});
app.use('/api/', limiter);
app.use(cors({
    origin: function (origin, callback) {
        // Izinkan request tanpa origin (seperti mobile apps atau tools seperti Postman)
        if (!origin) return callback(null, true);
        
        if (allowedOrigins.indexOf(origin) !== -1) {
            callback(null, true);
        } else {
            callback(new Error('Diblokir oleh kebijakan CORS Enterprise'));
        }
    },
    credentials: true, // WAJIB TRUE: Mengizinkan browser mengirim & menerima Cookies via API
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

app.use(cookieParser());
app.use(express.json()); // Penting untuk parsing notification payload

// Koneksi Database
const sequelize = new Sequelize(process.env.DATABASE_URL, {
    dialect: 'postgres',
    logging: false
});

const authRoutes = require('./routes/auth.routes');
app.use('/api/auth', authRoutes);

const path = require('path');
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Daftarkan gerbang routing API utama
const apiRoutes = require('./routes/api.routes');
app.use('/api', apiRoutes);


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
