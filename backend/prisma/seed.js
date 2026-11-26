const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

// Data Mock Sumber dari adminController
const mockKuliner = [
  {
    namaRestoran: 'Chuseok Korean Halal BBQ',
    kategoriKuliner: 'Restoran Korea Halal',
    statusSertifikasi: 'Terverifikasi BPJPH',
    nomorSertifikatHalal: 'ID32110001234560124',
    alamat: 'Jl. Margonda Raya No. 120',
    kecamatan: 'Beji',
    latitude: -6.3688,
    longitude: 106.8332,
    kisaranHarga: '$$',
    jamOperasional: '10:00 - 22:00 WIB',
    statusVerifikasi: 'VERIFIED',
    foto: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80',
  },
  {
    namaRestoran: 'Kedai Koro Pedang Nusantara',
    kategoriKuliner: 'F&B Lokal Depok',
    statusSertifikasi: 'Self Declare',
    nomorSertifikatHalal: 'ID32110009876540224',
    alamat: 'Jl. Raya Sawangan No. 45',
    kecamatan: 'Pancoran Mas',
    latitude: -6.3982,
    longitude: 106.8123,
    kisaranHarga: '$',
    jamOperasional: '08:00 - 21:00 WIB',
    statusVerifikasi: 'VERIFIED',
    foto: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=80',
  },
  {
    namaRestoran: 'Seoul Tteokbokki & Ramyun Halal',
    kategoriKuliner: 'Restoran Korea Halal',
    statusSertifikasi: 'Proses',
    nomorSertifikatHalal: 'Dalam Proses Uji LPH',
    alamat: 'Jl. Juanda No. 88',
    kecamatan: 'Sukmajaya',
    latitude: -6.3812,
    longitude: 106.8456,
    kisaranHarga: '$$',
    jamOperasional: '11:00 - 21:30 WIB',
    statusVerifikasi: 'IN_REVIEW',
    foto: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80',
  },
  {
    namaRestoran: 'Warung Sate Halal Pak Didi',
    kategoriKuliner: 'F&B Lokal Depok',
    statusSertifikasi: 'Terverifikasi BPJPH',
    nomorSertifikatHalal: 'ID32110004567890324',
    alamat: 'Jl. Ir. H. Juanda No. 45',
    kecamatan: 'Beji',
    latitude: -6.3701,
    longitude: 106.83,
    kisaranHarga: '$',
    jamOperasional: '09:00 - 22:00 WIB',
    statusVerifikasi: 'VERIFIED',
    foto: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=800&q=80',
  },
  {
    namaRestoran: 'Nasi Padang Mande Riang Halal',
    kategoriKuliner: 'F&B Lokal Depok',
    statusSertifikasi: 'Terverifikasi BPJPH',
    nomorSertifikatHalal: 'ID32110007654320524',
    alamat: 'Jl. Siliwangi No. 88',
    kecamatan: 'Pancoran Mas',
    latitude: -6.399,
    longitude: 106.812,
    kisaranHarga: '$',
    jamOperasional: '07:00 - 22:00 WIB',
    statusVerifikasi: 'VERIFIED',
    foto: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800&q=80',
  },
  {
    namaRestoran: 'Resto Seoul Kitchen Halal Certified',
    kategoriKuliner: 'Restoran Korea Halal',
    statusSertifikasi: 'Terverifikasi BPJPH',
    nomorSertifikatHalal: 'ID32110008888880624',
    alamat: 'Grand Depok City Mall Lt. 2',
    kecamatan: 'Cimanggis',
    latitude: -6.375,
    longitude: 106.85,
    kisaranHarga: '$$$',
    jamOperasional: '10:00 - 22:00 WIB',
    statusVerifikasi: 'VERIFIED',
    foto: 'https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=800&q=80',
  },
];

