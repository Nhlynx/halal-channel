# Single Source of Truth (SOT) — Spesifikasi Modul Direktori Interaktif & Geolokasi (*Interactive Directory Engine*)

## 1. Orientasi Strategis dan Fondasi Modul Direktori Interaktif

Modul Direktori Interaktif (*Interactive Directory Engine*) merupakan komponen inti pada **Sprint 3** dalam pengembangan platform **HalalChannel.id** dan direktori lokal **RPNN Depok**. Secara strategis, modul ini berfungsi sebagai titik temu antara *Engine B2C* (*Audience & Education*) dan *Engine B2B* (*Revenue & Ecosystem Connector*). Di sisi konsumen, direktori menjawab kesulitan pelancong maupun masyarakat lokal dalam memverifikasi status kehalalan restoran—termasuk kewaspadaan terhadap titik kritis bahan tersembunyi (*hidden ingredients* seperti mirin, sake, emulsifier hewani, dan gelatin) pada kuliner populer maupun kurasi destinasi seperti Myeongdong, Tokyo, dan Bangkok—serta menemukan destinasi wisata ramah Muslim beserta fasilitas ibadahnya. Di sisi bisnis, direktori mewujudkan pilar *Verified Halal & Thayyib Directory* yang menjadi wadah kurasi bagi UMKM, restoran, serta penghubung kebutuhan sertifikasi ke Lembaga Pendamping Halal (LPH).

Perancangan antarmuka dan alur pengguna pada modul ini mengadopsi standar pengalaman pengguna (*user experience*) dari portal rujukan global **Let's Go Halal**, yang memadukan daftar restoran halal, objek wisata ramah Muslim, fasilitas masjid, fitur *Near Me*, penyimpanan daftar favorit (*Favorites*), serta jalur pengajuan mitra bisnis (*Add your establishment*). Rujukan tersebut diadaptasi ke dalam konteks lokal wilayah Depok dan kurasi destinasi populer menggunakan kerangka kerja **React + Vite**, **Tailwind CSS v4**, serta komponen **daisyUI v5** agar antarmuka tetap ringan, konsisten, dan bebas dari gaya visual generik.

> **Prinsip Penyatuan Modul:** Direktori Kuliner Halal dan Direktori Wisata Halal disatukan ke dalam satu arsitektur *Interactive Directory Engine* karena keduanya berbagi mekanisme teknis yang identik: pencarian berbasis kata kunci, penyaringan multi-kriteria menurut wilayah/kecamatan dan kategori, verifikasi status halal/fasilitas pendukung, serta pemetaan titik koordinat geografis (*Latitude/Longitude*).

---

## 2. Arsitektur Data dan Skema Entitas Direktori

Seluruh operasi penyimpanan dan pengambilan data pada Modul Direktori Interaktif berpedoman pada empat model utama di dalam `schema-v2.prisma`, yaitu `KategoriKuliner`, `Restoran`, `WisataHalal`, dan `FasilitasHalal`. Keempat model tersebut menggunakan kunci utama berbasis `UUID` (`CHAR(36)`) dan terhubung langsung dengan entitas `User` (sebagai Admin pengelola) serta entitas interaksi pengguna (`UlasanRestoran` dan `Favorit`).

### 2.1. Pemetaan Entitas Inti dan Atribut Skema

Tabel berikut merinci struktur entitas basis data beserta fungsi bisnis masing-masing atribut dalam mendukung fitur direktori dan geolokasi:

