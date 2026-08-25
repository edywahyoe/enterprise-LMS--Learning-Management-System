const { OAuth2Client } = require('google-auth-library');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { User } = require('../models');

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Helper function untuk generate JWT token aplikasi kita sendiri
const generateToken = (user) => {
    return jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
    );
};

// 1. Google OAuth Login/Register Handler
exports.googleLogin = async (req, res) => {
    try {
        const { idToken } = req.body; // Diterima dari Frontend setelah user login lewat Google SDK

        if (!idToken) {
            return res.status(400).json({ message: "ID Token Google diperlukan" });
        }

        // Verifikasi token ke server Google
        const ticket = await client.verifyIdToken({
            idToken: idToken,
            audience: process.env.GOOGLE_CLIENT_ID,
        });
        
        const payload = ticket.getPayload();
        const { sub: googleId, email, name, picture: avatar } = payload;

        // Cari atau buat user baru jika belum terdaftar (Dual Login Integration)
        let user = await User.findOne({ where: { email } });

        if (user) {
            // Jika user sebelumnya mendaftar via email lokal, tautkan ID Google-nya
            if (!user.google_id) {
                user.google_id = googleId;
                if (!user.avatar) user.avatar = avatar;
                await user.save();
            }
        } else {
            // Jika benar-benar user baru, daftarkan otomatis dengan peran default STUDENT
            user = await User.create({
                name,
                email,
                google_id: googleId,
                avatar,
                role: 'STUDENT',
                password_hash: null // Kosong karena autentikasi murni OAuth
            });
        }

        // Buat token JWT internal aplikasi
        const appToken = generateToken(user);

        res.status(200).json({
            message: "Login Google berhasil",
            token: appToken,
            user: { id: user.id, name: user.name, email: user.email, role: user.role, avatar: user.avatar }
        });

    } catch (error) {
        res.status(500).json({ message: "Autentikasi Google gagal", error: error.message });
    }
};

// 2. Registrasi Lokal Biasa (Sebagai pelengkap dual login)
exports.registerLocal = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) return res.status(400).json({ message: "Email sudah terdaftar" });

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        const newUser = await User.create({
            name,
            email,
            password_hash: passwordHash,
            role: role || 'STUDENT'
        });

        const token = generateToken(newUser);
        res.status(201).json({ token, message: "Registrasi sukses" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};


// 3. Login Lokal Biasa
exports.loginLocal = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ where: { email } });
        if (!user || !user.password_hash) {
            return res.status(400).json({ message: "Kredensial salah atau silakan login menggunakan Google" });
        }

        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) return res.status(400).json({ message: "Kredensial salah" });

        const token = generateToken(user);
        res.status(200).json({
            token,
            user: { id: user.id, name: user.name, email: user.email, role: user.role }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
// backend/controllers/auth.controller.js
const { InstructorWallet, sequelize } = require('../models');
const crypto = require('crypto');


// [STUDENT] Registrasi Siswa Lokal Biasa (Ekspres & Instan)
exports.registerStudent = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: "Semua kolom input wajib diisi." });
        }

        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ message: "Email sudah terdaftar di sistem." });
        }

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        const newStudent = await User.create({
            name,
            email,
            password_hash: passwordHash,
            role: 'STUDENT'
        });

        const token = generateToken(newStudent);
        res.status(201).json({
            success: true,
            message: "Registrasi siswa sukses.",
            token,
            user: { id: newStudent.id, name: newStudent.name, email: newStudent.email, role: newStudent.role }
        });
    } catch (error) {
        next(error);
    }
};

// [MENTOR] Registrasi Instruktur dengan Berkas Portofolio / CV Fisika (Multipart Form)
exports.registerMentor = async (req, res, next) => {
    const t = await sequelize.transaction();
    try {
        const { name, email, password, role,google_id, avatar, expertise, linkedin_url } = req.body;
        const cvFile = req.file; // Ditangkap oleh middleware multer multipart/form-data
        console.log("➡️ DATA MASUK REQ.BODY:", req.body);
        console.log("➡️ DATA FILE MASUK REQ.FILE:", req.file);

        if (!name || !email || !password || !expertise || !linkedin_url ) {
            return res.status(400).json({ message: "Semua kolom data profil pengajar wajib diisi." });
        }
        if (!cvFile) {
            return res.status(400).json({ message: "Dokumen resume CV/Portofolio wajib diunggah." });
        }

        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ message: "Email pengajar sudah terdaftar." });
        }

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // Secara default role di-set 'STUDENT' (Tertahan) agar tidak bisa jualan sebelum disetujui Admin via Dashboard Admin
        const newMentor = await User.create({
            name,
            email,
            password_hash: passwordHash,
            role: 'STUDENT', 
            google_id,
            avatar,
             expertise,
            linkedin_url,
            cv_url: `/uploads/cv/${cvFile.filename}` // Lokasi file tersimpan di server/S3
        }, { transaction: t });

        // Sediakan baris dompet kosong otomatis untuk mentor baru tersebut

        if (InstructorWallet) {
            await InstructorWallet.create({
                user_id: newMentor.id,
                balance: 0.00,
                bank_name: '-',
                bank_account_number: '-',
                bank_account_name: '-'
            }, { transaction: t });
        }

        await t.commit();
        res.status(201).json({
            success: true,
            message: "Aplikasi kemitraan instruktur berhasil diajukan. Akun Anda ditinjau Admin dalam 2x24 Jam."
        });
    } catch (error) {
        await t.rollback();
        next(error);
    }
};

// [ALL ROLES] Handler Lupa Password Aman (Enterprise Reset Mechanism)
exports.forgotPassword = async (req, res, next) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ where: { email } });

        if (!user) {
            return res.status(404).json({ message: "Alamat email tidak terdaftar di platform kami." });
        }

        // Generate token kriptografi sekali pakai berdurasi 15 menit
        const resetToken = crypto.randomBytes(32).toString('hex');
        const secureTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');
        
        user.reset_password_token = secureTokenHash;
        user.reset_password_expires = Date.now() + 15 * 60 * 1000; // 15 Menit kedaluwarsa
        await user.save();

        // INTEGRASI ENTERPRISE: Cetak tautan pengiriman (Kirim tautan ini via Nodemailer ke email user)
        console.log(`Tautan Pengaturan Ulang Sandi: https://lmsplatformanda.com{resetToken}`);

        res.status(200).json({
            success: true,
            message: "Instruksi pemulihan kata sandi telah dikirimkan ke email resmi Anda."
        });
    } catch (error) {
        next(error);
    }
};
