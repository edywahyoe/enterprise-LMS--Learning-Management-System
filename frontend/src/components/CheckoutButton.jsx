import React, { useState } from 'react';

export default function CheckoutButton({ courseId }) {
    const [loading, setLoading] = useState(false);

    const handlePayment = async () => {
        setLoading(true);
        try {
            // 1. Panggil backend untuk membuat transaksi & dapatkan snap_token
            const response = await fetch('http://localhost:5000/api/payments/checkout', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}` // token JWT user
                },
                body: JSON.stringify({ courseId })
            });

            const data = await response.json();

            if (!response.ok) throw new Error(data.message || "Gagal checkout");

            // 2. Triger Pop-up Snap Midtrans menggunakan object global window.snap
            window.snap.pay(data.token, {
                onSuccess: function (result) {
                    alert("Pembayaran Berhasil! Silakan cek dashboard kelas Anda.");
                    console.log(result);
                    // Redirect ke dashboard atau reload halaman
                },
                onPending: function (result) {
                    alert("Menunggu pembayaran Anda.");
                    console.log(result);
                },
                onError: function (result) {
                    alert("Pembayaran gagal, silakan coba lagi.");
                    console.log(result);
                },
                onClose: function () {
                    alert('Anda menutup halaman pembayaran sebelum menyelesaikannya.');
                }
            });

        } catch (error) {
            alert(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <button
            onClick={handlePayment}
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition duration-200 disabled:opacity-50"
        >
            {loading ? "Memproses..." : "Beli Kursus Sekarang"}
        </button>
    );
}