| Nama Model | Tabel MySQL | Atribut Kunci & Tipe Data | Peran Teknis dalam Modul Direktori |
| :--- | :--- | :--- | :--- |
| `KategoriKuliner` | `kategori_kuliner` | `id` (UUID), `namaKategori` (VarChar 100), `icon` (VarChar 100, opsional) | Mengelompokkan jenis kuliner (misal: Restoran Korea Halal, UMKM Depok, Kafe Thayyib) sebagai opsi filter utama. |
| `Restoran` | `restoran` | `id`, `kategoriKulinerId`, `adminId`, `namaRestoran`, `alamat`, `kecamatan`, `latitude` (Decimal 10,8), `longitude` (Decimal 11,8), `nomorSertifikatHalal`, `statusSertifikasi` (Enum), `jamOperasional`, `kisaranHarga`, `fotoUtama`, `createdAt` | Menyimpan profil lengkap tempat makan halal, koordinat peta Leaflet, informasi harga, dan status legalitas sertifikasi halal. |
| `WisataHalal` | `wisata_halal` | `id`, `adminId`, `namaDestinasi`, `kategoriWisata`, `lokasi`, `kecamatan`, `latitude` (Decimal 10,8), `longitude` (Decimal 11,8), `deskripsi`, `hargaTiket`, `jamBuka`, `fotoDestinasi`, `createdAt` | Menyimpan profil objek wisata ramah Muslim, rincian tiket dan jam operasional, serta koordinat lokasi untuk peta interaktif. |
| `FasilitasHalal` | `fasilitas_halal` | `id`, `wisataId` (FK Cascade), `jenisFasilitas` (VarChar 100), `jarakMeter` (Int, opsional), `keterangan` (Text, opsional) | Mencatat ketersediaan sarana pendukung ramah Muslim pada destinasi wisata (seperti Musholla/Masjid, tempat wudu terpisah, atau area makan halal) beserta estimasi jaraknya. |

Pengelolaan status kepatuhan halal pada model `Restoran` dikunci menggunakan tipe enumerasi `StatusSertifikasi` agar klasifikasi data tetap seragam di seluruh lapisan aplikasi:

* **`Terverifikasi BPJPH` (`Terverifikasi_BPJPH`)**: Menandakan restoran atau UMKM telah memiliki nomor sertifikat halal resmi dari Badan Penyelenggara Jaminan Produk Halal (`nomorSertifikatHalal` wajib diisi atau ditampilkan).
* **`Self Declare` (`Self_Declare`)**: Menunjukkan pelaku usaha mikro/kecil yang telah mengikuti skema pernyataan kehalalan mandiri sesuai regulasi yang berlaku.
* **`Proses`**: Menandakan tempat makan sedang dalam tahap pengajuan atau pendampingan audit sertifikasi halal melalui LPH/LPK terkait.

Selain keempat tabel utama tersebut, modul direktori terhubung erat dengan dua tabel interaksi pengguna pada Sprint 3, yakni `UlasanRestoran` (menyimpan `rating` bertipe `TinyInt` 1–5, `komentar`, dan `fotoUlasan` opsional) serta `Favorit` (menggunakan pendekatan polimorfik melalui `tipeEntitas` bernilai `Restoran` atau `Wisata` dan `entitasId`). Struktur data relasional ini menjadi landasan langsung bagi perancangan rute dan antarmuka pengguna di sisi frontend.

---

## 3. Spesifikasi Rute, Antarmuka UI/UX, dan Komponen daisyUI

Untuk menjaga keterpisahan tanggung jawab antara area publik dan area kendali pengelola, struktur halaman Modul Direktori Interaktif dibagi ke dalam rute publik di bawah `src/pages/` dan rute terproteksi di bawah `src/pages/admin/`. Seluruh elemen antarmuka menggunakan nama *class* komponen standar **daisyUI v5** di atas **Tailwind CSS v4** (diaktifkan melalui `@plugin "daisyui";` pada CSS utama Vite).

### 3.1. Arsitektur Rute Halaman Frontend

Pengaturan rute pada `AppRoutes.jsx` memastikan pengunjung dapat menjelajahi katalog secara terbuka, sementara manipulasi data hanya dapat dilakukan oleh akun dengan peran `Admin`:

