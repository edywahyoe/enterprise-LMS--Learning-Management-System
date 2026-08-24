const cookieOptions = {
    httpOnly: true, // Mengamankan cookie dari pencurian lewat JavaScript (XSS)
    secure: true,   // WAJIB TRUE: Cookie hanya akan terkirim jika lewat jaringan HTTPS
    sameSite: 'None', // WAJIB 'None': Mengizinkan cookie dikirim antar subdomain yang berbeda
    
    // PENTING: Gunakan tanda titik (.) di depan domain utama Anda 
    // agar cookie ini berlaku untuk ALL SUBDOMAINS (api, media, app)
    domain: process.env.NODE_ENV === 'production' ? '.lmsplatformanda.com' : 'localhost',
    
    path: '/', // Berlaku untuk semua path URL
    maxAge: 3 * 60 * 60 * 1000 // Kedaluwarsa dalam 3 jam (sesuai durasi Signed Cookies AWS)
};

// Kirim ke browser pelanggan
res.cookie("CloudFront-Policy", cookies["CloudFront-Policy"], cookieOptions);