const mockArtikel = [
  {
    judul: 'Titik Kritis Bahan Baku Halal pada Makanan Olahan Modern',
    slug: 'titik-kritis-bahan-baku-halal-olahan-modern',
    kategori: 'Sains Pangan',
    penulis: 'Dr. Ir. Siti Halimah, M.Sc.',
    ringkasan: 'Mengenal enzim, emulsifier E471, dan gelatin dalam pangan olahan impor — mana yang aman, mana yang harus diwaspadai.',
    isiKonten: 'Pembahasan mendalam tentang proses identifikasi bahan turunan hewani pada produk pangan olahan modern. Membedakan enzim mikrobial vs hewani, serta regulasi BPJPH terkini mengenai sertifikasi produk olahan.',
    statusPublikasi: 'Published',
    foto: 'https://images.unsplash.com/photo-1532094349884-543559c3661a?w=800&q=80',
  },
  {
    judul: 'Telaah Fiqih Kontemporer: Hukum Mengonsumsi Produk Fermentasi & Mirin',
    slug: 'telaah-fiqih-produk-fermentasi-mirin',
    kategori: 'Hukum Syariat',
    penulis: 'Ustadz Dr. Ahmad Zaki, MA',
    ringkasan: 'Kajian fatwa MUI tentang batas toleransi alkohol alami dari fermentasi buah/sayur vs arak masak terlarang.',
    isiKonten: 'Kajian fiqih mendalam mengenai perbedaan khamr dan alkohol alami hasil fermentasi nabati. Mengupas fatwa MUI Nomor 10 Tahun 2018 tentang standar kehalalan produk fermentasi bumbu masakan Jepang dan Korea.',
    statusPublikasi: 'Published',
    foto: 'https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?w=800&q=80',
  },
  {
    judul: 'Mitos vs Fakta: Mengidentifikasi Kandungan Lemak Babi (Porcine) via Uji Lab PCR',
    slug: 'mitos-vs-fakta-uji-lab-porcine-pcr',
    kategori: 'Uji Lab & Mitos',
    penulis: 'Tim Lab Bio-Sains Depok',
    ringkasan: 'Bagaimana metode real-time PCR mendeteksi DNA babi hingga level ppm pada bumbu olahan dan kosmetik.',
    isiKonten: 'Penjelasan ilmiah tahapan preparasi sampel dan amplifikasi DNA spesifik babi menggunakan teknik Polymerase Chain Reaction (PCR). Akurasi dan batasan uji analitik dalam memastikan kehalalan bahan pangan komersial.',
    statusPublikasi: 'Published',
    foto: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=800&q=80',
  },
  {
    judul: 'Survival Guide: Tips Cermat Memilih Restoran Korea Halal di Depok',
    slug: 'survival-guide-resto-korea-halal-depok',
    kategori: 'Survival Guide',
    penulis: 'Halal Explorer Depok',
    ringkasan: 'Panduan praktis memeriksa logo halal resmi, menanyakan bahan marinasi, dan memilih menu aman bebas alkohol.',
    isiKonten: '5 checklist wajib sebelum memesan makanan Korea: cek sertifikasi BPJPH/LPPOM, verifikasi saus gochujang, pastikan daging disembelih syar\'i, hindari kuah kaldu non-halal, dan pilih resto yang memiliki sertifikat penyelia halal.',
    statusPublikasi: 'Published',
    foto: 'https://images.unsplash.com/photo-1537031503481-5a1f9b7f2bae?w=800&q=80',
  },
  {
    judul: 'Membedah Sertifikasi Halal BPJPH: Jalur Reguler vs Self Declare',
    slug: 'membedah-sertifikasi-halal-reguler-vs-self-declare',
    kategori: 'Sains Pangan',
    penulis: 'Pendamping Halal Indonesia',
    ringkasan: 'Perbedaan mendasar proses audit Lembaga Pemeriksa Halal (LPH) dan pendampingan PPH bagi pelaku UMKM kuliner.',
    isiKonten: 'Ulasan komprehensif alur pengajuan sertifikat halal di Indonesia. Kriteria UMKM yang berhak menggunakan jalur Self Declare gratis vs kewajiban jalur Reguler untuk restoran dan industri pengolahan daging.',
    statusPublikasi: 'Published',
    foto: 'https://images.unsplash.com/photo-1502741338009-cac2772e18bc?w=800&q=80',
  },
  {
    judul: 'Inovasi Pangan Fungsional Tempe Koro Pedang Sebagai Sumber Protein Pengganti Kedelai Impor',
    slug: 'inovasi-tempe-koro-pedang-protein-lokal',
    kategori: 'Sains Pangan',
    penulis: 'Pusat Riset Pangan Lokal RPNN',
    ringkasan: 'Riset nutrisi kacang koro pedang (Canavalia gladiata) khas Depok: bebas GMO, tinggi serat, dan thayyib.',
    isiKonten: 'Hasil analisis laboratorium gizi membuktikan tempe koro pedang memiliki kadar protein 24-28%, asam amino esensial lengkap, serta bebas dari rekayasa genetika (non-GMO). Alternatif pangan lokal yang unggul, halal, dan berdaulat.',
    statusPublikasi: 'Published',
    foto: 'https://images.unsplash.com/photo-1555664424-778a1e5e1b48?w=800&q=80',
  },
];

