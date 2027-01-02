/**
 * publicController.js
 * Controller untuk endpoint publik (tanpa auth) — Halaman Utama frontend & Halaman Direktori Publik.
 * Mengambil data langsung dari basis data Prisma (MySQL), dengan fallback data awal jika database offline.
 */

const prisma = require('../config/db');

// Helper untuk format data konsisten dengan frontend
const formatRestoran = (r) => ({
  id: r.id,
  namaRestoran: r.namaRestoran,
  kategoriKuliner: r.kategoriKuliner?.namaKategori || 'Restoran Korea Halal',
  kategori: r.kategoriKuliner?.namaKategori || 'Restoran Korea Halal',
  statusSertifikasi:
    r.statusSertifikasi === 'Terverifikasi_BPJPH'
      ? 'Terverifikasi BPJPH'
      : r.statusSertifikasi === 'Self_Declare'
      ? 'Self Declare'
      : r.statusSertifikasi,
  nomorSertifikatHalal: r.nomorSertifikatHalal || '',
  fotoSertifikat: r.fotoSertifikat || '',
  lembagaPenerbit: r.lembagaPenerbit || 'BPJPH RI',
  tanggalTerbitSertifikat: r.tanggalTerbitSertifikat || null,
  alamat: r.alamat || '',
  kecamatan: r.kecamatan || '',
  latitude: r.latitude ? Number(r.latitude) : -6.3688,
  longitude: r.longitude ? Number(r.longitude) : 106.8332,
  kisaranHarga: r.kisaranHarga || '$$',
  jamOperasional: r.jamOperasional || '10:00 - 22:00 WIB',
  statusVerifikasi: r.statusVerifikasi || 'VERIFIED',
  foto: r.fotoUtama || '',
  fotoUtama: r.fotoUtama || '',
  createdAt: r.createdAt,
});

const formatEdukasi = (e) => ({
  id: e.id,
  judul: e.judul,
  slug: e.slug,
  kategori: e.kategoriEdukasi?.namaKategori || 'Sains Pangan',
  penulis: e.penulis || e.admin?.namaLengkap || 'Tim Halal Channel',
  sumber: e.penulis || e.admin?.namaLengkap || 'Tim Halal Channel',
  ringkasan: e.ringkasan || (e.isiKonten ? e.isiKonten.slice(0, 180) + '...' : ''),
  isiKonten: e.isiKonten || '',
  statusPublikasi: e.statusPublikasi === 'Published' ? 'PUBLISHED' : 'DRAFT',
  waktuBaca: `${Math.max(3, Math.ceil((e.isiKonten?.length || 500) / 400))} menit`,
  foto: e.foto || 'https://images.unsplash.com/photo-1532094349884-543559c3661a?w=800&q=80',
  createdAt: e.createdAt,
});

// Versi ringkas untuk endpoint daftar/pencarian (tanpa isiKonten agar payload kecil)
const formatEdukasiSummary = (e) => {
  const plainContent = e.isiKonten
    ? String(e.isiKonten).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
    : '';

  return {
    id: e.id,
    judul: e.judul,
    slug: e.slug,
    kategori: e.kategoriEdukasi?.namaKategori || 'Sains Pangan',
    penulis: e.penulis || e.admin?.namaLengkap || 'Tim Halal Channel',
    sumber: e.penulis || e.admin?.namaLengkap || 'Tim Halal Channel',
    ringkasan: e.ringkasan || (plainContent ? `${plainContent.slice(0, 180)}...` : ''),
    statusPublikasi: e.statusPublikasi === 'Published' ? 'PUBLISHED' : 'DRAFT',
    waktuBaca: `${Math.max(3, Math.ceil((e.isiKonten?.length || 500) / 400))} menit`,
    foto: e.foto || 'https://images.unsplash.com/photo-1532094349884-543559c3661a?w=800&q=80',
    createdAt: e.createdAt,
  };
};

// Field yang cukup diambil untuk endpoint daftar artikel
const edukasiSummarySelect = {
  id: true,
  judul: true,
  slug: true,
  penulis: true,
  ringkasan: true,
  isiKonten: true,
  statusPublikasi: true,
  foto: true,
  createdAt: true,
  kategoriEdukasi: { select: { namaKategori: true } },
  admin: { select: { namaLengkap: true } },
};

