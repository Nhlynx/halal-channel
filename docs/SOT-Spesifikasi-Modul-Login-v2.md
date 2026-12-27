# Single Source of Truth (SOT) v2 — Spesifikasi Perombakan Total Modul Login, Registrasi & Pemulihan Akun

## 1. Orientasi dan Latar Belakang Perombakan (v2)

Modul Autentikasi merupakan gerbang keamanan utama (*gatekeeper*) pada platform **Halal Channel** (*halalchannel.id*) dan ekosistem digital **RPNN Depok**. Pada spesifikasi versi pertama (`v1`), modul ini baru memetakan alur dasar *login* menggunakan akun *dummy* tanpa implementasi nyata untuk registrasi email aktif maupun pemulihan kata sandi (*Lupa Password*).

Perombakan total pada versi `v2` ini dirancang untuk menjembatani kebutuhan **pengujian UAT/demo** sekaligus **keamanan operasional nyata** melalui tiga pilar utama:

1. **Skema Autentikasi Hibrida (*Dummy* + Email Sungguhan):** Mempertahankan akun *dummy* bawaan (*seeder*) untuk kemudahan demo cepat, sekaligus membuka registrasi dan pemulihan kata sandi berbasis email aktif bagi pengguna sungguhan.
2. **Isolasi Total Jalur Login vs. Jalur Email:** Memisahkan sepenuhnya proses autentikasi utama (`/api/auth/login`) dari layanan pengiriman email (`/api/auth/forgot-password`), sehingga gangguan pada layanan email tidak pernah melumpuhkan sistem *login*.
3. **Keamanan Berlapis & Mitigasi Skenario Buruk:** Menerapkan *hashing* token reset, pembatasan laju permintaan (*rate limiting*), proteksi anti-enumerasi, serta pengamanan akun demo agar tidak dapat dibajak saat pengujian terbuka.

Arsitektur teknis tetap selaras dengan ekosistem platform: **React + Vite + daisyUI/Tailwind CSS** pada sisi *frontend*, **Express.js** pada sisi *backend*, serta **Prisma ORM + MySQL** dengan pengenal unik UUID `CHAR(36)`.

---

## 2. Spesifikasi Antarmuka dan Alur Pengguna (UI/UX)

Antarmuka autentikasi mencakup empat rute utama yang terhubung satu sama lain dan mengadopsi pola UX dari platform rujukan *LetsGoHalal*.

### 2.1. Peta Rute dan Komponen Antarmuka

| Rute / Mode | Komponen Utama | Elemen Antarmuka & Perilaku Visual |
| :--- | :--- | :--- |
| **`/login`** *(atau Modal Overlay)* | `LoginForm.jsx` | Logo Halal Channel, judul *"Welcome back!"*, opsi OAuth (*Continue with Google/Facebook* jika diaktifkan), input `Email`, input `Password` dengan ikon mata (*show/hide*), checkbox *"Keep me logged in"*, tautan *"Forgot your password?"* ke `/forgot-password`, tombol *"Log in"* dengan *loading spinner*, serta tautan ke `/register`. |
| **`/register`** | `RegisterForm.jsx` | Input `Nama Lengkap`, `Email` (validasi format email aktif), `Password` (minimal 8 karakter dengan indikator kekuatan), `Konfirmasi Password`, checkbox persetujuan *Terms & Privacy Policy*, serta tombol *"Create Account"*. |
| **`/forgot-password`** | `ForgotPasswordForm.jsx` | Penjelasan singkat (*"Masukkan alamat email terdaftar untuk menerima tautan pengaturan ulang kata sandi"*), input `Email`, tombol *"Kirim Tautan Reset"*, dan banner umpan balik generik yang tidak membocorkan status keberadaan email. |
| **`/reset-password`** | `ResetPasswordForm.jsx` | Membaca parameter `?token=...` dari URL, menyediakan input `Password Baru` dan `Konfirmasi Password Baru`, tombol *"Simpan Kata Sandi"*, serta pengalihan otomatis ke `/login` setelah berhasil. |

### 2.2. Validasi Input Berlapis (*Client-Side* & *Server-Side*)

