const prisma = require('../config/db');
const { sanitizeText, checkTargetExists } = require('../utils/engagementHelper');

/**
 * GET /api/ulasan/restoran/:restoranId
 */
const getUlasanByRestoran = async (req, res) => {
  try {
    const { restoranId } = req.params;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, Math.min(50, parseInt(req.query.limit, 10) || 10));

    const allReviews = await prisma.ulasanRestoran.findMany({
      where: { restoranId },
      include: {
        user: {
          select: { id: true, namaLengkap: true, fotoProfil: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const totalUlasan = allReviews.length;
    const distribusi = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let sumRating = 0;

    for (const r of allReviews) {
      sumRating += r.rating;
      if (distribusi[r.rating] !== undefined) {
        distribusi[r.rating] += 1;
      }
    }

    const rataRataRating = totalUlasan > 0 ? Number((sumRating / totalUlasan).toFixed(1)) : 0;
    const totalPages = Math.max(1, Math.ceil(totalUlasan / limit));
    const start = (page - 1) * limit;
    const pagedData = allReviews.slice(start, start + limit);

    return res.status(200).json({
      success: true,
      message: 'Data ulasan restoran berhasil diambil',
      summary: {
        rataRataRating,
        totalUlasan,
        distribusi,
      },
      pagination: {
        currentPage: page,
        totalPages,
        totalItems: totalUlasan,
        limit,
      },
      data: pagedData,
    });
  } catch (error) {
    console.error('Error getUlasanByRestoran:', error);
    return res.status(500).json({ success: false, message: 'Gagal memuat ulasan restoran.' });
  }
};

/**
 * POST /api/ulasan (verifyToken, checkRole(['User']))
 */
const createUlasan = async (req, res) => {
  try {
    const { restoranId } = req.body;
    const rating = Number(req.body.rating);
    const komentar = sanitizeText(req.body.komentar);

    if (!restoranId) {
      return res.status(400).json({ success: false, message: 'restoranId wajib diisi.' });
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating harus berupa angka bulat antara 1 sampai 5.',
      });
    }

    if (!komentar || komentar.length < 5 || komentar.length > 1000) {
      return res.status(400).json({
        success: false,
        message: 'Ulasan wajib diisi antara 5 hingga 1.000 karakter.',
      });
    }

    const targetExists = await checkTargetExists('Restoran', restoranId);
    if (!targetExists) {
      return res.status(404).json({ success: false, message: 'Data target tidak ditemukan.' });
    }

    const existing = await prisma.ulasanRestoran.findUnique({
      where: {
        userId_restoranId: {
          userId: req.user.id,
          restoranId,
        },
      },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'Anda sudah memberikan ulasan untuk restoran ini.',
      });
    }

    let fotoUlasan = null;
    if (req.file) {
      fotoUlasan = `/uploads/ulasan/${req.file.filename}`;
    } else if (typeof req.body.fotoUlasan === 'string' && req.body.fotoUlasan.trim()) {
      fotoUlasan = req.body.fotoUlasan.trim();
    }

    const created = await prisma.ulasanRestoran.create({
      data: {
        restoranId,
        userId: req.user.id,
        rating,
        komentar,
        fotoUlasan,
      },
      include: {
        user: {
          select: { id: true, namaLengkap: true, fotoProfil: true },
        },
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Ulasan berhasil dikirim.',
      data: created,
    });
  } catch (error) {
    console.error('Error createUlasan:', error);
    return res.status(500).json({ success: false, message: 'Gagal menyimpan ulasan.' });
  }
};

/**
 * PUT /api/ulasan/:id (verifyToken, checkRole(['User']), checkOwnershipOrAdmin)
 */
const updateUlasan = async (req, res) => {
  try {
    const { id } = req.params;
    const rating = Number(req.body.rating);
    const komentar = sanitizeText(req.body.komentar);

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating harus berupa angka bulat antara 1 sampai 5.',
      });
    }

    if (!komentar || komentar.length < 5 || komentar.length > 1000) {
      return res.status(400).json({
        success: false,
        message: 'Ulasan wajib diisi antara 5 hingga 1.000 karakter.',
      });
    }

    const updateData = { rating, komentar };
    if (req.file) {
      updateData.fotoUlasan = `/uploads/ulasan/${req.file.filename}`;
    } else if (req.body.fotoUlasan !== undefined) {
      updateData.fotoUlasan = req.body.fotoUlasan || null;
    }

    const updated = await prisma.ulasanRestoran.update({
      where: { id },
      data: updateData,
      include: {
        user: {
          select: { id: true, namaLengkap: true, fotoProfil: true },
        },
      },
    });

    return res.status(200).json({
      success: true,
      message: 'Ulasan berhasil diperbarui.',
      data: updated,
    });
  } catch (error) {
    console.error('Error updateUlasan:', error);
    return res.status(500).json({ success: false, message: 'Gagal memperbarui ulasan.' });
  }
};

