const PDFDocument = require('pdfkit');
const { S3Client } = require('@aws-sdk/client-s3');
const { Upload } = require('@aws-sdk/lib-storage');
const { PassThrough } = require('stream');

const s3 = new S3Client({ region: process.env.AWS_REGION });

exports.generateAndUploadCertificate = async (studentName, courseTitle, enrollmentId) => {
    return new Promise((resolve, reject) => {
        // 1. Inisialisasi dokumen PDF dengan orientasi Landscape khas sertifikat
        const doc = new PDFDocument({ layout: 'landscape', size: 'A4' });
        
        // Gunakan PassThrough stream untuk menjembatani PDFKit langsung ke AWS S3
        const stream = new PassThrough();
        doc.pipe(stream);

        // 2. Proses Desain Sertifikat (Menggunakan koordinat X, Y)
        // Tambahkan bingkai / border luar
        doc.rect(20, 20, doc.page.width - 40, doc.page.height - 40).lineWidth(4).stroke('#1E3A8A');
        // Bingkai dalam
        doc.rect(30, 30, doc.page.width - 60, doc.page.height - 60).lineWidth(1).stroke('#F59E0B');

        // Konten Teks
        doc.moveDown(4);
        doc.font('Helvetica-Bold').fontSize(40).fillColor('#1E3A8A').text('SERTIFIKAT KELULUSAN', { align: 'center' });
        
        doc.moveDown(1);
        doc.font('Helvetica').fontSize(16).fillColor('#4B5563').text('Sertifikat ini dengan bangga diberikan kepada:', { align: 'center' });
        
        doc.moveDown(1.5);
        doc.font('Helvetica-Bold').fontSize(28).fillColor('#111827').text(studentName, { align: 'center' });
        
        doc.moveDown(1);
        doc.font('Helvetica').fontSize(16).fillColor('#4B5563').text('Atas keberhasilannya menyelesaikan materi pelatihan untuk kursus:', { align: 'center' });
        
        doc.moveDown(1);
        doc.font('Helvetica-Bold').fontSize(22).fillColor('#B45309').text(`"${courseTitle}"`, { align: 'center' });
        
        doc.moveDown(3);
        doc.font('Helvetica-Oblique').fontSize(12).fillColor('#9CA3AF').text(`ID Sertifikat: CERT-${enrollmentId}-${Date.now()}`, { align: 'center' });

        // Akhiri penulisan PDF stream
        doc.end();

        // 3. Konfigurasi unggah otomatis ke S3 via Lib-Storage Upload
        const s3Key = `certificates/CERT-${enrollmentId}.pdf`;
        const parallelUploads3 = new Upload({
            client: s3,
            params: {
                Bucket: process.env.AWS_BUCKET_NAME,
                Key: s3Key,
                Body: stream,
                ContentType: 'application/pdf',
                ACL: 'public-read' // Agar file bisa diunduh via URL publik
            },
        });

        parallelUploads3.done()
            .then(data => {
                console.log(`Sertifikat berhasil diunggah ke S3: ${data.Location}`);
                resolve(data.Location); // Mengembalikan URL sertifikat S3
            })
            .catch(err => {
                console.error("Gagal mengunggah ke S3:", err);
                reject(err);
            });
    });
};