import React, { useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { useNavigate } from 'react-router-dom';

export default function GoogleLoginButton() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleGoogleSuccess = async (credentialResponse) => {
        setLoading(true);
        setError(null);
        
        try {
            // credentialResponse.credential berisi ID Token dari Google
            const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/auth/google`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    idToken: credentialResponse.credential
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Gagal melakukan autentikasi Google");
            }

            // Simpan JWT token internal aplikasi ke LocalStorage
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));

            alert(`Selamat datang kembali, ${data.user.name}!`);
            
            // Redirect ke halaman katalog atau dashboard sesuai role
            if (data.user.role === 'INSTRUCTOR') {
                navigate('/instructor/dashboard');
            } else {
                navigate('/dashboard');
            }

        } catch (err) {
            setError(err.message);
            console.error("OAuth Error:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleError = () => {
        setError("Proses login dengan Google gagal dijalankan.");
    };

    return (
        <div className="w-full flex flex-col items-center justify-center my-4">
            {error && (
                <div className="mb-3 text-sm text-red-600 bg-red-50 p-2.5 rounded-lg border border-red-200 w-full text-center">
                    {error}
                </div>
            )}
            
            <div className="w-full flex justify-center">
                <GoogleLogin
                    onSuccess={handleGoogleSuccess}
                    onError={handleGoogleError}
                    useOneTap // Opsional: Mengaktifkan Google One Tap prompt di pojok kanan atas layar
                    theme="filled_blue"
                    shape="pill"
                    text="continue_with"
                />
            </div>
            
            {loading && <p className="text-xs text-gray-500 mt-2">Memverifikasi akun Anda...</p>}
        </div>
    );
}
