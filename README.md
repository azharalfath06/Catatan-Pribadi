# Catatan Pribadi — Flutter + Node.js + Express + MySQL

Aplikasi catatan pribadi dengan fitur tambah, tampilkan, ubah, hapus, pencarian, dan favorit.

## Struktur
- `frontend/` — aplikasi Flutter
- `backend/` — REST API Node.js + Express
- `database/catatan_pribadi.sql` — database dan tabel MySQL

## 1. Persiapan
Pastikan sudah memasang:
- Flutter SDK dan Android Studio (untuk Android SDK/emulator)
- Visual Studio Code + ekstensi Flutter dan Dart
- Node.js versi LTS
- MySQL Server (misalnya MySQL Workbench atau XAMPP)

## 2. Buat database
Jalankan MySQL, lalu buka MySQL Workbench/phpMyAdmin dan impor file:
`database/catatan_pribadi.sql`

Atau jalankan:
```sql
SOURCE /path/ke/catatan_pribadi.sql;
```

## 3. Jalankan backend
Buka terminal VS Code pada folder `backend`:
```bash
npm install
```
Salin `.env.example` menjadi `.env`, lalu sesuaikan konfigurasi MySQL:
```env
PORT=3000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=catatan_pribadi
```
Jalankan:
```bash
npm run dev
```
Tes melalui browser: `http://localhost:3000/api/health`

Backend harus aktif selama aplikasi digunakan.

### Jalankan backend otomatis saat folder dibuka di VS Code

Konfigurasi `.vscode/tasks.json` menjalankan `npm run dev` otomatis saat folder proyek dibuka. Jika VS Code meminta izin, pilih **Allow Automatic Tasks**. Pastikan MySQL sudah aktif dan file `backend/.env` sudah dikonfigurasi. Untuk menghentikan backend, hentikan task di terminal VS Code.

## 4. Siapkan dan jalankan Flutter
Folder `frontend` berisi source code aplikasi. Buat dahulu file platform Flutter (Android/Web) satu kali:
```bash
cd frontend
flutter create . --platforms=android,web
```
Setelah perintah tersebut, pastikan konfigurasi izin internet dan HTTP lokal pada `android/app/src/main/AndroidManifest.xml` tetap seperti contoh yang disertakan pada proyek (khususnya `INTERNET` dan `usesCleartextTraffic`).

Kemudian jalankan:
```bash
flutter pub get
flutter run
```

### Pengaturan alamat API
Alamat API otomatis dipilih untuk Flutter Web (mengikuti hostname browser), Android Emulator (`http://10.0.2.2:3000/api`), dan aplikasi desktop (`http://localhost:3000/api`).

Untuk HP fisik, ganti alamat di `frontend/lib/config/api_config.dart` dengan IP lokal komputer, misalnya `http://192.168.1.10:3000/api`. Pastikan HP dan komputer berada pada Wi-Fi yang sama dan firewall mengizinkan port 3000.

Untuk build Android, backend tetap harus dapat dijangkau dari perangkat. Jangan gunakan `localhost` pada HP fisik karena itu menunjuk ke HP itu sendiri.

## 5. Endpoint API
| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/notes` | Semua catatan; mendukung `?search=kata` dan `?favorite=true` |
| GET | `/api/notes/:id` | Detail catatan |
| POST | `/api/notes` | Tambah catatan |
| PUT | `/api/notes/:id` | Ubah catatan |
| PATCH | `/api/notes/:id/favorite` | Ubah status favorit |
| DELETE | `/api/notes/:id` | Hapus catatan |
| GET | `/api/health` | Cek server |

Contoh body POST/PUT:
```json
{
  "title": "Belajar Flutter",
  "content": "Mempelajari widget dan REST API",
  "is_favorite": false
}
```

## Catatan
- Database menggunakan tabel `notes` dengan kolom `id`, `title`, `content`, `is_favorite`, `created_at`, dan `updated_at`.
- API memvalidasi judul dan isi catatan.
- Ini adalah starter project untuk pembelajaran. Untuk penggunaan publik/produksi, tambahkan autentikasi, otorisasi per pengguna, HTTPS, validasi lanjutan, dan pengelolaan rahasia yang aman.