| Jalur Rute (*Route Path*) | Komponen Halaman | Akses | Fungsi Utama Antarmuka |
| :--- | :--- | :--- | :--- |
| `/direktori` | `DirektoriCatalog.jsx` | Publik | Halaman direktori terpadu dengan tab pemilih antara **Kuliner Halal** dan **Wisata Halal**, bilah pencarian, dan filter multi-kriteria. |
| `/kuliner` | `DirektoriCatalog.jsx` (preset tab Kuliner) | Publik | Pintasan langsung menuju katalog restoran dan UMKM kuliner halal (termasuk kurasi Restoran Korea Halal). |
| `/wisata` | `DirektoriCatalog.jsx` (preset tab Wisata) | Publik | Pintasan langsung menuju katalog destinasi wisata ramah Muslim dengan tampilan galeri visual berdensitas tinggi. |
| `/direktori/:tipe/:id` | `DirektoriDetail.jsx` | Publik (Ulasan & Favorit butuh Login) | Halaman detail tempat (`tipe` bernilai `kuliner` atau `wisata`) yang memuat galeri foto, peta Leaflet, status BPJPH/fasilitas ibadah, ulasan, dan tombol simpan favorit. |
| `/admin/kuliner` | `ManageKuliner.jsx` | Privat (`Admin`) | Tabel CRUD data `Restoran` dan `KategoriKuliner`, input koordinat peta, serta pengelolaan status sertifikasi BPJPH. |
| `/admin/wisata` | `ManageWisata.jsx` | Privat (`Admin`) | Tabel CRUD data `WisataHalal` beserta manajemen sub-entitas `FasilitasHalal` (jenis fasilitas dan `jarakMeter`). |

### 3.2. Spesifikasi Komponen UI/UX pada Halaman Katalog dan Detail

Halaman Katalog Direktori (`/direktori`) dirancang agar langsung menyatu dengan alur pencarian dari Halaman Utama (`Home.jsx`), namun dilengkapi panel penyaring yang lebih presisi sebagaimana pola direktori pada *Let's Go Halal*. Setiap elemen antarmuka dipetakan ke komponen daisyUI berikut:

* **Navigasi Mode Direktori (`tabs tabs-boxed` atau `tabs-bordered`)**: Memungkinkan pengguna berpindah secara instan antara daftar **Kuliner Halal** dan **Wisata Halal** tanpa kehilangan konteks wilayah yang sedang dipilih.
* **Panel Pencarian & Filter Multi-Kriteria (`join`, `input`, `select`)**: Berisi input pencarian nama tempat/alamat dengan *debouncing* 300ms, *dropdown* filter **Kecamatan** di wilayah Depok maupun area kurasi khusus, *dropdown* **Kategori Kuliner/Wisata**, serta filter **Status Sertifikasi** (`Semua`, `Terverifikasi BPJPH`, `Self Declare`, `Proses`) khusus pada tab Kuliner.
* **Kartu Katalog Tempat (`card bg-base-100 shadow-md hover:shadow-xl transition`)**: Menampilkan `fotoUtama` atau `fotoDestinasi` dengan rasio aspek tetap (`aspect-video object-cover`), judul tempat, label kecamatan, lencana status halal (`badge badge-success` untuk *Terverifikasi BPJPH*, `badge badge-info` untuk *Self Declare*, dan `badge badge-warning` untuk *Proses*), kisaran harga atau harga tiket, serta rata-rata rating bintang.
* **Kontrol Pembagian Halaman (`join` pagination)**: Menampilkan tombol navigasi halaman (`btn join-item`) di bagian bawah kisi katalog untuk menjaga performa muat halaman ketika jumlah data bertambah.
* **Keadaan Memuat & Kosong (`skeleton` & `alert`)**: Menampilkan kerangka *shimmer* (`skeleton h-48 w-full`) saat proses pengambilan data berlangsung, serta pesan informatif dengan tombol reset filter apabila kombinasi pencarian tidak menghasilkan data.

Pada halaman Detail Lokasi (`/direktori/:tipe/:id`), tata letak dibagi menjadi dua kolom utama di layar desktop (*responsive grid*). Kolom utama menyajikan galeri visual, deskripsi lengkap, daftar menu/kisaran harga (untuk restoran) atau daftar `FasilitasHalal` lengkap dengan indikator jarak dalam meter (untuk wisata), serta bagian ulasan pengunjung. Kolom samping (*sidebar detail*) menampilkan kartu ringkasan operasional (`jamOperasional` / `jamBuka`), nomor sertifikat BPJPH, tombol aksi **Simpan ke Favorit** (`btn btn-outline`), serta **Peta Geolokasi Interaktif** berukuran jelas dengan tombol arah navigasi eksternal.

---

## 4. Integrasi Peta Geolokasi Interaktif (Leaflet & React-Leaflet)

