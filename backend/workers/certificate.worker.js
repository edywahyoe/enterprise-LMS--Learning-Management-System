const { Worker } = require('bullmq');
const IORedis = require('ioredis');
const { generateAndUploadCertificate } = require('../services/certificate.service');
const { Enrollment, User, Course } = require('../models');

const connection = new IORedis(process.env.REDIS_URL || 'redis://127.0.0.1:6379',
    {
    maxRetriesPerRequest: null // <-- WAJIB DISEDIAKAN UNTUK BULLMQ
    });


const certificateWorker = new Worker('certificateGeneration', async (job) => {
    console.log(`[Worker] Memproses pembuatan sertifikat untuk Job ID: ${job.id}`);
    
    const { enrollmentId, userId, courseId } = job.data;

    // 1. Tarik data nama siswa dan judul kelas dari database
    const user = await User.findByPk(userId);
    const course = await Course.findByPk(courseId);

    if (!user || !course) {
        throw new Error('Data user atau kursus tidak ditemukan di database.');
    }

    // 2. Jalankan service pembuat PDF sertifikat & upload ke S3
    const certificateUrl = await generateAndUploadCertificate(user.name, course.title, enrollmentId);

    // 3. Simpan URL sertifikat S3 yang sudah jadi ke dalam baris tabel enrollment terkait
    await Enrollment.update(
        { certificate_url: certificateUrl },
        { where: { id: enrollmentId } }
    );

    console.log(`[Worker] Sukses! Sertifikat untuk ${user.name} telah diterbitkan.`);
}, { connection });

// Event listener untuk memantau error siber di level worker
certificateWorker.on('failed', (job, err) => {
    console.error(`[Worker Error] Job ${job.id} gagal dikerjakan: ${err.message}`);
});

module.exports = certificateWorker;
