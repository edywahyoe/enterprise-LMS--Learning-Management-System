import React, { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';

export default function SecureVideoPlayer({ courseId, lessonVideoKey, onTimeUpdate }) {
    const videoRef = useRef(null);
    const [authError, setAuthError] = useState(null);
    const [isAuthorized, setIsAuthorized] = useState(false);
    const [videoUrl, setVideoUrl] = useState('');

    useEffect(() => {
        const authorizeAndLoadVideo = async () => {
            try {
                // 1. Minta backend menyuntikkan CloudFront Signed Cookies
                const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/courses/${courseId}/authorize-stream`, {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    },
                      credentials: 'include' 
                });

                const data = await response.json();
                if (!response.ok) throw new Error(data.message || "Gagal otentikasi CDN");

                // 2. Set URL target mengarah ke CDN CloudFront (berkas master .m3u8)
                const fullM3u8Url = `${data.base_cdn_url}/${lessonVideoKey}/master.m3u8`;
                setVideoUrl(fullM3u8Url);
                setIsAuthorized(true);

            } catch (err) {
                setAuthError(err.message);
                console.error("CDN Auth Error:", err);
            }
        };

        authorizeAndLoadVideo();
    }, [courseId, lessonVideoKey]);

    useEffect(() => {
        if (!isAuthorized || !videoUrl || !videoRef.current) return;

        let hls;
        const videoElement = videoRef.current;

        // 3. Jika Browser mendukung Engine HLS.js (Chrome, Firefox, Edge, Android)
        if (Hls.isSupported()) {
            hls = new Hls({
                // PENTING: Memaksa XHR mengirimkan Signed Cookies ke CloudFront CDN
                xhrSetup: function (xhr, url) {
                    xhr.withCredentials = true; 
                }
            });

            hls.loadSource(videoUrl);
            hls.attachMedia(videoElement);
            
            hls.on(Hls.Events.ERROR, function (event, data) {
                if (data.fatal) {
                    console.error("Masalah fatal pada enkripsi berkas streaming:", data);
                }
            });
        } 
        // 4. Jika Browser mendukung HLS bawaan / Native (Safari Mac/iOS)
        else if (videoElement.canPlayType('application/vnd.apple.mpegurl')) {
            videoElement.src = videoUrl;
            // Catatan: Safari otomatis mengirimkan cookies pihak ketiga jika satu domain utama
        }

        return () => {
            if (hls) {
                hls.destroy();
            }
        };
    }, [isAuthorized, videoUrl]);

    if (authError) {
        return (
            <div className="aspect-video w-full flex flex-col items-center justify-center bg-gray-900 border border-red-900/50 rounded-xl text-red-400 p-6">
                <svg className="w-12 h-12 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m0 4h.01M5.938 18.062L18.062 5.938M3 12a9 9 0 1118 0 9 9 0 01-18 0z" /></svg>
                <p className="font-semibold text-center">{authError}</p>
            </div>
        );
    }

    return (
        <div className="aspect-video w-full rounded-xl overflow-hidden bg-black shadow-2xl relative">
            <video
                ref={videoRef}
                controls
                onTimeUpdate={onTimeUpdate}
                className="w-full h-full object-contain"
                controlsList="nodownload texttrack" // Menghilangkan tombol unduh bawaan browser
                disablePictureInPicture // Mempersulit perekaman layar via PiP mode
            />
            {/* Watermark Dinamis untuk mempersulit perekaman kamera (Screen Recording) */}
            <div className="absolute bottom-4 right-4 pointer-events-none opacity-20 text-xs text-white font-mono select-none">
                LMS Protected Content - User ID: {localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')).id : 'Guest'}
            </div>
        </div>
    );
}