const mockResep = [
  {
    judulResep: 'Bulgogi Daging Sapi Saus Apel Halal Tanpa Mirin',
    slug: 'bulgogi-daging-sapi-halal-tanpa-mirin',
    kategoriResep: 'Olahan Sehat',
    porsi: 4,
    waktuMasakMenit: 30,
    tingkatKesulitan: 'Sedang',
    deskripsi: 'Resep bulgogi autentik Korea menggunakan perasan buah pir & apel sebagai pengganti arak beras. Halal, lezat, dan tersertifikasi.',
    bahanBahan: [
      { nama: 'Daging Sapi Has Luar', takaran: '500g' },
      { nama: 'Buah Pir Korea (parut)', takaran: '1 Buah' },
      { nama: 'Buah Apel (parut)', takaran: '1 Buah' },
      { nama: 'Kecap Asin Halal', takaran: '4 sdm' },
      { nama: 'Minyak Wijen Halal', takaran: '2 sdm' },
      { nama: 'Bawang Putih', takaran: '3 siung' },
      { nama: 'Gula Merah', takaran: '1 sdm' },
      { nama: 'Bawang Bombay', takaran: '1/2 buah' },
    ],
    instruksi: [
      { nomor: 1, text: 'Iris daging sapi tipis-tipis.' },
      { nomor: 2, text: 'Campurkan parutan pir, apel, kecap asin, minyak wijen, bawang putih, dan gula merah.' },
      { nomor: 3, text: 'Marinasi daging selama minimal 30 menit.' },
      { nomor: 4, text: 'Panaskan wajan anti lengket, masak daging hingga matang kecoklatan.' },
    ],
    statusPublikasi: 'PUBLISHED',
    foto: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80',
  },
  {
    judulResep: 'Sundubu Jjigae Sup Tahu Pedas Kaldu Ayam Kampung',
    slug: 'sundubu-jjigae-pedas-kaldu-ayam-kampung',
    kategoriResep: 'Olahan Sehat',
    porsi: 3,
    waktuMasakMenit: 25,
    tingkatKesulitan: 'Mudah',
    deskripsi: 'Sup tahu sutra pedas khas Korea dengan kuah kaldu ayam kampung asli yang gurih, segar, dan menghangatkan tubuh.',
    bahanBahan: [
      { nama: 'Tahu Sutra / Tofu Halal', takaran: '300g' },
      { nama: 'Daging Ayam Cincang', takaran: '100g' },
      { nama: 'Kaldu Ayam Kampung', takaran: '400ml' },
      { nama: 'Bubuk Cabai Halal (Gochugaru)', takaran: '2 sdm' },
      { nama: 'Minyak Wijen Halal', takaran: '1 sdm' },
      { nama: 'Telur Ayam', takaran: '1 butir' },
      { nama: 'Daun Bawang', takaran: '1 batang' },
    ],
    instruksi: [
      { nomor: 1, text: 'Tumis daging ayam cincang dan gochugaru dengan minyak wijen hingga harum.' },
      { nomor: 2, text: 'Tuangkan kaldu ayam kampung, biarkan mendidih.' },
      { nomor: 3, text: 'Masukkan tahu sutra utuh atau dipotong besar, bumbui dengan kecap asin dan garam.' },
      { nomor: 4, text: 'Pecahkan 1 butir telur di atas sup sesaat sebelum diangkat, taburi irisan daun bawang.' },
    ],
    statusPublikasi: 'PUBLISHED',
    foto: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=80',
  },
  {
    judulResep: 'Tteokbokki Saus Gochujang Homemade Tanpa Mirin & Alkohol',
    slug: 'tteokbokki-gochujang-homemade-halal',
    kategoriResep: 'Bebas Bahan Sintetis',
    porsi: 4,
    waktuMasakMenit: 35,
    tingkatKesulitan: 'Sedang',
    deskripsi: 'Kue beras kenyal tteokbokki buatan sendiri dengan pasta cabai gochujang fermentasi alami tanpa kandungan arak/alkohol.',
    bahanBahan: [
      { nama: 'Tteokbokki / Kue Beras Halal', takaran: '350g' },
      { nama: 'Fish Cake / Eomuk Bersertifikat Halal', takaran: '100g' },
      { nama: 'Gochujang Halal BPJPH', takaran: '3 sdm' },
      { nama: 'Gula Pasir / Madu Murni', takaran: '1.5 sdm' },
      { nama: 'Air Kaldu Teri / Rumput Laut', takaran: '350ml' },
      { nama: 'Wijen Sangrai', takaran: '1 sdt' },
    ],
    instruksi: [
      { nomor: 1, text: 'Rendam tteokbokki dalam air hangat selama 10 menit jika disimpan di lemari pendingin.' },
      { nomor: 2, text: 'Rebus air kaldu teri bersama gochujang halal dan gula hingga larut merata.' },
      { nomor: 3, text: 'Masukkan tteokbokki dan potongan eomuk, masak dengan api sedang hingga saus mengental.' },
      { nomor: 4, text: 'Angkat dan sajikan selagi hangat dengan taburan biji wijen sangrai.' },
    ],
    statusPublikasi: 'PUBLISHED',
    foto: 'https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=800&q=80',
  },
  {
    judulResep: 'Tempe Bacem Koro Pedang Gurih Manis Rendah Gula',
    slug: 'tempe-bacem-koro-pedang-rendah-gula',
    kategoriResep: 'Pangan Lokal / Koro Pedang',
    porsi: 6,
    waktuMasakMenit: 45,
    tingkatKesulitan: 'Mudah',
    deskripsi: 'Olahan khas nusantara berbahan dasar tempe kacang koro pedang lokal Kota Depok. Sumber protein nabati alami yang ramah gula darah.',
    bahanBahan: [
      { nama: 'Tempe Koro Pedang Segar', takaran: '400g' },
      { nama: 'Air Kelapa Murni', takaran: '500ml' },
      { nama: 'Gula Aren Organik', takaran: '40g' },
      { nama: 'Bawang Merah', takaran: '6 butir' },
      { nama: 'Bawang Putih', takaran: '3 siung' },
      { nama: 'Ketumbar Sangrai', takaran: '1 sdm' },
      { nama: 'Daun Salam & Lengkuas', takaran: '2 lembar / 2 cm' },
      { nama: 'Air Asam Jawa', takaran: '1 sdm' },
    ],
    instruksi: [
      { nomor: 1, text: 'Potong tempe koro pedang setebal 1.5 cm, kerat permukaannya agar bumbu meresap.' },
      { nomor: 2, text: 'Haluskan bawang merah, bawang putih, dan ketumbar.' },
      { nomor: 3, text: 'Rebus tempe bersama bumbu halus, air kelapa, gula aren, daun salam, lengkuas, dan asam jawa dengan api kecil hingga air menyusut habis.' },
      { nomor: 4, text: 'Panggang atau goreng sebentar dengan sedikit minyak hingga kecoklatan.' },
    ],
    statusPublikasi: 'PUBLISHED',
    foto: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=800&q=80',
  },
  {
    judulResep: 'Japchae Mi Sayur Halal Wijen Sangrai',
    slug: 'japchae-mi-sayur-halal-wijen-sangrai',
    kategoriResep: 'Olahan Sehat',
    porsi: 4,
    waktuMasakMenit: 30,
    tingkatKesulitan: 'Sedang',
    deskripsi: 'Sohun ubi jalar Korea ditumis bersama aneka sayuran segar renyah, jamur shiitake, dan bumbu kecap manis gurih bersertifikasi halal.',
    bahanBahan: [
      { nama: 'Dangmyeon / Sohun Ubi Korea Halal', takaran: '200g' },
      { nama: 'Jamur Shiitake Iris', takaran: '5 buah' },
      { nama: 'Wortel Iris Korek Api', takaran: '1 buah' },
      { nama: 'Bayam Jepang / Horenso', takaran: '100g' },
      { nama: 'Bawang Bombay', takaran: '1/2 buah' },
      { nama: 'Kecap Asin Halal & Minyak Wijen', takaran: 'masing-masing 3 sdm' },
    ],
    instruksi: [
      { nomor: 1, text: 'Rebus sohun ubi jalar hingga matang kenyal, tiriskan lalu lumuri dengan 1 sdm minyak wijen.' },
      { nomor: 2, text: 'Tumis terpisah setiap sayuran (wortel, bayam, jamur, bawang bombay) dengan sedikit garam agar warna tetap cerah.' },
      { nomor: 3, text: 'Campurkan sohun, tumisan sayuran, kecap asin, minyak wijen, dan sedikit gula dalam mangkuk besar.' },
      { nomor: 4, text: 'Aduk merata menggunakan sarung tangan plastik, lalu sajikan dengan taburan wijen sangrai.' },
    ],
    statusPublikasi: 'PUBLISHED',
    foto: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800&q=80',
  },
  {
    judulResep: 'Ayam Goreng Saus Madu Pedas Korea (Yangnyeom Chicken Halal)',
    slug: 'yangnyeom-chicken-halal-saus-madu-pedas',
    kategoriResep: 'Olahan Sehat',
    porsi: 4,
    waktuMasakMenit: 40,
    tingkatKesulitan: 'Sedang',
    deskripsi: 'Ayam goreng renyah krispi berbalut saus madu pedas manis khas Korea. Bebas arak masak dan 100% menggunakan bumbu halal lokal terverifikasi.',
    bahanBahan: [
      { nama: 'Sayap atau Daging Ayam Halal', takaran: '500g' },
      { nama: 'Tepung Maizena / Pati Jagung', takaran: '6 sdm' },
      { nama: 'Bawang Putih Parut', takaran: '4 siung' },
      { nama: 'Jahe Parut', takaran: '1 sdt' },
      { nama: 'Madu Alami Depok', takaran: '3 sdm' },
      { nama: 'Saus Gochujang Halal', takaran: '2 sdm' },
      { nama: 'Saus Tomat Halal', takaran: '2 sdm' },
    ],
    instruksi: [
      { nomor: 1, text: 'Marinasi potongan ayam dengan bawang putih, jahe, garam, dan lada selama 20 menit.' },
      { nomor: 2, text: 'Baluri ayam tipis-tipis ke dalam tepung maizena, lalu goreng dengan teknik double-fry hingga ekstra renyah.' },
      { nomor: 3, text: 'Masak bahan saus (madu, gochujang, saus tomat, sedikit air) dalam wajan hingga berbuih kental.' },
      { nomor: 4, text: 'Masukkan ayam goreng ke dalam wajan saus, aduk cepat hingga seluruh permukaan terbalut rata.' },
    ],
    statusPublikasi: 'PUBLISHED',
    foto: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=800&q=80',
  },
];

