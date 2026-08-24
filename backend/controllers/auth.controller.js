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