const formatResep = (r) => {
  const bahanText =
    Array.isArray(r.bahanResep) && r.bahanResep.length > 0
      ? r.bahanResep.map((b) => (b.takaran ? `${b.takaran} ${b.namaBahan}` : b.namaBahan)).join('\n')
      : r.deskripsi || '';
  const instruksiText =
    Array.isArray(r.langkahResep) && r.langkahResep.length > 0
      ? r.langkahResep.map((l) => `${l.nomorUrutan}. ${l.instruksi}`).join('\n')
      : '';

  return {
    id: r.id,
    judulResep: r.judulResep,
    slug: r.slug,
    kategoriResep: r.kategoriResep || 'Olahan Sehat',
    porsi: r.porsi || 4,
    waktuMasakMenit: r.waktuMasakMenit || 30,
    tingkatKesulitan: r.tingkatKesulitan || 'Sedang',
    deskripsi: r.deskripsi || '',
    bahanBahan: bahanText,
    bahan: Array.isArray(r.bahanResep) ? r.bahanResep.map((b) => ({ nama: b.namaBahan, takaran: b.takaran })) : [],
    instruksi: instruksiText,
    langkah: Array.isArray(r.langkahResep) ? r.langkahResep.map((l) => ({ nomor: l.nomorUrutan, text: l.instruksi })) : [],
    statusPublikasi: r.statusPublikasi || 'PUBLISHED',
    foto: r.fotoResep || '',
    fotoResep: r.fotoResep || '',
    createdAt: r.createdAt,
  };
};

const formatWisata = (w) => ({
  id: w.id,
  namaDestinasi: w.namaDestinasi,
  kategoriWisata: w.kategoriWisata || 'Wisata Alam',
  lokasi: w.lokasi || '',
  kecamatan: w.kecamatan || '',
  latitude: w.latitude ? Number(w.latitude) : -6.4214,
  longitude: w.longitude ? Number(w.longitude) : 106.7645,
  fasilitas:
    Array.isArray(w.fasilitasHalal) && w.fasilitasHalal.length > 0
      ? w.fasilitasHalal.map((f) => f.jenisFasilitas)
      : ['Musholla Bersih', 'Tempat Wudhu Terpisah', 'Kuliner Halal'],
  fasilitasDetail:
    Array.isArray(w.fasilitasHalal) && w.fasilitasHalal.length > 0
      ? w.fasilitasHalal.map((f) => ({
          id: f.id,
          jenisFasilitas: f.jenisFasilitas,
          jarakMeter: f.jarakMeter,
          keterangan: f.keterangan || 'Tersedia',
        }))
      : [],
  jamBuka: w.jamBuka || '08:00 - 17:00 WIB',
  hargaTiket: w.hargaTiket || 'Gratis',
  deskripsi: w.deskripsi || '',
  statusVerifikasi: w.statusVerifikasi || 'VERIFIED',
  foto: w.fotoDestinasi || '',
  fotoDestinasi: w.fotoDestinasi || '',
  createdAt: w.createdAt,
});

/**
 * GET /api/public/wisata
 */
const getPublicWisata = async (req, res) => {
  const { q, kecamatan, kategoriWisata, page, limit } = req.query;
  try {
    const where = {};
    if (q) {
      where.OR = [
        { namaDestinasi: { contains: q } },
        { lokasi: { contains: q } },
        { kecamatan: { contains: q } },
        { kategoriWisata: { contains: q } },
      ];
    }
    if (kecamatan && kecamatan !== 'Semua') {
      where.kecamatan = kecamatan;
    }
    if (kategoriWisata && kategoriWisata !== 'Semua') {
      where.kategoriWisata = kategoriWisata;
    }

    const list = await prisma.wisataHalal.findMany({
      where,
      include: { fasilitasHalal: true },
      orderBy: { createdAt: 'desc' },
    });

    const formatted = list.map(formatWisata);
    if (page || limit) {
      const pageNum = Math.max(1, parseInt(page, 10) || 1);
      const limitNum = Math.max(1, parseInt(limit, 10) || 12);
      const totalItems = formatted.length;
      const totalPages = Math.max(1, Math.ceil(totalItems / limitNum));
      const start = (pageNum - 1) * limitNum;
      return res.status(200).json({
        success: true,
        pagination: { currentPage: pageNum, totalPages, totalItems, limit: limitNum },
        data: formatted.slice(start, start + limitNum),
      });
    }

    return res.status(200).json({ success: true, data: formatted });
  } catch (error) {
    console.error('Error getPublicWisata:', error);
    return res.status(500).json({ success: false, message: 'Gagal memuat destinasi wisata.' });
  }
};

/**
 * GET /api/public/wisata/:id
 */
const getPublicWisataById = async (req, res) => {
  const { id } = req.params;
  try {
    const item = await prisma.wisataHalal.findUnique({
      where: { id },
      include: { fasilitasHalal: true },
    });

    if (!item) {
      return res.status(404).json({ success: false, message: 'Destinasi wisata tidak ditemukan.' });
    }

    return res.status(200).json({ success: true, data: formatWisata(item) });
  } catch (error) {
    console.error('Error getPublicWisataById:', error);
    return res.status(500).json({ success: false, message: 'Gagal memuat detail wisata.' });
  }
};