const mockWisata = [
  {
    namaDestinasi: 'Taman Hutan Raya Depok & Kawasan Religi Situ Pengasinan',
    kategoriWisata: 'Wisata Alam',
    lokasi: 'Jl. Pengasinan Raya, Sawangan',
    kecamatan: 'Sawangan',
    latitude: -6.4214,
    longitude: 106.7645,
    fasilitas: ['Musholla Bersih', 'Tempat Wudhu Terpisah', 'Kuliner Halal', 'Toilet Ramah Muslim'],
    jamBuka: '07:00 - 17:30 WIB',
    hargaTiket: 'Rp 5.000 / orang',
    deskripsi: 'Destinasi wisata hijau yang asri dengan kemudahan sarana ibadah di setiap titik utama kawasan.',
    statusVerifikasi: 'VERIFIED',
    foto: 'https://images.unsplash.com/photo-1540979388789-6cee28a1cdc9?w=800&q=80',
  },
  {
    namaDestinasi: 'Masjid Dian Al-Mahri (Masjid Kubah Emas) Depok',
    kategoriWisata: 'Wisata Religi',
    lokasi: 'Jl. Meruyung Raya, Cinere',
    kecamatan: 'Cinere',
    latitude: -6.3833,
    longitude: 106.7725,
    fasilitas: ['Musholla Bersih', 'Tempat Wudhu Terpisah', 'Kuliner Halal', 'Parkir Luas'],
    jamBuka: '04:00 - 21:00 WIB',
    hargaTiket: 'Gratis',
    deskripsi: 'Masjid megah berlapis kubah emas murni, landmark religi kebanggaan Kota Depok yang terbuka untuk umum.',
    statusVerifikasi: 'VERIFIED',
    foto: 'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?w=800&q=80',
  },
  {
    namaDestinasi: 'Kampung Budaya Betawi Setu Babakan',
    kategoriWisata: 'Wisata Budaya',
    lokasi: 'Jl. RM. Kahfi II, Jagakarsa',
    kecamatan: 'Beji',
    latitude: -6.342,
    longitude: 106.824,
    fasilitas: ['Musholla Bersih', 'Kuliner Halal', 'Area Parkir'],
    jamBuka: '09:00 - 17:00 WIB',
    hargaTiket: 'Rp 10.000 / orang',
    deskripsi: 'Kawasan pelestarian budaya Betawi dengan pertunjukan seni, kuliner khas, dan nuansa kampung halaman yang autentik.',
    statusVerifikasi: 'VERIFIED',
    foto: 'https://images.unsplash.com/photo-1555400038-63f5ba517a47?w=800&q=80',
  },
  {
    namaDestinasi: 'Danau Situ Rawa Besar Depok',
    kategoriWisata: 'Wisata Alam',
    lokasi: 'Pancoran Mas, Depok',
    kecamatan: 'Pancoran Mas',
    latitude: -6.395,
    longitude: 106.818,
    fasilitas: ['Musholla Bersih', 'Kuliner Halal', 'Spot Foto'],
    jamBuka: '06:00 - 18:00 WIB',
    hargaTiket: 'Gratis',
    deskripsi: 'Danau buatan alami dengan suasana sejuk dan spot foto instagramable, cocok untuk keluarga Muslim.',
    statusVerifikasi: 'VERIFIED',
    foto: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
  },
  {
    namaDestinasi: 'Taman Wisata Matahari Puncak',
    kategoriWisata: 'Wisata Keluarga',
    lokasi: 'Jl. Raya Puncak KM 93, Bogor',
    kecamatan: 'Cimanggis',
    latitude: -6.65,
    longitude: 106.92,
    fasilitas: ['Musholla Bersih', 'Tempat Wudhu Terpisah', 'Kuliner Halal', 'Area Bermain'],
    jamBuka: '08:00 - 17:00 WIB',
    hargaTiket: 'Rp 60.000 / orang',
    deskripsi: 'Taman hiburan keluarga dengan kolam renang, wahana, dan fasilitas ibadah lengkap. Cocok untuk liburan akhir pekan.',
    statusVerifikasi: 'VERIFIED',
    foto: 'https://images.unsplash.com/photo-1575783970733-1aaedde1db74?w=800&q=80',
  },
  {
    namaDestinasi: 'Pesona Alam Eco Resort Puncak',
    kategoriWisata: 'Wisata Keluarga',
    lokasi: 'Jl. Hanjawar, Pacet, Cianjur',
    kecamatan: 'Sukmajaya',
    latitude: -6.7,
    longitude: 107.02,
    fasilitas: ['Musholla Bersih', 'Kuliner Halal', 'Penginapan Ramah Muslim'],
    jamBuka: 'Buka 24 Jam',
    hargaTiket: 'Mulai Rp 350.000',
    deskripsi: 'Resor bernuansa alam sejuk di tengah hutan pinus dengan makanan bersertifikasi halal dan kemudahan ibadah shalat berjamaah.',
    statusVerifikasi: 'VERIFIED',
    foto: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80',
  },
];

