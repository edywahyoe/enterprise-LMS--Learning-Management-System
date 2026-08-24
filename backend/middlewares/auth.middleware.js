const jwt = require('jsonwebtoken');
const { User } = require('../models');

// Middleware untuk memverifikasi apakah token JWT valid
const authenticateJWT = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Akses ditolak, token tidak disediakan' });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Cari user ke database untuk memastikan akun masih ada
        const user = await User.findByPk(decoded.id);
        if (!user) {
            return res.status(401).json({ message: 'User sudah tidak terdaftar' });
        }

        req.user = user; // Simpan data user ke object request
        next();
    } catch (error) {
        return res.status(403).json({ message: 'Token tidak valid atau kadaluwarsa' });
    }
};

// Middleware fleksibel untuk mengecek peran (Role) user
const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user || !allowedRoles.includes(req.user.role)) {
            return res.status(403).json({ message: 'Anda tidak memiliki hak akses untuk tindakan ini' });
        }
        next();
    };
};

module.exports = { authenticateJWT, authorizeRoles };