/**
 * GET /api/public/kuliner
 */
const getPublicKuliner = async (req, res) => {
  const { q, kecamatan, kategori, statusSertifikasi, page, limit } = req.query;
  try {
    const where = {};
    if (q) {
      where.OR = [
        { namaRestoran: { contains: q } },
        { alamat: { contains: q } },
        { kecamatan: { contains: q } },
      ];
    }
    if (kecamatan && kecamatan !== 'Semua') {
      where.kecamatan = kecamatan;
    }
    if (kategori && kategori !== 'Semua') {
      where.kategoriKuliner = { namaKategori: kategori };
    }
    if (statusSertifikasi && statusSertifikasi !== 'Semua') {
      if (statusSertifikasi === 'Terverifikasi BPJPH') where.statusSertifikasi = 'Terverifikasi_BPJPH';
      else if (statusSertifikasi === 'Self Declare') where.statusSertifikasi = 'Self_Declare';
      else where.statusSertifikasi = statusSertifikasi;
    }

    const list = await prisma.restoran.findMany({
      where,
      include: { kategoriKuliner: true },
      orderBy: { createdAt: 'desc' },
    });

    const formatted = list.map(formatRestoran);
    if (page || limit) {
      const pageNum = Math.max(1, parseInt(page, 10) || 1);
      const limitNum = Math.max(1, parseInt(limit, 10) || 12);
      const totalItems = formatted.length;
      const totalPages = Math.max(1, Math.ceil(totalItems / limitNum));
      const start = (pageNum - 1) * limitNum;
      return res.status(200).json({
        success: true,
        pagination: { currentPage: pageNum, totalPages, totalItems, limit: limitNum },
        data: formatted.slice(start, start + limitNum),
      });
    }

    return res.status(200).json({ success: true, data: formatted });
  } catch (error) {
    console.error('Error getPublicKuliner:', error);
    return res.status(500).json({ success: false, message: 'Gagal memuat katalog kuliner.' });
  }
};

/**
 * GET /api/public/kuliner/:id
 */
const getPublicKulinerById = async (req, res) => {
  const { id } = req.params;
  try {
    const item = await prisma.restoran.findUnique({
      where: { id },
      include: { kategoriKuliner: true },
    });

    if (!item) {
      return res.status(404).json({ success: false, message: 'Tempat makan tidak ditemukan.' });
    }

    return res.status(200).json({ success: true, data: formatRestoran(item) });
  } catch (error) {
    console.error('Error getPublicKulinerById:', error);
    return res.status(500).json({ success: false, message: 'Gagal memuat detail tempat makan.' });
  }
};

/**
 * GET /api/public/resep
 */
const getPublicResep = async (req, res) => {
  const { q } = req.query;
  try {
    const where = {};
    if (q) {
      where.OR = [
        { judulResep: { contains: q } },
        { kategoriResep: { contains: q } },
        { deskripsi: { contains: q } },
      ];
    }

    const list = await prisma.resep.findMany({
      where,
      include: { bahanResep: true, langkahResep: true },
      orderBy: { createdAt: 'desc' },
    });

    return res.status(200).json({ success: true, data: list.map(formatResep) });
  } catch (error) {
    console.error('Error getPublicResep:', error);
    return res.status(500).json({ success: false, message: 'Gagal memuat resep masakan.' });
  }
};

/**
 * GET /api/public/resep/:id
 */
const getPublicResepById = async (req, res) => {
  const { id } = req.params;
  try {
    const item = await prisma.resep.findFirst({
      where: {
        OR: [{ id }, { slug: id }],
      },
      include: { bahanResep: true, langkahResep: true },
    });

    if (!item) {
      return res.status(404).json({ success: false, message: 'Resep tidak ditemukan.' });
    }

    return res.status(200).json({ success: true, data: formatResep(item) });
  } catch (error) {
    console.error('Error getPublicResepById:', error);
    return res.status(500).json({ success: false, message: 'Gagal memuat detail resep.' });
  }
};

/**
 * GET /api/public/edukasi
 */
