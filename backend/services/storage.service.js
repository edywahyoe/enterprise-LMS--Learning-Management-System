// backend/services/storage.service.js
const { S3Client, PutObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");

const s3 = new S3Client({ region: process.env.AWS_REGION });

exports.getUploadPresignedUrl = async (fileName, fileType) => {
    const command = new PutObjectCommand({
        Bucket: process.env.AWS_BUCKET_NAME,
        Key: `courses/videos/${Date.now()}_${fileName}`,
        ContentType: fileType,
    });
    // URL ini valid selama 15 menit untuk dipakai frontend mengunggah file
    return await getSignedUrl(s3, command, { expiresIn: 900 }); 
};