const mockMedia = [
  {
    judul: 'Podcast Halal Insight Ep. 01: Mengupas Titik Kritis Daging Impor',
    tipeMedia: 'AUDIO_PODCAST',
    embedUrl: 'https://open.spotify.com/episode/sample',
    host: 'Ahmad Faiz',
    narasumber: 'Prof. Bambang (LPPOM Halal Auditor)',
    deskripsi: 'Dialog santai model Escape membahas seluk beluk audit rumah potong hewan luar negeri dan apa yang perlu konsumen tahu.',
    statusPublikasi: 'PUBLISHED',
    foto: 'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?w=800&q=80',
  },
  {
    judul: 'Shorts: 3 Ciri Restoran Korea yang Menggunakan Bumbu Halal Bersertifikat',
    tipeMedia: 'VIDEO_SHORTS',
    embedUrl: 'https://youtube.com/shorts/sample',
    host: 'Dian Laksmi',
    narasumber: 'Chef Hana (Halal Korean Culinary)',
    deskripsi: 'Tips cepat 60 detik membedakan gochujang halal bersertifikasi BPJPH dari produk yang belum tersertifikasi.',
    statusPublikasi: 'PUBLISHED',
    foto: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=800&q=80',
  },
  {
    judul: 'Podcast Ep. 02: Resep Ramadhan — Masakan Korea Halal untuk Sahur & Iftar',
    tipeMedia: 'AUDIO_PODCAST',
    embedUrl: 'https://open.spotify.com/episode/sample2',
    host: 'Ahmad Faiz',
    narasumber: 'Chef Sari Nurul (Korean Halal Cook)',
    deskripsi: 'Inspirasi menu sahur dan buka puasa dengan masakan Korea halal yang praktis, bergizi, dan lezat.',
    statusPublikasi: 'PUBLISHED',
    foto: 'https://images.unsplash.com/photo-1555664424-778a1e5e1b48?w=800&q=80',
  },
];