| Input Field | Validasi Frontend (React) | Validasi Backend (Express) | Pesan Kesalahan Visual |
| :--- | :--- | :--- | :--- |
| **Nama Lengkap** | Wajib diisi, min. 3 karakter. | `trim()`, panjang 3–100 karakter. | *"Nama lengkap minimal 3 karakter."* |
| **Email** | Wajib diisi, format regex email valid. | `trim().toLowerCase()`, validasi format email. | *"Masukkan alamat email yang valid."* |
| **Password** | Wajib diisi, min. 8 karakter (disarankan kombinasi huruf & angka). | Wajib string, min. 8 karakter sebelum di-hash `bcrypt`. | *"Kata sandi minimal 8 karakter."* |
| **Konfirmasi Password** | Harus sama persis dengan input `Password`. | Validasi kecocokan sebelum pemrosesan hash. | *"Konfirmasi kata sandi tidak cocok."* |

---

## 3. Pembaruan Model Data Prisma (`schema-v2.prisma`)

Agar kompatibel dengan data yang sudah ada (*backward-compatible*), penambahan kolom pada model `User` bersifat opsional (*nullable*) atau memiliki nilai bawaan (*default*). Akun lama maupun akun *dummy* tetap dapat langsung digunakan tanpa migrasi ulang data kredensial.

```prisma
model Role {
  id        String   @id @default(uuid()) @db.Char(36)
  namaRole  String   @unique @map("nama_role") @db.VarChar(50)
  deskripsi String?  @db.Text
  users     User[]

  @@map("roles")
}

model User {
  id                  String    @id @default(uuid()) @db.Char(36)
  roleId              String    @map("role_id") @db.Char(36)
  namaLengkap         String    @map("nama_lengkap") @db.VarChar(100)
  email               String    @unique @db.VarChar(100)
  password            String    @db.VarChar(255)
  fotoProfil          String?   @map("foto_profil") @db.VarChar(255)
  isDummy             Boolean   @default(false) @map("is_dummy")
  resetTokenHash      String?   @map("reset_token_hash") @db.VarChar(255)
  resetTokenExpires   DateTime? @map("reset_token_expires")
  failedLoginAttempts Int       @default(0) @map("failed_login_attempts")
  lockedUntil         DateTime? @map("locked_until")
  createdAt           DateTime  @default(now()) @map("created_at")
  updatedAt           DateTime  @updatedAt @map("updated_at")

  role Role @relation(fields: [roleId], references: [id])

  @@index([resetTokenHash])
  @@map("users")
}
```

**Penjelasan Atribut Baru:**
* `isDummy`: Menandai akun bawaan (*seeder*) untuk keperluan demo/UAT (misalnya `admin@rpnn.depok.go.id`) agar dilindungi dari perubahan kata sandi melalui fitur Lupa Password publik.
* `resetTokenHash` & `resetTokenExpires`: Menyimpan hasil *hash* SHA-256 dari token reset (bukan token mentah) beserta batas waktu kedaluwarsanya.
* `failedLoginAttempts` & `lockedUntil`: Mencatat kegagalan *login* beruntun untuk menahan serangan *brute-force*.

---

## 4. Arsitektur Teknikal & Isolasi Alur Sistem

### 4.1. Prinsip Isolasi Jalur (*Fault Isolation*)

Jalur **Login** dan jalur **Lupa Password** dipisahkan secara ketat:
* **Jalur Login (`POST /api/auth/login`)** hanya berkomunikasi dengan database MySQL dan pustaka `bcryptjs`/`jsonwebtoken`. Jalur ini **tidak memiliki ketergantungan** terhadap layanan SMTP atau penyedia email pihak ketiga.
* **Jalur Lupa Password (`POST /api/auth/forgot-password`)** menjalankan pengiriman email di dalam blok `try-catch` dengan batas *timeout* singkat (maksimal **8 detik**). Jika layanan email gagal merespons, server mencatat *log* kesalahan secara internal tanpa menjatuhkan proses aplikasi utama.

### 4.2. Alur Kerja Login (`POST /api/auth/login`)

