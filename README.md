# Inget Uang!! - Kokpit Navigasi Keuangan Dual-Mode

**Inget Uang!!** adalah aplikasi web pencatat keuangan pribadi berbasis **Local-First Progressive Web App (PWA)** yang dirancang untuk mencegah kebocoran pengeluaran harian melalui pendekatan psikologi perilaku (*behavioral finance*).

Aplikasi ini memiliki dua mesin logika berbeda yang disesuaikan dengan karakter arus kas pengguna: **Mode Pekerja** dan **Mode Pelajar**.

---

## Fitur Utama

### 1. Sistem Profil Lokal & Isolasi Data
- Pengguna dapat masuk menggunakan profil lokal dengan peran **Pekerja** atau **Pelajar**, lengkap dengan opsi keamanan PIN 4 angka.
- Seluruh data tersimpan langsung di perangkat pengguna (`localStorage`), tetap aman meskipun tab atau browser tertutup, dan berjalan penuh tanpa koneksi internet (*offline-first*).
- Tersedia 3 akun demo bawaan untuk pengujian cepat: pekerja umum, pekerja generasi *sandwich*, dan pelajar.

### 2. Mode Pekerja (Payday Cycle & Mesin Empati)
- **Jatah Harian & Burn-Rate Index:** Membagi sisa anggaran keinginan terhadap sisa hari menuju gajian berikutnya serta menghitung proyeksi tanggal habis (*Zero-Day*).
- **Konversi Jam Kerja:** Mengubah nominal pengeluaran menjadi jumlah jam kerja yang dikorbankan.
- **Dukungan Pekerja Sandwich:** Menyediakan pos kiriman keluarga rutin yang terkunci sejak awal siklus serta tag `#TulangPunggung` yang mengganti teguran tegas menjadi kalimat apresiasi suportif.

### 3. Mode Pelajar (Adaptive Runway)
- **Perhitungan Hibrida Uang Saku:** Saat pemasukan dicatat, pengguna dapat memilih durasi pemakaian (3, 7, 14, 30 hari) atau memilih opsi **Gak Pasti** untuk menghitung daya tahan saldo (*runway*) berdasarkan rata-rata pengeluaran harian.
- **Konversi Porsi Makan Kontekstual:** Pengingat sisa porsi makan hanya muncul secara otomatis saat daya tahan saldo masuk ke zona kritis (`<= 3` hari).
- **Penundaan Target Impian:** Menghitung mundurnya estimasi tercapainya barang impian setiap kali pengguna mencatat pengeluaran jajan.

### 4. Produktivitas & Laporan
- **Catat 3 Detik & Menu Klik Cepat:** Keypad besar dengan tombol `000`, menu pintas 1 ketukan yang dapat diedit sepenuhnya, serta notifikasi **BATAL (Undo)** 7 detik dari bawah layar lengkap dengan tombol tutup.
- **Audit Perilaku & Kalender 14 Hari:** Pemetaan tag pemicu emosi yang dipisahkan antara peran Pekerja dan Pelajar.
- **Ekspor & Backup:** Mendukung ekspor riwayat ke format CSV (siap buka di Excel) serta pencadangan dan pemulihan berkas JSON.

---

## Teknologi yang Digunakan

- **Frontend:** React 18, TypeScript, Vite
- **Styling:** Tailwind CSS, Lucide Icons
- **PWA & Offline:** Vite Plugin PWA (Workbox Service Worker & Web App Manifest)
- **Penyimpanan:** LocalStorage (Local-First Architecture)

---

## Cara Menjalankan di Komputer Lokal

1. Pastikan **Node.js** (versi 18 ke atas) sudah terpasang di komputer.
2. Ekstrak folder proyek ini lalu buka terminal di dalam folder `inget-uang`.
3. Pasang seluruh dependensi:
   ```bash
   npm install
   ```
4. Jalankan server pengembangan lokal:
   ```bash
   npm run dev
   ```
5. Buka alamat yang muncul di terminal (biasanya `http://localhost:5173`).

---

## Panduan Publikasi ke Vercel

1. Buat repositori baru di **GitHub** (misalnya bernama `inget-uang`).
2. Unggah seluruh isi folder `inget-uang` ke repositori GitHub tersebut.
3. Buka [vercel.com](https://vercel.com) dan masuk menggunakan akun GitHub.
4. Klik **Add New Project**, pilih repositori `inget-uang`, lalu klik **Deploy** (pengaturan build Vite sudah otomatis terbaca melalui `vercel.json`).
5. Setelah selesai, buka URL Vercel dari browser HP (Chrome/Safari) dan pilih **"Tambahkan ke Layar Utama"** untuk memasangnya sebagai aplikasi mandiri.