/**
 * DELETE /api/ulasan/:id (verifyToken, checkOwnershipOrAdmin)
 */
const deleteUlasan = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = req.targetRecord || (await prisma.ulasanRestoran.findUnique({ where: { id } }));
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Data target tidak ditemukan.' });
    }

    const isAdminAction = (req.user?.namaRole || req.user?.roleName) === 'Admin' && existing.userId !== req.user.id;

    await prisma.$transaction(async (tx) => {
      await tx.ulasanRestoran.delete({ where: { id } });
      if (isAdminAction) {
        const snippet = existing.komentar.slice(0, 60);
        await tx.logAktivitasAdmin.create({
          data: {
            adminId: req.user.id,
            aksi: 'Delete',
            modulTarget: 'UlasanRestoran',
            keterangan: `Moderasi hapus ulasan (${id}): "${snippet}"`,
          },
        });
      }
    });

    return res.status(200).json({
      success: true,
      message: 'Ulasan berhasil dihapus.',
    });
  } catch (error) {
    console.error('Error deleteUlasan:', error);
    return res.status(500).json({ success: false, message: 'Gagal menghapus ulasan.' });
  }
};

/**
 * GET /api/admin/moderasi (verifyToken, checkRole(['Admin']))
 */
const getModerasiList = async (req, res) => {
  try {
    const tipe = (req.query.tipe || 'all').toLowerCase();
    const q = (req.query.q || '').trim().toLowerCase();
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, Math.min(50, parseInt(req.query.limit, 10) || 15));

    let items = [];

    if (tipe === 'all' || tipe === 'ulasan') {
      const ulasan = await prisma.ulasanRestoran.findMany({
        include: {
          user: { select: { id: true, namaLengkap: true, email: true } },
          restoran: { select: { id: true, namaRestoran: true } },
        },
        orderBy: { createdAt: 'desc' },
      });
      items = items.concat(
        ulasan.map((u) => ({
          id: u.id,
          jenis: 'ulasan',
          konten: u.komentar,
          rating: u.rating,
          fotoUlasan: u.fotoUlasan,
          targetLabel: u.restoran?.namaRestoran || 'Restoran',
          targetId: u.restoranId,
          user: u.user,
          createdAt: u.createdAt,
        }))
      );
    }

    if (tipe === 'all' || tipe === 'komentar') {
      const komentar = await prisma.komentar.findMany({
        include: {
          user: { select: { id: true, namaLengkap: true, email: true, role: { select: { namaRole: true } } } },
        },
        orderBy: { createdAt: 'desc' },
      });
      items = items.concat(
        komentar.map((k) => ({
          id: k.id,
          jenis: 'komentar',
          konten: k.isiKomentar,
          tipeEntitas: k.tipeEntitas,
          targetLabel: `${k.tipeEntitas} (${k.entitasId.slice(0, 8)}...)`,
          targetId: k.entitasId,
          user: {
            id: k.user?.id,
            namaLengkap: k.user?.namaLengkap,
            email: k.user?.email,
            role: k.user?.role?.namaRole || 'User',
          },
          createdAt: k.createdAt,
        }))
      );
    }

    items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    if (q) {
      items = items.filter(
        (item) =>
          item.konten?.toLowerCase().includes(q) ||
          item.user?.namaLengkap?.toLowerCase().includes(q) ||
          item.targetLabel?.toLowerCase().includes(q)
      );
    }

    const totalItems = items.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / limit));
    const start = (page - 1) * limit;

    return res.status(200).json({
      success: true,
      pagination: { currentPage: page, totalPages, totalItems, limit },
      data: items.slice(start, start + limit),
    });
  } catch (error) {
    console.error('Error getModerasiList:', error);
    return res.status(500).json({ success: false, message: 'Gagal memuat daftar moderasi.' });
  }
};

module.exports = {
  getUlasanByRestoran,
  createUlasan,
  updateUlasan,
  deleteUlasan,
  getModerasiList,
};