1. *Backend* membersihkan input `email` (`trim().toLowerCase()`) dan mencari data pada tabel `users` beserta relasi `role`.
2. Jika akun ditemukan, periksa apakah `lockedUntil` masih aktif (lebih besar dari waktu saat ini). Jika masih terkunci, kembalikan status `429 Too Many Requests` beserta sisa waktu tunggu.
3. Bandingkan `password` masukan dengan *hash* di database menggunakan `bcrypt.compare()`.
4. Jika salah: tambahkan nilai `failedLoginAttempts`. Apabila mencapai batas (misalnya **5 kali berturut-turut**), atur `lockedUntil` selama **15 menit** dan kembalikan `401 Unauthorized` dengan pesan generik.
5. Jika cocok: reset `failedLoginAttempts` menjadi `0` dan `lockedUntil` menjadi `null`, terbitkan token JWT (`id`, `email`, `roleId`, `namaRole`) dengan masa berlaku **24 jam** (atau **7 hari** jika `rememberMe: true`), lalu kembalikan `200 OK`.

### 4.3. Alur Kerja Registrasi Mandiri (`POST /api/auth/register`)

1. Validasi kelengkapan `namaLengkap`, `email`, dan `password` (min. 8 karakter).
2. Periksa apakah `email` sudah terdaftar. Jika sudah ada, kembalikan `409 Conflict` dengan pesan *"Email sudah terdaftar. Silakan masuk atau gunakan email lain."*
3. **Pencegahan Eskalasi Hak Akses (*Privilege Escalation*):** *Backend* **wajib mengabaikan** properti `role` atau `roleId` apa pun yang mungkin disisipkan dari *request body* klien, dan selalu mengambil ID peran `User` secara langsung dari tabel `roles`.
4. Hash kata sandi menggunakan `bcryptjs` (*salt round* minimal `10`), simpan pengguna baru dengan `isDummy: false`, dan kembalikan `201 Created`.

### 4.4. Alur Kerja Permintaan Reset Password (`POST /api/auth/forgot-password`)

1. Validasi format `email`.
2. Cari pengguna berdasarkan `email`.
3. **Perlindungan Akun Dummy & Anti-Enumerasi:**
   * Jika pengguna **tidak ditemukan** ATAU memiliki flag **`isDummy === true`**, sistem **tidak mengirim email** dan langsung mengembalikan `200 OK` dengan pesan standar: *"Jika email terdaftar, tautan pengaturan ulang kata sandi telah dikirim ke kotak masuk Anda."*
4. Jika pengguna valid dan `isDummy === false`:
   * Buat token acak kriptografis: `rawToken = crypto.randomBytes(32).toString('hex')`.
   * Buat versi *hash* untuk disimpan ke database: `tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex')`.
   * Simpan `resetTokenHash = tokenHash` dan `resetTokenExpires = Date.now() + 15 * 60 * 1000` (berlaku **15 menit**).
   * Kirim email berisi tautan `${FRONTEND_URL}/reset-password?token=${rawToken}` melalui layanan email transaksional (API Resend/Brevo atau SMTP Nodemailer).
5. Kembalikan respons `200 OK` yang seragam.

### 4.5. Alur Kerja Pembaruan Password (`POST /api/auth/reset-password`)

1. Terima `token` dan `newPassword` dari *body*. Validasi panjang `newPassword` minimal 8 karakter.
2. Hitung *hash* SHA-256 dari `token` masukan.
3. Cari pengguna di database yang memiliki `resetTokenHash` cocok **DAN** `resetTokenExpires > new Date()`.
4. Jika tidak ditemukan atau sudah kedaluwarsa, kembalikan `400 Bad Request` dengan pesan *"Tautan reset tidak valid atau sudah kedaluwarsa."*
5. Hash `newPassword` dengan `bcryptjs`, perbarui kolom `password`, **hapus `resetTokenHash` dan `resetTokenExpires` menjadi `null`** (*single-use*), serta reset `failedLoginAttempts = 0` dan `lockedUntil = null`.
6. Kembalikan `200 OK` dengan pesan *"Kata sandi berhasil diperbarui. Silakan masuk menggunakan kata sandi baru."*

---

## 5. Spesifikasi Kontrak API (*API Contract*)

### 5.1. Ringkasan Endpoint Autentikasi

