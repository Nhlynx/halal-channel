const prisma = require('../config/db');
const { sanitizeText, checkTargetExists } = require('../utils/engagementHelper');

const VALID_TIPE_KOMENTAR = ['Edukasi', 'Resep'];

/**
 * GET /api/komentar?tipeEntitas=Edukasi|Resep&entitasId=...
 */
const getKomentar = async (req, res) => {
  try {
    const { tipeEntitas, entitasId } = req.query;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, Math.min(50, parseInt(req.query.limit, 10) || 20));

    if (!VALID_TIPE_KOMENTAR.includes(tipeEntitas) || !entitasId) {
      return res.status(400).json({
        success: false,
        message: 'Parameter tipeEntitas (Edukasi/Resep) dan entitasId wajib diisi.',
      });
    }

    const allComments = await prisma.komentar.findMany({
      where: { tipeEntitas, entitasId },
      include: {
        user: {
          select: {
            id: true,
            namaLengkap: true,
            fotoProfil: true,
            role: { select: { namaRole: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const totalItems = allComments.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / limit));
    const start = (page - 1) * limit;

    return res.status(200).json({
      success: true,
      pagination: { currentPage: page, totalPages, totalItems, limit },
      data: allComments.slice(start, start + limit),
    });
  } catch (error) {
    console.error('Error getKomentar:', error);
    return res.status(500).json({ success: false, message: 'Gagal memuat daftar komentar.' });
  }
};

/**
 * POST /api/komentar (verifyToken, checkRole(['User', 'Admin']))
 */
const createKomentar = async (req, res) => {
  try {
    const { tipeEntitas, entitasId } = req.body;
    const isiKomentar = sanitizeText(req.body.isiKomentar);

    if (!VALID_TIPE_KOMENTAR.includes(tipeEntitas)) {
      return res.status(400).json({
        success: false,
        message: 'tipeEntitas tidak valid. Gunakan Edukasi atau Resep.',
      });
    }

    if (!entitasId) {
      return res.status(400).json({ success: false, message: 'entitasId wajib diisi.' });
    }

    if (!isiKomentar || isiKomentar.length < 5 || isiKomentar.length > 500) {
      return res.status(400).json({
        success: false,
        message: 'Komentar wajib diisi antara 5 hingga 500 karakter.',
      });
    }

    const exists = await checkTargetExists(tipeEntitas, entitasId);
    if (!exists) {
      return res.status(404).json({ success: false, message: 'Data target tidak ditemukan.' });
    }

    const created = await prisma.komentar.create({
      data: {
        userId: req.user.id,
        tipeEntitas,
        entitasId,
        isiKomentar,
      },
      include: {
        user: {
          select: {
            id: true,
            namaLengkap: true,
            fotoProfil: true,
            role: { select: { namaRole: true } },
          },
        },
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Komentar berhasil ditambahkan.',
      data: created,
    });
  } catch (error) {
    console.error('Error createKomentar:', error);
    return res.status(500).json({ success: false, message: 'Gagal mengirim komentar.' });
  }
};

/**
 * DELETE /api/komentar/:id (verifyToken, checkOwnershipOrAdmin('komentar'))
 */
const deleteKomentar = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = req.targetRecord || (await prisma.komentar.findUnique({ where: { id } }));
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Data target tidak ditemukan.' });
    }

    const isAdminAction = (req.user?.namaRole || req.user?.roleName) === 'Admin' && existing.userId !== req.user.id;

    await prisma.$transaction(async (tx) => {
      await tx.komentar.delete({ where: { id } });
      if (isAdminAction) {
        const snippet = existing.isiKomentar.slice(0, 60);
        await tx.logAktivitasAdmin.create({
          data: {
            adminId: req.user.id,
            aksi: 'Delete',
            modulTarget: 'Komentar',
            keterangan: `Moderasi hapus komentar (${id}) pada ${existing.tipeEntitas}: "${snippet}"`,
          },
        });
      }
    });

    return res.status(200).json({
      success: true,
      message: 'Komentar berhasil dihapus.',
    });
  } catch (error) {
    console.error('Error deleteKomentar:', error);
    return res.status(500).json({ success: false, message: 'Gagal menghapus komentar.' });
  }
};

module.exports = {
  getKomentar,
  createKomentar,
  deleteKomentar,
};
