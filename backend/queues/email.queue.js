// backend/queues/email.queue.js
const Queue = require('bull');
const emailQueue = new Queue('emailNotification', process.env.REDIS_URL);

// Pemicu antrean saat siswa sukses membeli kelas
exports.sendWelcomeEmailJob = (userEmail, courseTitle) => {
    emailQueue.add({ email: userEmail, subject: `Selamat Datang di Kelas ${courseTitle}` });
};

// Worker yang memproses antrean di latar belakang
emailQueue.process(async (job) => {
    // Logika pengiriman email menggunakan Nodemailer atau SendGrid
    await sendEmailService(job.data.email, job.data.subject);
});