| Endpoint | Metode | Rate Limit | Fungsi Utama |
| :--- | :---: | :--- | :--- |
| `/api/auth/login` | `POST` | Maks. 10 req / 15 menit per IP | Verifikasi kredensial & penerbitan JWT. |
| `/api/auth/register` | `POST` | Maks. 5 req / jam per IP | Pendaftaran akun baru dengan peran default `User`. |
| `/api/auth/forgot-password` | `POST` | Maks. 3 req / 15 menit per IP/email | Pembuatan token reset & pengiriman email pemulihan. |
| `/api/auth/reset-password` | `POST` | Maks. 5 req / 15 menit per IP | Validasi token & penyimpanan kata sandi baru. |

### 5.2. Pemetaan Kode Status HTTP & Penanganan Error

| Kode Status | Skenario Pemicu | Pesan Response (`message`) |
| :---: | :--- | :--- |
| **200 OK** | Login berhasil, reset password berhasil, atau permintaan forgot-password diproses. | Disesuaikan per endpoint (*non-enumerative* pada forgot-password). |
| **201 Created** | Registrasi pengguna baru berhasil. | `"Pendaftaran berhasil. Silakan masuk ke akun Anda."` |
| **400 Bad Request** | Input tidak valid, password < 8 karakter, atau token reset tidak valid/kedaluwarsa. | `"Tautan reset tidak valid atau sudah kedaluwarsa."` |
| **401 Unauthorized** | Email tidak ditemukan atau password `bcrypt` salah saat login. | `"Email atau kata sandi tidak sesuai."` |
| **409 Conflict** | Email sudah dipakai saat mendaftar di `/register`. | `"Email sudah terdaftar."` |
| **429 Too Many Requests** | Melebihi batas *rate limit* atau akun terkunci sementara akibat gagal login 5x. | `"Terlalu banyak percobaan. Silakan coba lagi dalam 15 menit."` |
| **500 Internal Error** | Kegagalan koneksi database atau kesalahan tak terduga di server. | `"Terjadi kesalahan pada server. Silakan coba beberapa saat lagi."` |

---

## 6. Kebijakan Keamanan Berlapis (*Defense-in-Depth*)

1. **Perlindungan Kredensial & Token:**
   * Kata sandi wajib di-hash dengan `bcryptjs` (*salt round* >= 10).
   * Token reset password tidak boleh disimpan dalam bentuk *plain text* di database; wajib di-hash menggunakan **SHA-256** agar jika database bocor, penyerang tetap tidak bisa menggunakan token tersebut.
   * Token reset berlaku maksimal **15–30 menit** dan langsung hangus setelah satu kali pemakaian (*single-use*).
2. **Anti-Enumerasi Akun:**
   * Baik halaman `/login` maupun `/forgot-password` tidak boleh memberi petunjuk apakah sebuah alamat email terdaftar atau tidak di dalam sistem.
3. **Pencegahan *Brute-Force* & *Spam*:**
   * Terapkan *middleware* pembatas laju (seperti `express-rate-limit`) pada seluruh rute `/api/auth/*` serta penguncian akun sementara setelah 5 kali kegagalan *login*.
4. **Manajemen Rahasia (`.env` Hygiene):**
   * Seluruh kunci rahasia (`JWT_SECRET`, `EMAIL_API_KEY` atau `SMTP_PASS`, `DATABASE_URL`, `FRONTEND_URL`) wajib disimpan di file `.env` pada server lokal maupun panel *hosting*, dan **wajib** terdaftar di `.gitignore`.

---

## 7. Matriks Antisipasi Skenario Buruk & Rencana Mitigasi

Tabel berikut merangkum skenario kegagalan atau penyalahgunaan yang paling mungkin terjadi saat pengujian UAT maupun operasional nyata, beserta langkah mitigasinya di kode:

