const prisma = require('../config/db');
const { checkTargetExists } = require('../utils/engagementHelper');

const VALID_TIPE_FAVORIT = ['Edukasi', 'Resep', 'Restoran', 'Wisata'];

/**
 * GET /api/favorit/me (verifyToken, checkRole(['User', 'Admin']))
 */
const getMyFavorit = async (req, res) => {
  try {
    const { tipeEntitas } = req.query;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, Math.min(50, parseInt(req.query.limit, 10) || 20));

    const where = { userId: req.user.id };
    if (tipeEntitas && tipeEntitas !== 'Semua') {
      if (!VALID_TIPE_FAVORIT.includes(tipeEntitas)) {
        return res.status(400).json({ success: false, message: 'tipeEntitas tidak valid.' });
      }
      where.tipeEntitas = tipeEntitas;
    }

    const favs = await prisma.favorit.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    // Enrich dengan detail ringkas target
    const enriched = await Promise.all(
      favs.map(async (fav) => {
        let detail = null;
        if (fav.tipeEntitas === 'Edukasi') {
          const e = await prisma.edukasi.findUnique({
            where: { id: fav.entitasId },
            include: { kategoriEdukasi: true },
          });
          if (e) {
            detail = {
              judul: e.judul,
              subjudul: e.kategoriEdukasi?.namaKategori || 'Sains Pangan',
              foto: e.foto,
              linkTo: `/artikel/${e.id}`,
            };
          }
        } else if (fav.tipeEntitas === 'Resep') {
          const r = await prisma.resep.findUnique({ where: { id: fav.entitasId } });
          if (r) {
            detail = {
              judul: r.judulResep,
              subjudul: r.kategoriResep || 'Resep Halal',
              foto: r.fotoResep,
              linkTo: `/resep/${r.id}`,
            };
          }
        } else if (fav.tipeEntitas === 'Restoran') {
          const rest = await prisma.restoran.findUnique({
            where: { id: fav.entitasId },
            include: { kategoriKuliner: true },
          });
          if (rest) {
            detail = {
              judul: rest.namaRestoran,
              subjudul: `${rest.kategoriKuliner?.namaKategori || 'Kuliner'} • ${rest.kecamatan}`,
              foto: rest.fotoUtama,
              linkTo: `/direktori/kuliner/${rest.id}`,
            };
          }
        } else if (fav.tipeEntitas === 'Wisata') {
          const w = await prisma.wisataHalal.findUnique({ where: { id: fav.entitasId } });
          if (w) {
            detail = {
              judul: w.namaDestinasi,
              subjudul: `${w.kategoriWisata} • ${w.kecamatan}`,
              foto: w.fotoDestinasi,
              linkTo: `/direktori/wisata/${w.id}`,
            };
          }
        }

        return {
          id: fav.id,
          tipeEntitas: fav.tipeEntitas,
          entitasId: fav.entitasId,
          createdAt: fav.createdAt,
          detail,
        };
      })
    );

    const validItems = enriched.filter((item) => item.detail !== null);
    const totalItems = validItems.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / limit));
    const start = (page - 1) * limit;

    return res.status(200).json({
      success: true,
      pagination: { currentPage: page, totalPages, totalItems, limit },
      data: validItems.slice(start, start + limit),
    });
  } catch (error) {
    console.error('Error getMyFavorit:', error);
    return res.status(500).json({ success: false, message: 'Gagal memuat daftar favorit.' });
  }
};

/**
 * GET /api/favorit/check?tipeEntitas=...&entitasId=...
 */
const checkFavorit = async (req, res) => {
  try {
    const { tipeEntitas, entitasId } = req.query;
    if (!VALID_TIPE_FAVORIT.includes(tipeEntitas) || !entitasId) {
      return res.status(400).json({ success: false, message: 'Parameter tipeEntitas dan entitasId wajib diisi.' });
    }

    const found = await prisma.favorit.findUnique({
      where: {
        userId_tipeEntitas_entitasId: {
          userId: req.user.id,
          tipeEntitas,
          entitasId,
        },
      },
    });

    return res.status(200).json({
      success: true,
      data: { isFavorited: Boolean(found) },
    });
  } catch (error) {
    console.error('Error checkFavorit:', error);
    return res.status(500).json({ success: false, message: 'Gagal memeriksa status favorit.' });
  }
};

/**
 * POST /api/favorit/toggle
 */
const toggleFavorit = async (req, res) => {
  try {
    const { tipeEntitas, entitasId } = req.body;
    if (!VALID_TIPE_FAVORIT.includes(tipeEntitas) || !entitasId) {
      return res.status(400).json({
        success: false,
        message: 'tipeEntitas (Edukasi/Resep/Restoran/Wisata) dan entitasId wajib diisi.',
      });
    }

    const exists = await checkTargetExists(tipeEntitas, entitasId);
    if (!exists) {
      return res.status(404).json({ success: false, message: 'Data target tidak ditemukan.' });
    }

    const existingFav = await prisma.favorit.findUnique({
      where: {
        userId_tipeEntitas_entitasId: {
          userId: req.user.id,
          tipeEntitas,
          entitasId,
        },
      },
    });

    if (existingFav) {
      await prisma.favorit.delete({ where: { id: existingFav.id } });
      return res.status(200).json({
        success: true,
        message: 'Konten dihapus dari daftar favorit.',
        data: {
          action: 'removed',
          isFavorited: false,
          tipeEntitas,
          entitasId,
        },
      });
    }

    await prisma.favorit.create({
      data: {
        userId: req.user.id,
        tipeEntitas,
        entitasId,
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Konten berhasil disimpan ke daftar favorit.',
      data: {
        action: 'added',
        isFavorited: true,
        tipeEntitas,
        entitasId,
      },
    });
  } catch (error) {
    console.error('Error toggleFavorit:', error);
    return res.status(500).json({ success: false, message: 'Gagal mengubah status favorit.' });
  }
};

module.exports = {
  getMyFavorit,
  checkFavorit,
  toggleFavorit,
};
