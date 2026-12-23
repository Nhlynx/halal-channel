# Single Source of Truth (SOT) — Spesifikasi Modul Interaksi & Komunitas Pengunjung (*User Engagement System*)

## 1. Orientasi Strategis dan Fondasi Modul

**Modul Interaksi & Komunitas Pengunjung (*User Engagement System*)** merupakan modul penutup dalam siklus pengembangan inti platform **HalalChannel.id** dan direktori lokal **RPNN Depok** (dikerjakan pada **Sprint 3–4** dalam kerangka *Agile Scrum* 5 Sprint). Secara arsitektural, modul ini menyatukan seluruh mekanisme partisipasi aktif pengunjung berbasis sesi akun aktif—mencakup **User-Generated Content (UGC)**, sistem penilaian (*rating*), ruang diskusi, serta penandaan personal secara polimorfik (*polymorphic bookmarking*).

Berdasarkan pemetaan prioritas MVP pada dokumen *Evaluasi Fitur Web* dan *Arsitektur Sistem Halal*, ruang lingkup modul ini dibagi menurut tingkat prioritas berikut:

1. **Ulasan & Rating Kuliner (*Should-Have*):** Pengguna terautentikasi dapat memberikan rating bintang **1–5**, ulasan tertulis, serta unggahan foto ulasan (*opsional*) pada entitas `Restoran` di Direktori Interaktif. Sistem menghitung rata-rata rating dan distribusi ulasan secara agregat.
2. **Simpan Favorit / *Bookmark* Polimorfik (*Should-Have*):** Pengguna terautentikasi dapat menyimpan dan menghapus penanda favorit untuk empat jenis konten sekaligus—`Edukasi`, `Resep`, `Restoran`, dan `Wisata`—serta mengelolanya melalui halaman **Favorit Saya** (mengadopsi pola fitur *Favorites* pada portal rujukan *Let's Go Halal*).
3. **Kolom Komentar & Diskusi (*Could-Have*):** Ruang diskusi interaktif di bawah artikel `Edukasi` dan halaman `Resep` agar pengunjung dapat bertanya atau berbagi pengalaman seputar bahan halal, sains pangan, maupun langkah memasak.

> **Prinsip Penyatuan & Pemisahan Peran:** Meskipun seluruh fitur interaksi berada dalam satu payung *User Engagement System*, kontrol akses berbasis peran (**RBAC**) membedakan wewenang antara **Publik (Guest)**, **Role `User`**, dan **Role `Admin`** untuk menjaga objektivitas ulasan konsumen sekaligus menyediakan jalur moderasi konten oleh pengelola.

---

## 2. Arsitektur Data dan Skema Entitas (`schema-v2.prisma`)

Seluruh operasi penyimpanan data pada modul ini mengacu pada tiga model inti dalam berkas `schema-v2.prisma` yang menggunakan kunci utama `UUID` (`CHAR(36)`) dan terhubung ke tabel `users`:

### 2.1. Pemetaan Model Data dan Atribut

| Nama Model | Tabel MySQL | Atribut & Tipe Data | Relasi & Perilaku Hapus | Fungsi Teknis |
| :--- | :--- | :--- | :--- | :--- |
| `UlasanRestoran` | `ulasan_restoran` | `id` (UUID), `restoranId` (UUID), `userId` (UUID), `rating` (`TinyInt`), `komentar` (`Text`), `fotoUlasan` (`VarChar 255`, opsional), `createdAt` (`DateTime`) | `restoran` → `Restoran` (`onDelete: Cascade`), `user` → `User` (`onDelete: Cascade`) | Menyimpan ulasan dan skor bintang 1–5 dari pengguna pada halaman detail kuliner. |
| `Komentar` | `komentar` | `id` (UUID), `userId` (UUID), `tipeEntitas` (`Enum`), `entitasId` (UUID), `isiKomentar` (`Text`), `createdAt` (`DateTime`) | `user` → `User` (`onDelete: Cascade`) | Menyimpan komentar diskusi secara polimorfik pada konten Edukasi atau Resep. |
| `Favorit` | `favorit` | `id` (UUID), `userId` (UUID), `tipeEntitas` (`Enum`), `entitasId` (UUID), `createdAt` (`DateTime`) | `user` → `User` (`onDelete: Cascade`) | Menyimpan penanda favorit pengguna secara polimorfik lintas empat jenis entitas. |

### 2.2. Tipe Enumerasi dan Aturan Integritas Polimorfik

Nilai enumerasi yang dikunci pada lapisan basis data Prisma adalah sebagai berikut:

* **`TipeEntitasKomentar`**: `Edukasi` | `Resep`
* **`TipeEntitasFavorit`**: `Edukasi` | `Resep` | `Restoran` | `Wisata`

Karena relasi polimorfik (`tipeEntitas` + `entitasId`) tidak menggunakan *foreign key* langsung ke masing-masing tabel target di tingkat SQL, lapisan *backend* wajib menegakkan tiga aturan integritas berikut sebelum menyimpan data:

1. **Validasi Eksistensi Target:** Sebelum membuat entri `Komentar` atau `Favorit`, *controller* wajib memverifikasi bahwa `entitasId` benar-benar ada pada tabel target (`edukasi`, `resep`, `restoran`, atau `wisata_halal`) sesuai `tipeEntitas` yang dikirim. Jika tidak ditemukan, kembalikan `404 Not Found`.
2. **Pencegahan Duplikasi Favorit:** Satu akun tidak boleh memiliki dua baris favorit untuk `(userId, tipeEntitas, entitasId)` yang sama. Disarankan menambahkan kendala unik komposit `@@unique([userId, tipeEntitas, entitasId])` pada model `Favorit` serta indeks `@@index([tipeEntitas, entitasId])` pada `Komentar` dan `Favorit` untuk mempercepat kueri daftar.
3. **Rentang Rating & Batas Ulasan:** Kolom `rating` pada `UlasanRestoran` wajib divalidasi sebagai bilangan bulat antara **1 hingga 5**. Setiap `userId` hanya diperbolehkan mengirim **1 ulasan aktif per `restoranId`** (namun dapat memperbarui ulasannya) agar skor rata-rata restoran tidak dimanipulasi oleh pengisian berulang (*spam rating*).

---

## 3. Matriks Hak Akses & Spesifikasi Middleware RBAC

Sistem menerapkan pembagian hak akses yang tegas antara **Publik (belum login)**, **Role `User`**, dan **Role `Admin`** (mengacu pada `Role.namaRole` di `AuthContext` dan *payload* JWT).

### 3.1. Matriks Wewenang Aktor

| Aktivitas / Fitur | Publik (Guest) | Role `User` | Role `Admin` | Aturan & Alasan Arsitektural |
| :--- | :---: | :---: | :---: | :--- |
| Membaca ulasan, rata-rata rating, & komentar | Ya | Ya | Ya | Terbuka untuk seluruh pengunjung sebagai referensi publik. |
| Menulis / mengubah **Ulasan & Rating (1–5)** | Tidak | **Ya** | **Tidak** | Dibatasi khusus `User` agar rating restoran tetap objektif dari sudut pandang konsumen. |
| Menghapus ulasan milik sendiri | Tidak | **Ya** | Ya (Moderasi) | `User` hanya dapat menghapus ulasannya sendiri (`ownerId === req.user.id`). |
| **Simpan / Hapus Favorit** (*Bookmark*) | Tidak | **Ya** | Ya (Opsional) | Membutuhkan sesi aktif; tombol *Bookmark* pada akun terautentikasi tersinkron ke akunnya. |
| Menulis **Komentar & Diskusi** | Tidak | **Ya** | **Ya** | `User` dapat bertanya/berdiskusi; `Admin` dapat membalas untuk klarifikasi resmi (ditampilkan dengan lencana `Admin`). |
| Menghapus komentar milik sendiri | Tidak | **Ya** | Ya | Pemilik komentar berhak menghapus komentarnya sendiri. |
| **Moderasi (Hapus paksa ulasan/komentar orang lain)** | Tidak | Tidak | **Ya (Wajib)** | Khusus `Admin` untuk menindak *spam* atau konten melanggar aturan, serta wajib tercatat di `LogAktivitasAdmin`. |

### 3.2. Spesifikasi Middleware Backend (Express.js)

Rute API pada modul ini menggunakan kombinasi tiga *middleware* yang selaras dengan **Modul Autentikasi**:

1. **`verifyToken`**: Memeriksa *header* `Authorization: Bearer <token>`, memvalidasi tanda tangan JWT, lalu menyematkan `req.user = { id, email, namaRole }` ke objek permintaan. Jika token tidak ada atau kedaluwarsa, kembalikan `401 Unauthorized`.
2. **`checkRole(allowedRoles)`**: Memeriksa apakah `req.user.namaRole` termasuk dalam larik peran yang diizinkan (misalnya `checkRole(['User'])` untuk pembuatan ulasan baru, `checkRole(['User', 'Admin'])` untuk komentar/favorit, dan `checkRole(['Admin'])` untuk moderasi). Jika tidak sesuai, kembalikan `403 Forbidden`.
3. **`checkOwnershipOrAdmin(modelName)`**: Digunakan pada endpoint `DELETE` atau `PUT` oleh pengguna, memastikan `record.userId === req.user.id` ATAU `req.user.namaRole === 'Admin'`. Jika bukan pemilik dan bukan Admin, kembalikan `403 Forbidden`.

---

## 4. Spesifikasi Rute, Antarmuka UI/UX, dan Komponen daisyUI v5

Seluruh elemen antarmuka dibangun menggunakan **React + Vite**, **Tailwind CSS v4**, dan komponen **daisyUI v5** (`@plugin "daisyui";`) agar konsisten dengan halaman publik dan *Dashboard Admin* yang sudah berjalan.

### 4.1. Peta Rute dan Titik Integrasi Halaman

| Jalur Rute (*Route Path*) | Komponen Halaman | Akses | Fungsi Antarmuka Modul Interaksi |
| :--- | :--- | :--- | :--- |
| `/direktori/:tipe/:id` | `DirektoriDetail.jsx` | Publik (Aksi butuh Login) | Menampilkan tombol **Simpan Favorit** di kolom ringkasan, serta blok **Ringkasan Rating & Ulasan Pengunjung** pada tab `kuliner`. |
| `/artikel/:slug` | `ArtikelDetail.jsx` | Publik (Aksi butuh Login) | Menampilkan tombol **Simpan Favorit** dan blok **Komentar & Diskusi** di bagian bawah artikel edukasi. |
| `/resep/:slug` | `ResepDetail.jsx` | Publik (Aksi butuh Login) | Menampilkan tombol **Simpan Favorit** dan blok **Komentar & Diskusi** di bawah rincian bahan & langkah masak. |
| `/favorit` | `FavoritSaya.jsx` | Privat (`User`, `Admin`) | Halaman daftar bookmark pribadi dengan tab filter: `Semua`, `Edukasi`, `Resep`, `Kuliner`, dan `Wisata`. |
| `/admin/moderasi` | `ModerasiKomunitas.jsx` | Privat (`Admin`) | Panel tabel daftar `UlasanRestoran` dan `Komentar` terbaru lengkap dengan filter dan tombol hapus moderasi. |

### 4.2. Pemetaan Komponen UI daisyUI v5

1. **Komponen Rating Bintang (`rating`)**:
   - Pada form ulasan, gunakan komponen `rating rating-md` dengan input radio 1–5 (`mask mask-star-2 bg-warning`) agar pengguna dapat memilih skor secara interaktif.
   - Pada tampilan ringkasan restoran, tampilkan rata-rata skor (misal `4.8 / 5.0`), jumlah total ulasan, serta bilah distribusi bintang (`progress progress-warning`) untuk skor 5 hingga 1.
2. **Tombol Simpan Favorit (`btn` + ikon `lucide-react`)**:
   - Gunakan `btn btn-outline btn-sm` (keadaan belum disimpan) dan `btn btn-primary btn-sm` dengan ikon hati terisi saat `isFavorited === true`.
   - Menerapkan *optimistic UI update* (status tombol langsung berubah saat diklik, lalu dikembalikan jika respons API gagal) disertai notifikasi `toast` singkat.
3. **Blok Ulasan & Komentar (`card`, `avatar`, `badge`, `textarea`)**:
   - Setiap item ulasan/komentar dirender dalam `card bg-base-200/60 p-4` berisi `avatar` inisial/foto profil pengguna, `namaLengkap`, tanggal relatif, lencana `badge badge-success badge-sm` khusus jika penulis berkomentar dengan peran `Admin`, teks isi, serta foto ulasan (*opsional*, dengan pratinjau `modal` saat diklik).
   - Formulir input menggunakan `textarea textarea-bordered w-full` dengan penghitung karakter (maksimal 1.000 karakter untuk ulasan dan 500 karakter untuk komentar).
4. **Penanganan Pengunjung Belum Login (*Guest Prompt*)**:
   - Pengunjung tanpa token JWT tetap melihat seluruh ulasan dan komentar, namun di area formulir ditampilkan kotak ajakan (`alert bg-base-200`) berisi pesan *"Masuk dengan akun Anda untuk menulis ulasan, berdiskusi, atau menyimpan favorit"* beserta tombol `btn btn-primary btn-sm` menuju `/login?redirect=<currentPath>`.
   - Jika pengguna dengan peran `Admin` membuka halaman detail restoran, form tulis ulasan menampilkan informasi bahwa fitur penilaian bintang dikhususkan untuk akun `User`.
5. **Halaman Favorit Saya (`/favorit`)**:
   - Menggunakan `tabs tabs-boxed` untuk menyaring koleksi tersimpan berdasarkan `tipeEntitas`, menampilkan kartu ringkas yang langsung menautkan ke halaman detail konten terkait, serta tombol hapus cepat dari daftar favorit.

---

## 5. Spesifikasi Kontrak REST API Backend

Logika bisnis sisi server dibagi ke dalam tiga *controller* di bawah `src/controllers/`: **`ulasanController.js`**, **`komentarController.js`**, dan **`favoritController.js`**.

### 5.1. Daftar Endpoint REST API

| Metode & Endpoint | Controller | Middleware Akses | Parameter / Payload | Deskripsi Fungsi |
| :--- | :--- | :--- | :--- | :--- |
| `GET /api/ulasan/restoran/:restoranId` | `ulasanController.js` | Publik | Param `restoranId`; Query `page`, `limit` | Mengambil daftar ulasan terpaginasi, `rataRataRating`, `totalUlasan`, dan distribusi bintang 1–5. |
| `POST /api/ulasan` | `ulasanController.js` | `verifyToken`, `checkRole(['User'])` | Body (`multipart/form-data` atau JSON): `restoranId`, `rating` (1–5), `komentar`, `fotoUlasan` (opsional) | Membuat ulasan baru untuk restoran; menolak dengan `409 Conflict` jika user sudah pernah mengulas restoran yang sama. |
| `PUT /api/ulasan/:id` | `ulasanController.js` | `verifyToken`, `checkRole(['User'])`, Owner | Param `id`; Body: `rating`, `komentar`, `fotoUlasan` | Memperbarui ulasan milik `User` sendiri. |
| `DELETE /api/ulasan/:id` | `ulasanController.js` | `verifyToken`, `checkOwnershipOrAdmin` | Param `id` (UUID) | Menghapus ulasan (oleh pemilik `User` atau moderasi `Admin`). Jika dilakukan `Admin`, wajib mencatat ke `LogAktivitasAdmin`. |
| `GET /api/komentar` | `komentarController.js` | Publik | Query: `tipeEntitas` (`Edukasi`\|`Resep`), `entitasId`, `page`, `limit` | Mengambil daftar komentar terbaru/terpaginasi pada artikel atau resep tertentu beserta `user` (`namaLengkap`, `fotoProfil`, `role`). |
| `POST /api/komentar` | `komentarController.js` | `verifyToken`, `checkRole(['User', 'Admin'])` | Body JSON: `tipeEntitas`, `entitasId`, `isiKomentar` | Menambahkan komentar diskusi baru pada artikel edukasi atau resep. |
| `DELETE /api/komentar/:id` | `komentarController.js` | `verifyToken`, `checkOwnershipOrAdmin` | Param `id` (UUID) | Menghapus komentar oleh pemilik atau moderasi `Admin` (mencatat `LogAktivitasAdmin` jika dihapus `Admin`). |
| `GET /api/favorit/me` | `favoritController.js` | `verifyToken`, `checkRole(['User', 'Admin'])` | Query: `tipeEntitas` (opsional), `page`, `limit` | Mengambil daftar seluruh item favorit milik pengguna aktif lengkap dengan ringkasan detail entitas targetnya. |
| `GET /api/favorit/check` | `favoritController.js` | `verifyToken` | Query: `tipeEntitas`, `entitasId` | Mengembalikan `{ isFavorited: boolean }` untuk menginisialisasi status tombol bookmark di halaman detail. |
| `POST /api/favorit/toggle` | `favoritController.js` | `verifyToken`, `checkRole(['User', 'Admin'])` | Body JSON: `tipeEntitas`, `entitasId` | Menambah ke favorit jika belum ada (`action: "added"`), atau menghapus jika sudah ada (`action: "removed"`). |
| `GET /api/admin/moderasi` | `ulasanController.js` / `komentarController.js` | `verifyToken`, `checkRole(['Admin'])` | Query: `tipe` (`ulasan`\|`komentar`), `q`, `page`, `limit` | Mengambil daftar gabungan/terpisah ulasan dan komentar terbaru untuk panel moderasi Admin. |

### 5.2. Contoh Struktur Payload JSON Standar

**A. Respons `GET /api/ulasan/restoran/:restoranId` (`200 OK`)**

```json
{
  "success": true,
  "message": "Data ulasan restoran berhasil diambil",
  "summary": {
    "rataRataRating": 4.8,
    "totalUlasan": 12,
    "distribusi": { "5": 9, "4": 2, "3": 1, "2": 0, "1": 0 }
  },
  "pagination": {
    "currentPage": 1,
    "totalPages": 2,
    "totalItems": 12,
    "limit": 10
  },
  "data": [
    {
      "id": "uls-uuid-001",
      "rating": 5,
      "komentar": "Makanannya enak, sertifikat BPJPH terpampang jelas di kasir.",
      "fotoUlasan": "/uploads/ulasan/uls-001.jpg",
      "createdAt": "2026-12-10T08:15:00.000Z",
      "user": {
        "id": "usr-uuid-002",
        "namaLengkap": "Siti Rahma",
        "fotoProfil": null
      }
    }
  ]
}
```

**B. Respons `POST /api/favorit/toggle` (`200 OK` / `201 Created`)**

```json
{
  "success": true,
  "message": "Konten berhasil disimpan ke daftar favorit",
  "data": {
    "action": "added",
    "isFavorited": true,
    "tipeEntitas": "Restoran",
    "entitasId": "rest-uuid-001"
  }
}
```

### 5.3. Pemetaan Kode Status Error API

| Kode Status | Kondisi Pemicu | Contoh Pesan `message` |
| :--- | :--- | :--- |
| **400 Bad Request** | Rating di luar rentang 1–5, komentar kosong, atau `tipeEntitas` tidak valid. | `"Rating harus berupa angka bulat antara 1 sampai 5."` |
| **401 Unauthorized** | Token JWT tidak disertakan atau sudah kedaluwarsa saat melakukan `POST`/`PUT`/`DELETE`. | `"Sesi berakhir atau tidak terautentikasi. Silakan login kembali."` |
| **403 Forbidden** | Akun `Admin` mencoba mengirim rating restoran, atau `User` mencoba menghapus komentar milik orang lain. | `"Anda tidak memiliki izin untuk melakukan tindakan ini."` |
| **404 Not Found** | `entitasId` target (restoran/artikel/resep/wisata) atau ID ulasan/komentar tidak ditemukan. | `"Data target tidak ditemukan."` |
| **409 Conflict** | `User` mencoba mengirim ulasan kedua untuk `restoranId` yang sama. | `"Anda sudah memberikan ulasan untuk restoran ini."` |

---

## 6. State Management Frontend & Strategi Data Dummy Statis

Agar aplikasi frontend di lingkungan hosting mandiri (seperti Vercel) tetap dapat diuji secara menyeluruh tanpa ketergantungan pada server backend lokal, seluruh pemanggilan API modul ini dipusatkan pada berkas layanan **`src/services/engagementService.js`** yang terhubung dengan **`AuthContext.jsx`**.

### 6.1. Mekanisme Layanan & Fallback `localStorage`

1. **Mode Backend Aktif (`VITE_API_URL` tersedia & merespons):** `engagementService.js` mengirimkan permintaan HTTP menggunakan Axios dengan header `Authorization: Bearer <token>` ke endpoint `/api/ulasan`, `/api/komentar`, dan `/api/favorit`.
2. **Mode Demo Statis / Fallback:** Apabila backend tidak aktif, `engagementService.js` membaca data awal dari `src/data/dummyEngagement.js` dan menyimpan perubahan sementara (penambahan ulasan, komentar, dan toggle favorit untuk akun yang sedang login pada sesi demo) ke dalam `localStorage` dengan kunci terpisah (`hc_demo_ulasan`, `hc_demo_komentar`, `hc_demo_favorit`). Dengan demikian, skenario *Black-Box Testing* seperti penambahan ulasan, perhitungan ulang rata-rata rating, maupun penambahan/penghapusan favorit di halaman `/favorit` tetap bekerja secara nyata di antarmuka.

---

## 7. Validasi, Keamanan, Audit Log, dan Kriteria Kelayakan (DoD)

### 7.1. Matriks Validasi Input & Keamanan UGC

| Field / Masukan | Validasi Client-Side (React) | Validasi Server-Side (Node.js) | Pengamanan Tambahan |
| :--- | :--- | :--- | :--- |
| `rating` | Wajib dipilih (1–5) sebelum tombol kirim aktif. | `Number.isInteger(rating) && rating >= 1 && rating <= 5`. | Ditolak jika dikirim oleh `Role = Admin`. |
| `komentar` / `isiKomentar` | Wajib diisi, min. 5 karakter, maks. 1.000 (ulasan) / 500 (komentar). | `trim()`, cek panjang karakter, tolak string kosong. | Sanitasi karakter HTML/script untuk mencegah serangan *Cross-Site Scripting* (XSS). |
| `fotoUlasan` | Opsional; tipe `.jpg`, `.jpeg`, `.png`, `.webp`; maks. 2 MB. | Validasi MIME type & ukuran file di Multer. | Penamaan file acak (`UUID`) di direktori unggahan. |

### 7.2. Pencatatan Audit Log Admin (`LogAktivitasAdmin`)

Setiap tindakan moderasi oleh `Admin` (penghapusan ulasan atau komentar pengguna lain) wajib mengeksekusi transaksi Prisma yang sekaligus mencatat baris baru ke `log_aktivitas_admin` dengan rincian:
* `adminId`: ID Admin yang mengeksekusi penghapusan.
* `aksi`: `Delete`.
* `modulTarget`: `"UlasanRestoran"` atau `"Komentar"`.
* `keterangan`: Deskripsi ringkas berisi ID/cuplikan konten yang dihapus dan alasan moderasi (jika ada).

### 7.3. Kriteria Kelayakan Selesai (*Definition of Done* — Sprint 3–4)

Modul Interaksi & Komunitas Pengunjung dinyatakan tuntas dan siap memasuki tahap pengujian *Black-Box* serta *User Acceptance Testing (UAT)* apabila seluruh poin berikut terpenuhi:

* [ ] Pengguna `User` yang login dapat mengirim, memperbarui, dan menghapus ulasan + rating (1–5) pada detail restoran, serta rata-rata rating langsung terhitung ulang.
* [ ] Sistem menolak pengiriman rating oleh `Guest` (`401`) maupun duplikasi ulasan oleh `User` yang sama (`409`), serta membatasi pengiriman rating restoran oleh `Admin` (`403`).
* [ ] Tombol **Simpan Favorit** bekerja secara polimorfik untuk `Edukasi`, `Resep`, `Restoran`, dan `Wisata`, dan daftar tersimpan tampil rapi per kategori pada halaman `/favorit`.
* [ ] Kolom **Komentar & Diskusi** tampil pada detail artikel edukasi dan resep, mendukung pengiriman komentar oleh `User` dan balasan berlabel khusus oleh `Admin`.
* [ ] Panel **Moderasi Admin** (`/admin/moderasi`) dapat memantau serta menghapus ulasan/komentar bermasalah dan otomatis mencatat jejaknya di `LogAktivitasAdmin`.
* [ ] Pengujian fungsional *Black-Box* (mencakup skenario TC-5.1 Ulasan & Rating, TC-5.2 Komentar Artikel/Resep, TC-5.3 Simpan & Kelola Favorit, serta TC-5.4 Moderasi & Audit Log Admin) berjalan lulus di antarmuka dengan respons yang konsisten pada mode desktop maupun seluler.
