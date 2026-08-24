// backend/middlewares/error.middleware.js
module.exports = (err, req, res, next) => {
    console.error(err.stack);
    
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({
        success: false,
        message: err.message || "Terjadi kesalahan internal pada server",
        // Hanya tampilkan stack trace saat di mode development
        stack: process.env.NODE_ENV === 'development' ? err.stack : {}
    });
};