const mockLogs = [
  {
    aksi: 'Create',
    modulTarget: 'KULINER',
    keterangan: "Menambahkan restoran baru 'Chuseok Korean Halal BBQ'",
  },
  {
    aksi: 'Update',
    modulTarget: 'KULINER',
    keterangan: "Menyetujui verifikasi restoran Korea Halal 'Chuseok Korean Halal BBQ'",
  },
  {
    aksi: 'Create',
    modulTarget: 'ARTIKEL_EDUKASI',
    keterangan: "Mempublikasikan artikel 'Titik Kritis Bahan Baku Halal pada Makanan Olahan Modern'",
  },
  {
    aksi: 'Create',
    modulTarget: 'USER',
    keterangan: 'Sesi masuk administrator berhasil via IP 127.0.0.1',
  },
];

async function main() {
  console.log('--- Mulai Seeding Database Halal Channel ---');

  // 1. Roles
  let roleAdmin = await prisma.role.findFirst({ where: { namaRole: 'Admin' } });
  if (!roleAdmin) {
    roleAdmin = await prisma.role.create({
      data: {
        namaRole: 'Admin',
        deskripsi: 'Pengelola penuh sistem Halal Channel',
      },
    });
  }

  let roleUser = await prisma.role.findFirst({ where: { namaRole: 'User' } });
  if (!roleUser) {
    roleUser = await prisma.role.create({
      data: {
        namaRole: 'User',
        deskripsi: 'Pengunjung umum platform',
      },
    });
  }

  // 2. Users
  const hashedPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@rpnn.depok.go.id' },
    update: {},
    create: {
      namaLengkap: 'Admin Halal Channel',
      email: 'admin@rpnn.depok.go.id',
      password: hashedPassword,
      roleId: roleAdmin.id,
    },
  });

  const hashedPasswordUser = await bcrypt.hash('user123', 10);
  await prisma.user.upsert({
    where: { email: 'user@halalchannel.id' },
    update: {},
    create: {
      namaLengkap: 'User Halal Channel',
      email: 'user@halalchannel.id',
      password: hashedPasswordUser,
      roleId: roleUser.id,
    },
  });

  // 3. Kategori Kuliner
  const kategoriKulinerMap = {};
  const kategoriKulinerNames = ['Restoran Korea Halal', 'F&B Lokal Depok', 'Cafe Ramah Muslim', 'Fast Food Halal'];
  for (const name of kategoriKulinerNames) {
    let cat = await prisma.kategoriKuliner.findFirst({ where: { namaKategori: name } });
    if (!cat) {
      cat = await prisma.kategoriKuliner.create({
        data: {
          namaKategori: name,
          icon: name.includes('Korea') ? 'Utensils' : 'Store',
        },
      });
    }
    kategoriKulinerMap[name] = cat.id;
  }

  // 4. Restoran / Kuliner
  for (const k of mockKuliner) {
    const existing = await prisma.restoran.findFirst({ where: { namaRestoran: k.namaRestoran } });
    const catId = kategoriKulinerMap[k.kategoriKuliner] || Object.values(kategoriKulinerMap)[0];
    
    // Map statusSertifikasi to Enum
    let statusCert = 'Terverifikasi_BPJPH';
    if (k.statusSertifikasi === 'Self Declare') statusCert = 'Self_Declare';
    if (k.statusSertifikasi === 'Proses') statusCert = 'Proses';

    if (!existing) {
      await prisma.restoran.create({
        data: {
          adminId: admin.id,
          kategoriKulinerId: catId,
          namaRestoran: k.namaRestoran,
          alamat: k.alamat,
          kecamatan: k.kecamatan,
          latitude: k.latitude,
          longitude: k.longitude,
          nomorSertifikatHalal: k.nomorSertifikatHalal,
          statusSertifikasi: statusCert,
          statusVerifikasi: k.statusVerifikasi || 'VERIFIED',
          jamOperasional: k.jamOperasional,
          kisaranHarga: k.kisaranHarga,
          fotoUtama: k.foto,
        },
      });
    }
  }
  console.log('✓ Restoran / Kuliner seeded');

  // 5. Kategori Edukasi
  const kategoriEdukasiMap = {};
  const kategoriEdukasiList = [
    { name: 'Sains Pangan', slug: 'sains-pangan' },
    { name: 'Hukum Syariat', slug: 'hukum-syariat' },
    { name: 'Uji Lab & Mitos', slug: 'uji-lab-mitos' },
    { name: 'Survival Guide', slug: 'survival-guide' },
  ];
  for (const ke of kategoriEdukasiList) {
    let cat = await prisma.kategoriEdukasi.findFirst({ where: { namaKategori: ke.name } });
    if (!cat) {
      cat = await prisma.kategoriEdukasi.create({
        data: {
          namaKategori: ke.name,
          slug: ke.slug,
        },
      });
    }
    kategoriEdukasiMap[ke.name] = cat.id;
  }

  // 6. Edukasi
  for (const a of mockArtikel) {
    const existing = await prisma.edukasi.findFirst({ where: { slug: a.slug } });
    const catId = kategoriEdukasiMap[a.kategori] || Object.values(kategoriEdukasiMap)[0];
    if (!existing) {
      await prisma.edukasi.create({
        data: {
          adminId: admin.id,
          kategoriEdukasiId: catId,
          judul: a.judul,
          slug: a.slug,
          penulis: a.penulis,
          ringkasan: a.ringkasan,
          isiKonten: a.isiKonten,
          statusPublikasi: 'Published',
          foto: a.foto,
        },
      });
    }
  }
  console.log('✓ Edukasi seeded');

  // 7. Resep
  for (const r of mockResep) {
    const existing = await prisma.resep.findFirst({ where: { slug: r.slug } });
    if (!existing) {
      const createdResep = await prisma.resep.create({
        data: {
          adminId: admin.id,
          judulResep: r.judulResep,
          slug: r.slug,
          kategoriResep: r.kategoriResep,
          deskripsi: r.deskripsi,
          porsi: r.porsi,
          waktuMasakMenit: r.waktuMasakMenit,
          tingkatKesulitan: r.tingkatKesulitan,
          statusPublikasi: 'PUBLISHED',
          fotoResep: r.foto,
        },
      });

      // Tambahkan bahan-bahan
      if (Array.isArray(r.bahanBahan)) {
        await prisma.bahanResep.createMany({
          data: r.bahanBahan.map((b) => ({
            resepId: createdResep.id,
            namaBahan: b.nama,
            takaran: b.takaran,
            catatanHalal: 'Bersertifikat Halal / Nabati',
          })),
        });
      }

      // Tambahkan langkah instruksi
      if (Array.isArray(r.instruksi)) {
        await prisma.langkahResep.createMany({
          data: r.instruksi.map((ins) => ({
            resepId: createdResep.id,
            nomorUrutan: ins.nomor,
            instruksi: ins.text,
          })),
        });
      }
    }
  }
  console.log('✓ Resep seeded');

  // 8. Wisata Halal
  for (const w of mockWisata) {
    const existing = await prisma.wisataHalal.findFirst({ where: { namaDestinasi: w.namaDestinasi } });
    if (!existing) {
      const createdWisata = await prisma.wisataHalal.create({
        data: {
          adminId: admin.id,
          namaDestinasi: w.namaDestinasi,
          kategoriWisata: w.kategoriWisata,
          lokasi: w.lokasi,
          kecamatan: w.kecamatan,
          latitude: w.latitude,
          longitude: w.longitude,
          deskripsi: w.deskripsi,
          hargaTiket: w.hargaTiket,
          jamBuka: w.jamBuka,
          statusVerifikasi: w.statusVerifikasi || 'VERIFIED',
          fotoDestinasi: w.foto,
        },
      });

      // Tambahkan fasilitas
      if (Array.isArray(w.fasilitas)) {
        await prisma.fasilitasHalal.createMany({
          data: w.fasilitas.map((f) => ({
            wisataId: createdWisata.id,
            jenisFasilitas: f,
            keterangan: 'Tersedia di lokasi',
          })),
        });
      }
    }
  }
  console.log('✓ Wisata Halal seeded');

  // 9. Media
  for (const m of mockMedia) {
    const existing = await prisma.media.findFirst({ where: { judul: m.judul } });
    if (!existing) {
      await prisma.media.create({
        data: {
          adminId: admin.id,
          judul: m.judul,
          tipeMedia: m.tipeMedia,
          embedUrl: m.embedUrl,
          host: m.host,
          narasumber: m.narasumber,
          deskripsi: m.deskripsi,
          statusPublikasi: m.statusPublikasi || 'PUBLISHED',
          foto: m.foto,
        },
      });
    }
  }
  console.log('✓ Media seeded');

  // 10. Log Aktivitas
  const logCount = await prisma.logAktivitasAdmin.count();
  if (logCount === 0) {
    for (const log of mockLogs) {
      await prisma.logAktivitasAdmin.create({
        data: {
          adminId: admin.id,
          aksi: log.aksi,
          modulTarget: log.modulTarget,
          keterangan: log.keterangan,
        },
      });
    }
  }
  console.log('✓ Log Aktivitas seeded');

  console.log('=== SEEDING SELESAI DENGAN SUKSES ===');
}

main()
  .catch((e) => {
    console.error('Error saat seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