Kehadiran peta geolokasi interaktif menjadi pembeda utama antara katalog teks statis dengan direktori modern berstandar *Let's Go Halal*. Mengingat proyek telah memasang pustaka `leaflet` dan `react-leaflet`, implementasi peta dibakukan ke dalam komponen terpisah bernama `DirectoryMap.jsx` agar dapat digunakan ulang di tiga tempat: halaman Katalog (mode peta sebaran opsional), halaman Detail Lokasi, dan formulir *pin-point* di Dashboard Admin.

### 4.1. Spesifikasi Teknis Komponen Peta (`DirectoryMap.jsx`)

Agar komponen peta berjalan stabil pada lingkungan *bundler* Vite sekaligus akurat dalam menyajikan informasi lokasi dan fasilitas ibadah, pengembangan `DirectoryMap.jsx` mengikuti empat ketentuan teknis berikut:

1. **Penanganan Koordinat (`latitude` & `longitude`)**: Nilai koordinat yang disimpan dalam tipe `Decimal(10,8)` dan `Decimal(11,8)` pada MySQL harus dikonversi menjadi tipe numerik `Number` (atau `parseFloat`) di JavaScript sebelum diteruskan ke properti `center={[lat, lng]}` pada komponen `<MapContainer>`. Apabila data koordinat bernilai `null`, sistem wajib menampilkan titik koordinat pusat wilayah Depok sebagai posisi awal (*fallback center*) disertai pesan bahwa titik presisi belum disematkan oleh Admin.
2. **Konfigurasi Tile Layer & Ikon Marker**: Peta menggunakan lapisan ubin (*tile layer*) terbuka OpenStreetMap (`https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png`) dengan atribut atribusi standar. Untuk mencegah masalah ikon *marker* bawaan Leaflet yang kerap hilang pada *bundler* Vite, komponen `DirectoryMap.jsx` wajib mengimpor aset ikon marker secara eksplisit atau menggunakan `L.divIcon` yang dipadukan dengan ikon `lucide-react`.
3. **Konten Popup Interaktif**: Saat pengguna mengeklik *marker* pada peta, komponen `<Popup>` menampilkan nama restoran atau destinasi wisata, alamat singkat, lencana status halal/kategori, serta tautan langsung menuju Google Maps (`https://www.google.com/maps/search/?api=1&query={lat},{lng}`) sebagai alat bantu navigasi lapangan (*Near Me / Directions*).
4. **Pemetaan Jarak Fasilitas Ibadah (`FasilitasHalal`)**: Khusus pada detail `WisataHalal`, setiap baris fasilitas yang memiliki nilai `jarakMeter` ditampilkan menggunakan komponen daftar berikon dengan indikator kedekatan (misalnya badge hijau jika `jarakMeter <= 100` meter), sehingga pengunjung Muslim dapat langsung menilai kenyamanan akses shalat di destinasi tersebut.

Setelah lapisan visual peta dan antarmuka pengguna ditetapkan, keseragaman aliran data antara klien dan server perlu dikunci melalui kontrak API yang terstruktur.

---

## 5. Kontrak REST API Backend dan Strategi Data Dummy Frontend

Seluruh pertukaran data antara antarmuka React dan server Express + Prisma ORM dikelola melalui dua pengendali (*controller*) terpisah pada backend, yaitu `kulinerController.js` dan `wisataController.js`. Di sisi lain, untuk menjamin aplikasi dapat diuji dan didemonstrasikan secara mandiri pada lingkungan *hosting* frontend seperti Vercel tanpa ketergantungan pada server lokal, lapisan pengambil data (*service layer*) frontend menerapkan mekanisme cadangan data dummy (*static fallback*).

### 5.1. Spesifikasi Endpoint REST API

Tabel berikut menetapkan daftar endpoint yang harus disediakan oleh server Express.js beserta aturan aksesnya:

| Metode & Endpoint | Controller | Akses | Parameter / Payload Utama | Deskripsi Fungsi |
| :--- | :--- | :--- | :--- | :--- |
| `GET /api/kuliner` | `kulinerController.js` | Publik | Query: `q`, `kecamatan`, `kategoriId`, `statusSertifikasi`, `page`, `limit` | Mengambil daftar restoran terpaginasi beserta rata-rata rating ulasan dan relasi `kategoriKuliner`. |
| `GET /api/kuliner/:id` | `kulinerController.js` | Publik | Param: `id` (UUID) | Mengambil detail lengkap satu restoran beserta daftar `ulasanRestoran` dan nama pengulas. |
| `POST /api/kuliner` | `kulinerController.js` | Privat (`Admin`) | Body JSON seluruh atribut `Restoran` | Menambahkan entri restoran baru dan mencatat entri pada `LogAktivitasAdmin`. |
| `PUT /api/kuliner/:id` | `kulinerController.js` | Privat (`Admin`) | Param `id`, Body pembaruan `Restoran` | Memperbarui data restoran, koordinat peta, atau status verifikasi BPJPH. |
| `DELETE /api/kuliner/:id` | `kulinerController.js` | Privat (`Admin`) | Param: `id` (UUID) | Menghapus entri restoran beserta ulasan terkait (cascade). |
| `GET /api/wisata` | `wisataController.js` | Publik | Query: `q`, `kecamatan`, `kategoriWisata`, `page`, `limit` | Mengambil daftar destinasi wisata halal terpaginasi beserta ringkasan `fasilitasHalal`. |
| `GET /api/wisata/:id` | `wisataController.js` | Publik | Param: `id` (UUID) | Mengambil detail destinasi wisata lengkap dengan daftar `fasilitasHalal` dan jaraknya. |
| `POST /api/wisata` | `wisataController.js` | Privat (`Admin`) | Body JSON atribut `WisataHalal` + array `fasilitasHalal` | Menambahkan destinasi wisata beserta fasilitas ibadah pendukung dalam satu transaksi Prisma. |
| `PUT /api/wisata/:id` | `wisataController.js` | Privat (`Admin`) | Param `id`, Body pembaruan `WisataHalal` | Memperbarui detail wisata, koordinat, atau daftar fasilitas pendukungnya. |
| `DELETE /api/wisata/:id` | `wisataController.js` | Privat (`Admin`) | Param: `id` (UUID) | Menghapus destinasi wisata beserta `fasilitasHalal` terkait (cascade). |

### 5.2. Contoh Struktur Payload JSON Standar

Setiap endpoint daftar (`GET /api/kuliner` dan `GET /api/wisata`) wajib mengembalikan struktur JSON terstandar yang menyertakan objek metadata `pagination` agar komponen navigasi halaman di frontend dapat menghitung jumlah tombol halaman secara otomatis (ilustrasi struktur respons berikut bersifat contoh skema):

```json
{
  "success": true,
  "message": "Data direktori kuliner berhasil diambil",
  "pagination": {
    "currentPage": 1,
    "totalPages": 3,
    "totalItems": 28,
    "limit": 12
  },
  "data": [
    {
      "id": "rest-uuid-001",
      "namaRestoran": "Contoh Restoran Halal",
      "alamat": "Jl. Margonda Raya, Depok",
      "kecamatan": "Beji",
      "latitude": -6.372845,
      "longitude": 106.832112,
      "nomorSertifikatHalal": "ID0000000000000",
      "statusSertifikasi": "Terverifikasi BPJPH",
      "jamOperasional": "10.00 - 22.00 WIB",
      "kisaranHarga": "Rp 35.000 - Rp 85.000",
      "fotoUtama": "/assets/placeholders/kuliner-halal.jpg",
      "kategoriKuliner": {
        "id": "kat-uuid-001",
        "namaKategori": "Restoran Korea Halal"
      },
      "rataRataRating": 4.8,
      "jumlahUlasan": 24
    }
  ]
}
```

### 5.3. Strategi Data Dummy Statis untuk Deployment Mandiri

Agar antarmuka publik pada lingkungan *hosting* seperti Vercel tetap berfungsi penuh meskipun API backend lokal (`localhost:5000`) tidak aktif, modul direktori pada sisi frontend wajib memisahkan fungsi pemanggilan data ke dalam berkas layanan (`src/services/directoryService.js`). Berkas layanan ini mencoba memanggil endpoint API apabila variabel lingkungan `VITE_API_URL` tersedia dan merespons; apabila terjadi kegagalan jaringan atau mode demo statis diaktifkan, layanan secara transparan menyaring (*filter*), mencari (*search*), dan memaginasi (*paginate*) array objek dummy lokal (`src/data/dummyDirectory.js`) dengan struktur atribut yang identik 100% dengan skema Prisma di atas. Pendekatan ini mencegah halaman kosong atau error jaringan saat aplikasi diuji oleh pengguna akhir maupun penilai.