| No | Skenario Buruk (*Worst-Case*) | Dampak Jika Tidak Ditangani | Langkah Mitigasi Teknis |
| :---: | :--- | :--- | :--- |
| **1** | **Server SMTP/Email *timeout* atau diblokir penyedia *cloud* saat demo** | Endpoint menggantung lama, muncul error `500`, atau mengganggu alur pengguna. | Gunakan layanan Email API berbasis HTTPS (Resend/Brevo) daripada port SMTP standar; bungkus pengiriman email dengan `try-catch` dan *timeout* 8 detik agar server tidak *hang*. |
| **2** | **Penguji UAT mencoba mereset password akun *dummy* Admin (`admin@rpnn.depok.go.id`)** | Kata sandi Admin berubah atau tidak bisa dipakai lagi oleh penguji lain saat demo. | Tambahkan flag `isDummy: true` pada akun demo di database. Endpoint `/forgot-password` menolak mengirim email reset untuk akun berflag `isDummy` dan hanya mengembalikan pesan normatif. |
| **3** | ***Spam* / *Email Bombing* pada fitur Lupa Password** | Kuota pengiriman email gratis habis seketika atau akun pengirim diblokir penyedia layanan. | Pasang `express-rate-limit` ketat (maks. 3 permintaan per 15 menit per IP/email) pada `/api/auth/forgot-password`. |
| **4** | **Kebocoran `SMTP_PASS` atau `API Key` ke repositori GitHub publik** | Kredensial email dibajak pihak luar untuk mengirim *phishing* atau *spam*. | Wajib simpan di `.env`, pastikan `.env` masuk `.gitignore`, dan sediakan `.env.example` berisi placeholder kosong. |
| **5** | **Tautan reset lama dari riwayat email diklik ulang berhari-hari kemudian** | Potensi pengambilalihan akun jika perangkat/email sempat terbuka. | Validasi ketat `resetTokenExpires > now()` serta hapus `resetTokenHash = null` segera setelah reset berhasil. |
| **6** | **Manipulasi *payload* `/register` untuk membuat akun berstatus `Admin`** | Pengunjung biasa bisa mendaftarkan dirinya sebagai `Admin` (*privilege escalation*). | Abaikan properti `roleId` dari *request body*; selalu query dan tetapkan `roleId` milik peran `User` secara *hardcoded* di server. |
| **7** | **Aplikasi dideploy dalam mode *frontend-only* (tanpa *backend* aktif, misalnya pratinjau statis di Vercel)** | Fitur Lupa Password memunculkan *network error* karena endpoint `/api/auth/*` tidak tersedia. | Sediakan variabel konfigurasi di *frontend* (misal `VITE_AUTH_MODE=api` vs `demo`). Saat mode demo statis aktif, form menampilkan simulasi notifikasi aman tanpa memanggil server yang mati. |
| **8** | **Token JWT kedaluwarsa atau dimanipulasi di `localStorage`** | Halaman *blank* atau error saat pengguna mengakses rute terproteksi. | Pasang *Axios response interceptor* di *frontend* untuk menangkap status `401`, memanggil `logout()` secara otomatis, dan mengarahkan pengguna ke `/login` dengan pesan sesi berakhir. |

---

## 8. State Management Frontend & Kriteria Kelayakan (*Definition of Done*)

### 8.1. Pengelolaan State (`AuthContext.jsx`)
* `AuthContext` menyimpan `user`, `token`, dan status `isAuthenticated`.
* Fungsi `login(userData, token, rememberMe)` menyimpan token sesuai preferensi sesi dan menyematkan header `Authorization: Bearer <token>` pada *instance* Axios.
* *Axios Interceptor* memantau respons `401` dan membersihkan sesi jika token tidak valid atau kedaluwarsa.
* *Role-Based Redirect*: `Admin` diarahkan ke `/admin/dashboard`, sedangkan `User` diarahkan ke `/` atau halaman sebelumnya.

### 8.2. Kriteria Kelayakan Selesai (*Definition of Done*)
Modul Login v2 dinyatakan siap uji (Black-Box & UAT) apabila memenuhi seluruh poin berikut:
* Seluruh akun *dummy* (`User` dan `Admin`) tetap dapat *login* normal tanpa terpengaruh status layanan email.
* Pengguna baru dapat mendaftar di `/register` menggunakan email sungguhan dan otomatis mendapat peran `User`.
* Fitur `/forgot-password` mengirimkan tautan ber-token ke email aktif untuk akun non-dummy, serta menolak diam-diam untuk akun `isDummy: true`.
* Tautan `/reset-password` berhasil memperbarui kata sandi dengan `bcrypt`, langsung menghanguskan token setelah sekali pakai, dan menolak token yang sudah kedaluwarsa.
* Percobaan login gagal beruntun dan spam endpoint ditahan oleh *rate limiter* dengan respons `429`.
