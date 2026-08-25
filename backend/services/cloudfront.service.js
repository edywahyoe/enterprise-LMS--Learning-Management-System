const { getSignedCookies } = require("@aws-sdk/cloudfront-signer");

exports.generateVideoAccessCookies = (courseId) => {
    const cloudFrontDomain = process.env.CLOUDFRONT_URL;
    const urlResource = `${cloudFrontDomain}/courses/${courseId}/*`; 
    const expirationTime = Math.floor(Date.now() / 1000) + (3 * 60 * 60); // 3 Jam

    const privateKey = process.env.CLOUDFRONT_PRIVATE_KEY.replace(/\\n/g, '\n');
    const keyPairId = process.env.CLOUDFRONT_KEY_PAIR_ID;

    const policy = JSON.stringify({
        Statement: [{
            Resource: urlResource,
            Condition: { DateLessThan: { "AWS:EpochTime": expirationTime } }
        }]
    });

    // 1. Dapatkan object kumpulan cookies dari AWS SDK
    const cookies = getSignedCookies({
        policy: policy,
        keyPairId: keyPairId,
        privateKey: privateKey,
    });

    // 2. Kembalikan data cookies berupa object mentah ke Controller
    return { cookies };
};
