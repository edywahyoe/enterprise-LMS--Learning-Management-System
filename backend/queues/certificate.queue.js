const { Queue } = require('bullmq');
const IORedis = require('ioredis');

// Hubungkan ke Redis Server
const connection = new IORedis(process.env.REDIS_URL || 'redis://127.0.0.1:6379',
{
    maxRetriesPerRequest: null 
});


const certificateQueue = new Queue('certificateGeneration', { connection });

// Fungsi global untuk dipanggil di Controller saat siswa lulus
const addCertificateJob = async (data) => {
    await certificateQueue.add('generate', data, {
        attempts: 3, // Coba ulang maksimal 3 kali jika gagal
        backoff: { type: 'exponential', delay: 5000 } // Jeda waktu coba ulang (5 detik)
    });
};

module.exports = { addCertificateJob };
