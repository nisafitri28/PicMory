# PicMory Studio Premium Membership v5

Versi ini menambahkan sistem langganan frame premium pada prototipe PicMory.

## Cara menjalankan

1. Ekstrak ZIP ke folder baru.
2. Klik dua kali `JALANKAN_DI_WINDOWS.bat`.
3. Browser akan membuka `http://127.0.0.1:5518/?preview=premium-v5`.
4. Biarkan jendela Command Prompt server tetap terbuka.

Jika Python belum tersedia, buka `BUKA_TANPA_SERVER.html` sebagai alternatif.

## Fitur premium yang ditambahkan

- Halaman khusus PicMory Premium.
- Paket bulanan Rp19.000 dan tahunan Rp149.000.
- Simulasi checkout dengan QRIS, e-wallet, virtual account, serta kartu.
- Status langganan, tanggal berakhir, dan perpanjangan otomatis.
- Frame premium terkunci untuk akun gratis.
- Frame otomatis terbuka setelah aktivasi langganan demo.
- Banner Premium pada beranda.
- Kartu Premium dan menu Langganan Premium pada halaman profil.
- Filter Premium dan Gratis pada katalog frame.
- Notifikasi setelah langganan aktif.
- Struktur tabel subscription dan payment pada schema Supabase.

## Catatan penting

Pembayaran pada versi ini masih berupa simulasi front-end. Tombol aktivasi tidak memotong saldo. Untuk produksi, hubungkan proses checkout ke backend dan payment gateway seperti Midtrans atau Xendit. Status premium harus divalidasi dari server, bukan hanya dari localStorage.

Service worker tetap dinonaktifkan agar browser tidak menampilkan file versi lama.