const getPublicEdukasi = async (req, res) => {
  const { q, kategori, page, limit, excludeId } = req.query;
  try {
    const where = {};
    if (q) {
      where.OR = [
        { judul: { contains: q } },
        { ringkasan: { contains: q } },
        { isiKonten: { contains: q } },
      ];
    }
    if (kategori && kategori !== 'Semua') {
      where.kategoriEdukasi = { namaKategori: kategori };
    }
    if (excludeId) {
      where.id = { not: excludeId };
    }

    const hasPagination = page !== undefined || limit !== undefined;
    if (hasPagination) {
      const pageNum = Math.max(1, parseInt(page, 10) || 1);
      const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 9));
      const [totalItems, list] = await Promise.all([
        prisma.edukasi.count({ where }),
        prisma.edukasi.findMany({
          where,
          select: edukasiSummarySelect,
          orderBy: { createdAt: 'desc' },
          skip: (pageNum - 1) * limitNum,
          take: limitNum,
        }),
      ]);
      const totalPages = Math.max(1, Math.ceil(totalItems / limitNum));
      return res.status(200).json({
        success: true,
        pagination: { currentPage: pageNum, totalPages, totalItems, limit: limitNum },
        data: list.map(formatEdukasiSummary),
      });
    }

    const list = await prisma.edukasi.findMany({
      where,
      select: edukasiSummarySelect,
      orderBy: { createdAt: 'desc' },
    });

    return res.status(200).json({ success: true, data: list.map(formatEdukasiSummary) });
  } catch (error) {
    console.error('Error getPublicEdukasi:', error);
    return res.status(500).json({ success: false, message: 'Gagal memuat artikel edukasi.' });
  }
};

/**
 * GET /api/public/edukasi/:id
 */
const getPublicEdukasiById = async (req, res) => {
  const { id } = req.params;
  try {
    const item = await prisma.edukasi.findFirst({
      where: {
        OR: [{ id }, { slug: id }],
      },
      include: { kategoriEdukasi: true, admin: true },
    });

    if (!item) {
      return res.status(404).json({ success: false, message: 'Artikel tidak ditemukan.' });
    }

    return res.status(200).json({ success: true, data: formatEdukasi(item) });
  } catch (error) {
    console.error('Error getPublicEdukasiById:', error);
    return res.status(500).json({ success: false, message: 'Gagal memuat artikel.' });
  }
};

/**
 * GET /api/search
 * Pencarian lintas konten (wisata, kuliner, resep, edukasi)
 */
const searchAll = async (req, res) => {
  const { q = '', category = 'all' } = req.query;
  const keyword = q.trim();

  if (!keyword && category === 'all') {
    return res.status(200).json({
      success: true,
      data: { wisata: [], kuliner: [], resep: [], edukasi: [] },
    });
  }

  try {
    let wisata = [];
    let kuliner = [];
    let resep = [];
    let edukasi = [];

    const tasks = [];

    if (category === 'all' || category === 'wisata') {
      tasks.push(
        prisma.wisataHalal
          .findMany({
            where: keyword
              ? {
                  OR: [
                    { namaDestinasi: { contains: keyword } },
                    { lokasi: { contains: keyword } },
                    { kecamatan: { contains: keyword } },
                    { kategoriWisata: { contains: keyword } },
                  ],
                }
              : {},
            include: { fasilitasHalal: true },
            take: 10,
          })
          .then((r) => {
            wisata = r.map(formatWisata);
          })
      );
    }

    if (category === 'all' || category === 'kuliner') {
      tasks.push(
        prisma.restoran
          .findMany({
            where: keyword
              ? {
                  OR: [
                    { namaRestoran: { contains: keyword } },
                    { alamat: { contains: keyword } },
                    { kecamatan: { contains: keyword } },
                  ],
                }
              : {},
            include: { kategoriKuliner: true },
            take: 10,
          })
          .then((r) => {
            kuliner = r.map(formatRestoran);
          })
      );
    }

    if (category === 'all' || category === 'resep') {
      tasks.push(
        prisma.resep
          .findMany({
            where: keyword
              ? {
                  OR: [
                    { judulResep: { contains: keyword } },
                    { kategoriResep: { contains: keyword } },
                    { deskripsi: { contains: keyword } },
                  ],
                }
              : {},
            include: { bahanResep: true, langkahResep: true },
            take: 10,
          })
          .then((r) => {
            resep = r.map(formatResep);
          })
      );
    }

    if (category === 'all' || category === 'edukasi') {
      tasks.push(
        prisma.edukasi
          .findMany({
            where: keyword
              ? {
                  OR: [
                    { judul: { contains: keyword } },
                    { ringkasan: { contains: keyword } },
                    { isiKonten: { contains: keyword } },
                  ],
                }
              : {},
            select: edukasiSummarySelect,
            take: 10,
          })
          .then((r) => {
            edukasi = r.map(formatEdukasiSummary);
          })
      );
    }

    await Promise.all(tasks);

    return res.status(200).json({
      success: true,
      data: { wisata, kuliner, resep, edukasi },
    });
  } catch (error) {
    console.error('Error searchAll:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal melakukan pencarian.',
      data: { wisata: [], kuliner: [], resep: [], edukasi: [] },
    });
  }
};

module.exports = {
  getPublicWisata,
  getPublicWisataById,
  getPublicKuliner,
  getPublicKulinerById,
  getPublicResep,
  getPublicResepById,
  getPublicEdukasi,
  getPublicEdukasiById,
  searchAll,
};