---

## 6. Keterhubungan dengan Interaksi Pengguna dan Standar Kualitas Sprint 3

Pada siklus Sprint 3, Modul Direktori Interaktif tidak berdiri terpisah, melainkan terintegrasi langsung dengan **Modul Interaksi & Komunitas Pengunjung (*User Engagement System*)** serta pengawasan **Dashboard Admin**. Setiap keputusan desain pada antarmuka direktori harus mematuhi batas hak akses dan standar non-fungsional yang telah ditetapkan.

### 6.1. Alur Integrasi Ulasan, Favorit, dan Audit Admin

Integrasi antara direktori publik, partisipasi pengguna terdaftar, dan tata kelola administrator berjalan melalui tiga mekanisme utama berikut:

1. **Pemberian Ulasan & Rating (`UlasanRestoran`)**: Pada halaman detail restoran, pengunjung dapat membaca seluruh ulasan yang sudah ada. Namun, formulir untuk mengirim rating bintang (1–5) dan komentar hanya aktif bagi pengguna yang telah terautentikasi (`AuthContext` memiliki token JWT valid). Pengunjung yang belum login diarahkan ke tombol ajakan masuk menuju `/login`.
2. **Simpan Favorit Polimorfik (`Favorit`)**: Tombol ikon hati (*Bookmark*) pada kartu maupun halaman detail memanggil endpoint favorit dengan membawa `tipeEntitas` (`Restoran` atau `Wisata`) dan `entitasId`. Sama seperti ulasan, fitur penyimpanan persisten memerlukan sesi login aktif; pada mode pratinjau tanpa backend, status favorit dapat disimulasikan sementara menggunakan `localStorage` per sesi browser.
3. **Verifikasi Konten & Audit Log Admin**: Setiap penambahan atau perubahan status sertifikasi BPJPH pada `ManageKuliner.jsx` maupun penambahan destinasi pada `ManageWisata.jsx` oleh Admin wajib memicu pencatatan pada `LogAktivitasAdmin` di sisi backend dengan nilai `aksi` (`Create`, `Update`, `Delete`) dan `modulTarget` (`"Restoran"` atau `"WisataHalal"`).

### 6.2. Standar Kualitas dan Persyaratan Non-Fungsional (*Definition of Done*)

Modul Direktori Interaktif dinyatakan selesai dan siap diuji pada tahap Sprint 4 (*Testing & Deployment*) apabila seluruh kriteria teknis berikut terpenuhi:

* **Keamanan & Validasi Masukan**: Seluruh endpoint mutasi (`POST`, `PUT`, `DELETE`) dilindungi *middleware* verifikasi JSON Web Token (JWT) dan pengecekan peran `Admin`. Formulir di sisi React dan pengendali di sisi Node.js memvalidasi kelengkapan kolom wajib (seperti `namaRestoran`, `kecamatan`, `statusSertifikasi`, serta format koordinat `Decimal(10,8)` dan `Decimal(11,8)`).
* **Responsivitas Lintas Perangkat**: Grid kartu direktori dan komponen peta Leaflet beradaptasi mulus dari layar seluler (1 kolom kartu dengan peta di atas/bawah informasi) hingga layar desktop (2–3 kolom kartu dan tata letak detail dua kolom tanpa *horizontal scroll*).
* **Kepatuhan SPA Routing & SEO Dasar**: Setiap rute publik (`/direktori`, `/kuliner`, `/wisata`, `/direktori/:tipe/:id`) memperbarui metadata judul halaman secara dinamis agar ramah mesin pencari, dan berkas konfigurasi `vercel.json` dipastikan mengarahkan seluruh rute kembali ke `index.html` sehingga halaman tidak mengalami error `404` saat dimuat ulang (*refresh*) di server Vercel.
