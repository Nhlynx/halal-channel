const prisma = require('../config/db');
const bcrypt = require('bcryptjs');

// Helper untuk format data konsisten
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
  jamBuka: w.jamBuka || '08:00 - 17:00 WIB',
  hargaTiket: w.hargaTiket || 'Gratis',
  deskripsi: w.deskripsi || '',
  statusVerifikasi: w.statusVerifikasi || 'VERIFIED',
  foto: w.fotoDestinasi || '',
  fotoDestinasi: w.fotoDestinasi || '',
  createdAt: w.createdAt,
});

const formatMedia = (m) => ({
  id: m.id,
  judul: m.judul,
  tipeMedia: m.tipeMedia || 'AUDIO_PODCAST',
  embedUrl: m.embedUrl || '',
  host: m.host || 'Host Halal Channel',
  narasumber: m.narasumber || '',
  deskripsi: m.deskripsi || '',
  statusPublikasi: m.statusPublikasi || 'PUBLISHED',
  foto: m.foto || 'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?w=800&q=80',
  createdAt: m.createdAt,
});

const formatLog = (l) => ({
  id: l.id,
  waktu: l.createdAt,
  adminName: l.admin?.namaLengkap || 'Admin Halal Channel',
  adminEmail: l.admin?.email || 'admin@rpnn.depok.go.id',
  aksi: String(l.aksi).toUpperCase(),
  modulTarget: l.modulTarget,
  deskripsi: l.keterangan,
  createdAt: l.createdAt,
});

// Helper untuk dapatkan admin default
const getDefaultAdminId = async (req) => {
  if (req.user?.id) return req.user.id;
  const admin = await prisma.user.findFirst({
    where: { role: { namaRole: 'Admin' } },
  });
  return admin ? admin.id : null;
};

// Helper slug generator
const generateSlug = (text) => {
  return (
    text
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '') + `-${Date.now().toString().slice(-4)}`
  );
};

// ========================================================
// 1. GET /api/admin/dashboard/stats
// ========================================================
const getDashboardStats = async (req, res) => {
  try {
    const [totalArtikel, totalResep, totalKuliner, totalWisata, totalMedia, restos] = await Promise.all([
      prisma.edukasi.count(),
      prisma.resep.count(),
      prisma.restoran.count(),
      prisma.wisataHalal.count(),
      prisma.media.count(),
      prisma.restoran.findMany({ select: { statusVerifikasi: true } }),
    ]);

    const verifiedCount = restos.filter((r) => r.statusVerifikasi === 'VERIFIED').length;
    const reviewCount = restos.filter((r) => r.statusVerifikasi === 'IN_REVIEW').length;
    const draftCount = restos.filter((r) => r.statusVerifikasi === 'DRAFT').length;

    return res.status(200).json({
      success: true,
      message: 'Berhasil mengambil statistik dashboard',
      data: {
        totalArtikel,
        totalResep,
        totalKuliner,
        totalWisata,
        totalMedia,
        statusVerifikasi: {
          draft: draftCount,
          inReview: reviewCount,
          verified: verifiedCount,
        },
      },
    });
  } catch (error) {
    console.error('Error stats:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal mengambil data statistik dashboard.',
    });
  }
};

// ========================================================
// 2. GET /api/admin/logs
// ========================================================
const getLogs = async (req, res) => {
  try {
    const dbLogs = await prisma.logAktivitasAdmin.findMany({
      take: 50,
      orderBy: { createdAt: 'desc' },
      include: { admin: { select: { namaLengkap: true, email: true } } },
    });

    const formatted = dbLogs.map(formatLog);
    return res.status(200).json({
      success: true,
      message: 'Berhasil mengambil data log aktivitas',
      data: formatted,
    });
  } catch (error) {
    console.error('Error logs:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal mengambil riwayat audit log.',
    });
  }
};

// ========================================================
// 3. ADMIN USERS (GET /api/admin/users & POST /api/admin/users)
// ========================================================
const getAdminUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      include: { role: true },
      orderBy: { createdAt: 'desc' },
    });

    const formatted = users.map((u) => ({
      id: u.id,
      namaLengkap: u.namaLengkap,
      email: u.email,
      role: u.role?.namaRole || 'Admin',
      createdAt: u.createdAt,
    }));

    return res.status(200).json({
      success: true,
      data: formatted,
    });
  } catch (error) {
    console.error('Error getAdminUsers:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal mengambil daftar admin.',
    });
  }
};

const createAdminUser = async (req, res) => {
  try {
    const { namaLengkap, email, password, role = 'Admin' } = req.body;

    if (!namaLengkap || namaLengkap.trim().length < 3) {
      return res.status(400).json({
        success: false,
        message: 'Nama lengkap wajib diisi minimal 3 karakter.',
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Format email tidak valid.',
      });
    }

    if (!password || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password minimal 6 karakter.',
      });
    }

    const normalizedRole = String(role || 'Admin').trim().toLowerCase();
    if (normalizedRole !== 'admin' && normalizedRole !== 'user') {
      return res.status(400).json({
        success: false,
        message: 'Peran (Role) tidak valid. Pilih Admin atau User.',
      });
    }
    const targetRoleName = normalizedRole === 'admin' ? 'Admin' : 'User';

    const existingUser = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Email sudah terdaftar. Gunakan alamat email lain.',
      });
    }

    let targetRole = await prisma.role.findFirst({ where: { namaRole: targetRoleName } });
    if (!targetRole) {
      targetRole = await prisma.role.create({
        data: {
          namaRole: targetRoleName,
          deskripsi:
            targetRoleName === 'Admin'
              ? 'Pengelola penuh sistem Halal Channel'
              : 'Pengguna terdaftar portal publik Halal Channel',
        },
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const dbUser = await prisma.user.create({
      data: {
        namaLengkap: namaLengkap.trim(),
        email: email.trim().toLowerCase(),
        password: hashedPassword,
        roleId: targetRole.id,
      },
      include: { role: true },
    });

    const activeAdminId = await getDefaultAdminId(req);
    if (activeAdminId) {
      await prisma.logAktivitasAdmin.create({
        data: {
          adminId: activeAdminId,
          aksi: 'Create',
          modulTarget: 'USER',
          keterangan: `Mendaftarkan akun ${targetRoleName} baru: ${email.trim().toLowerCase()}`,
        },
      }).catch(() => {});
    }

    return res.status(201).json({
      success: true,
      message: `Akun ${targetRoleName} baru berhasil dibuat.`,
      data: {
        id: dbUser.id,
        namaLengkap: dbUser.namaLengkap,
        email: dbUser.email,
        role: dbUser.role?.namaRole || targetRoleName,
        createdAt: dbUser.createdAt,
      },
    });
  } catch (error) {
    console.error('Error createAdminUser:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat membuat akun pengguna.',
    });
  }
};

const deleteAdminUser = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await prisma.user.findUnique({
      where: { id },
      include: { role: true },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Pengguna tidak ditemukan.',
      });
    }

    if (req.user?.id === id) {
      return res.status(400).json({
        success: false,
        message: 'Tidak dapat menghapus akun Anda sendiri yang sedang aktif.',
      });
    }

    const activeAdminId = await getDefaultAdminId(req);
    const fallbackAdminId = activeAdminId && activeAdminId !== id ? activeAdminId : null;

    await prisma.$transaction(async (tx) => {
      if (fallbackAdminId) {
        await tx.edukasi.updateMany({ where: { adminId: id }, data: { adminId: fallbackAdminId } });
        await tx.resep.updateMany({ where: { adminId: id }, data: { adminId: fallbackAdminId } });
        await tx.restoran.updateMany({ where: { adminId: id }, data: { adminId: fallbackAdminId } });
        await tx.wisataHalal.updateMany({ where: { adminId: id }, data: { adminId: fallbackAdminId } });
        await tx.pengaturanKonten.updateMany({ where: { adminId: id }, data: { adminId: fallbackAdminId } });
        await tx.media.updateMany({ where: { adminId: id }, data: { adminId: fallbackAdminId } });
      }
      await tx.logAktivitasAdmin.deleteMany({ where: { adminId: id } });
      await tx.user.delete({ where: { id } });
    });

    if (fallbackAdminId) {
      await prisma.logAktivitasAdmin.create({
        data: {
          adminId: fallbackAdminId,
          aksi: 'Delete',
          modulTarget: 'USER',
          keterangan: `Menghapus akun ${existing.role?.namaRole || 'Pengguna'} '${existing.email}'`,
        },
      }).catch(() => {});
    }

    return res.status(200).json({
      success: true,
      message: 'Pengguna berhasil dihapus dari database.',
    });
  } catch (error) {
    console.error('Error deleteAdminUser:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal menghapus pengguna dari database.',
    });
  }
};

// ========================================================
// 4. CRUD KULINER (Restoran Korea & Kuliner Halal)
// ========================================================
const getKuliner = async (req, res) => {
  try {
    const { search, kategori, status } = req.query;
    const where = {};

    if (kategori && kategori !== 'ALL') {
      where.kategoriKuliner = { namaKategori: kategori };
    }
    if (status && status !== 'ALL') {
      where.statusVerifikasi = status;
    }
    if (search) {
      where.OR = [
        { namaRestoran: { contains: search } },
        { alamat: { contains: search } },
        { kecamatan: { contains: search } },
      ];
    }

    const list = await prisma.restoran.findMany({
      where,
      include: { kategoriKuliner: true },
      orderBy: { createdAt: 'desc' },
    });

    return res.status(200).json({ success: true, data: list.map(formatRestoran) });
  } catch (error) {
    console.error('Error getKuliner:', error);
    return res.status(500).json({ success: false, message: 'Gagal mengambil data kuliner.' });
  }
};

const createKuliner = async (req, res) => {
  try {
    const {
      namaRestoran,
      kategoriKuliner = 'Restoran Korea Halal',
      statusSertifikasi = 'Terverifikasi BPJPH',
      nomorSertifikatHalal,
      fotoSertifikat,
      lembagaPenerbit = 'BPJPH RI',
      tanggalTerbitSertifikat,
      alamat,
      kecamatan,
      latitude,
      longitude,
      kisaranHarga = '$$',
      jamOperasional = '10:00 - 22:00 WIB',
      statusVerifikasi = 'VERIFIED',
      foto,
    } = req.body;

    if (!namaRestoran || !namaRestoran.trim()) {
      return res.status(400).json({ success: false, message: 'Nama tempat makan wajib diisi.' });
    }

    const adminId = await getDefaultAdminId(req);

    // Pastikan kategori kuliner ada
    let cat = await prisma.kategoriKuliner.findFirst({ where: { namaKategori: kategoriKuliner } });
    if (!cat) {
      cat = await prisma.kategoriKuliner.create({
        data: {
          namaKategori: kategoriKuliner,
          icon: kategoriKuliner.includes('Korea') ? 'Utensils' : 'Store',
        },
      });
    }

    let statusCert = 'Terverifikasi_BPJPH';
    if (statusSertifikasi === 'Self Declare') statusCert = 'Self_Declare';
    if (statusSertifikasi === 'Proses') statusCert = 'Proses';

    const lat = latitude ? parseFloat(latitude) : null;
    const lng = longitude ? parseFloat(longitude) : null;
    const certPhoto = req.file ? `/uploads/sertifikat/${req.file.filename}` : (fotoSertifikat || null);
    const certDate = tanggalTerbitSertifikat ? new Date(tanggalTerbitSertifikat) : null;

    const created = await prisma.restoran.create({
      data: {
        adminId,
        kategoriKulinerId: cat.id,
        namaRestoran: namaRestoran.trim(),
        alamat: alamat || '',
        kecamatan: kecamatan || 'Beji',
        latitude: lat,
        longitude: lng,
        nomorSertifikatHalal: nomorSertifikatHalal || '',
        fotoSertifikat: certPhoto,
        lembagaPenerbit: lembagaPenerbit || 'BPJPH RI',
        tanggalTerbitSertifikat: certDate && !isNaN(certDate.getTime()) ? certDate : null,
        statusSertifikasi: statusCert,
        statusVerifikasi: statusVerifikasi || 'VERIFIED',
        jamOperasional: jamOperasional || '10:00 - 22:00 WIB',
        kisaranHarga: kisaranHarga || '$$',
        fotoUtama: foto || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80',
      },
      include: { kategoriKuliner: true },
    });

    await prisma.logAktivitasAdmin.create({
      data: {
        adminId,
        aksi: 'Create',
        modulTarget: 'Restoran',
        keterangan: certPhoto
          ? `Menambahkan restoran '${namaRestoran.trim()}' beserta bukti sertifikat halal (${nomorSertifikatHalal || '-'})`
          : `Menambahkan restoran baru '${namaRestoran.trim()}'`,
      },
    }).catch(() => {});

    return res.status(201).json({
      success: true,
      message: 'Data tempat makan berhasil ditambahkan.',
      data: formatRestoran(created),
    });
  } catch (error) {
    console.error('Error createKuliner:', error);
    return res.status(500).json({ success: false, message: 'Gagal menambahkan data kuliner ke database.' });
  }
};

const updateKuliner = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      namaRestoran,
      kategoriKuliner,
      statusSertifikasi,
      nomorSertifikatHalal,
      fotoSertifikat,
      lembagaPenerbit,
      tanggalTerbitSertifikat,
      alamat,
      kecamatan,
      latitude,
      longitude,
      kisaranHarga,
      jamOperasional,
      statusVerifikasi,
      foto,
    } = req.body;

    const existing = await prisma.restoran.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Data tempat makan tidak ditemukan.' });
    }

    const updateData = {};
    if (namaRestoran) updateData.namaRestoran = namaRestoran.trim();
    if (alamat !== undefined) updateData.alamat = alamat;
    if (kecamatan !== undefined) updateData.kecamatan = kecamatan;
    if (latitude !== undefined) updateData.latitude = latitude ? parseFloat(latitude) : null;
    if (longitude !== undefined) updateData.longitude = longitude ? parseFloat(longitude) : null;
    if (nomorSertifikatHalal !== undefined) updateData.nomorSertifikatHalal = nomorSertifikatHalal;
    if (req.file) {
      updateData.fotoSertifikat = `/uploads/sertifikat/${req.file.filename}`;
    } else if (fotoSertifikat !== undefined) {
      updateData.fotoSertifikat = fotoSertifikat || null;
    }
    if (lembagaPenerbit !== undefined) updateData.lembagaPenerbit = lembagaPenerbit || 'BPJPH RI';
    if (tanggalTerbitSertifikat !== undefined) {
      const parsedDate = tanggalTerbitSertifikat ? new Date(tanggalTerbitSertifikat) : null;
      updateData.tanggalTerbitSertifikat = parsedDate && !isNaN(parsedDate.getTime()) ? parsedDate : null;
    }
    if (kisaranHarga !== undefined) updateData.kisaranHarga = kisaranHarga;
    if (jamOperasional !== undefined) updateData.jamOperasional = jamOperasional;
    if (statusVerifikasi !== undefined) updateData.statusVerifikasi = statusVerifikasi;
    if (foto) updateData.fotoUtama = foto;

    if (statusSertifikasi) {
      let statusCert = 'Terverifikasi_BPJPH';
      if (statusSertifikasi === 'Self Declare') statusCert = 'Self_Declare';
      if (statusSertifikasi === 'Proses') statusCert = 'Proses';
      updateData.statusSertifikasi = statusCert;
    }

    if (kategoriKuliner) {
      let cat = await prisma.kategoriKuliner.findFirst({ where: { namaKategori: kategoriKuliner } });
      if (!cat) {
        cat = await prisma.kategoriKuliner.create({ data: { namaKategori: kategoriKuliner } });
      }
      updateData.kategoriKulinerId = cat.id;
    }

    const updated = await prisma.restoran.update({
      where: { id },
      data: updateData,
      include: { kategoriKuliner: true },
    });

    const adminId = await getDefaultAdminId(req);
    if (adminId) {
      const hasCertChange = Boolean(req.file || fotoSertifikat !== undefined || lembagaPenerbit !== undefined || tanggalTerbitSertifikat !== undefined);
      await prisma.logAktivitasAdmin.create({
        data: {
          adminId,
          aksi: 'Update',
          modulTarget: 'Restoran',
          keterangan: hasCertChange
            ? `Memperbarui data & bukti sertifikat halal '${updated.namaRestoran}'`
            : `Memperbarui data tempat makan '${updated.namaRestoran}'`,
        },
      }).catch(() => {});
    }

    return res.status(200).json({
      success: true,
      message: 'Data tempat makan berhasil diperbarui.',
      data: formatRestoran(updated),
    });
  } catch (error) {
    console.error('Error updateKuliner:', error);
    return res.status(500).json({ success: false, message: 'Gagal memperbarui data kuliner.' });
  }
};

const deleteKuliner = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await prisma.restoran.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Data tempat makan tidak ditemukan.' });
    }

    await prisma.restoran.delete({ where: { id } });

    const adminId = await getDefaultAdminId(req);
    if (adminId) {
      await prisma.logAktivitasAdmin.create({
        data: {
          adminId,
          aksi: 'Delete',
          modulTarget: 'KULINER',
          keterangan: `Menghapus tempat makan '${existing.namaRestoran}'`,
        },
      }).catch(() => {});
    }

    return res.status(200).json({ success: true, message: 'Data tempat makan berhasil dihapus.' });
  } catch (error) {
    console.error('Error deleteKuliner:', error);
    return res.status(500).json({ success: false, message: 'Gagal menghapus data tempat makan.' });
  }
};

const updateKulinerStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const existing = await prisma.restoran.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Data tempat makan tidak ditemukan.' });
    }

    const updated = await prisma.restoran.update({
      where: { id },
      data: { statusVerifikasi: status },
      include: { kategoriKuliner: true },
    });

    const adminId = await getDefaultAdminId(req);
    if (adminId) {
      await prisma.logAktivitasAdmin.create({
        data: {
          adminId,
          aksi: 'Update',
          modulTarget: 'KULINER',
          keterangan: `Mengubah status verifikasi '${updated.namaRestoran}' menjadi ${status}`,
        },
      }).catch(() => {});
    }

    return res.status(200).json({
      success: true,
      message: `Status verifikasi berhasil diubah menjadi ${status}`,
      data: formatRestoran(updated),
    });
  } catch (error) {
    console.error('Error updateKulinerStatus:', error);
    return res.status(500).json({ success: false, message: 'Gagal memperbarui status verifikasi.' });
  }
};

// ========================================================
// 5. CRUD EDUKASI (Artikel Sains Pangan & Syariat)
// ========================================================
const getEdukasi = async (req, res) => {
  try {
    const { kategori } = req.query;
    const where = {};
    if (kategori && kategori !== 'ALL') {
      where.kategoriEdukasi = { namaKategori: kategori };
    }

    const list = await prisma.edukasi.findMany({
      where,
      include: { kategoriEdukasi: true, admin: true },
      orderBy: { createdAt: 'desc' },
    });

    return res.status(200).json({ success: true, data: list.map(formatEdukasi) });
  } catch (error) {
    console.error('Error getEdukasi:', error);
    return res.status(500).json({ success: false, message: 'Gagal mengambil data artikel edukasi.' });
  }
};

const createEdukasi = async (req, res) => {
  try {
    const {
      judul,
      kategori = 'Sains Pangan',
      penulis,
      sumber,
      ringkasan,
      isiKonten,
      statusPublikasi = 'PUBLISHED',
      foto,
    } = req.body;
    const sumberValue = sumber !== undefined ? sumber : penulis;

    if (!judul || !judul.trim()) {
      return res.status(400).json({ success: false, message: 'Judul artikel wajib diisi.' });
    }

    const adminId = await getDefaultAdminId(req);

    let cat = await prisma.kategoriEdukasi.findFirst({ where: { namaKategori: kategori } });
    if (!cat) {
      cat = await prisma.kategoriEdukasi.create({
        data: {
          namaKategori: kategori,
          slug: generateSlug(kategori),
        },
      });
    }

    const slug = generateSlug(judul);
    const pubStatus = statusPublikasi === 'PUBLISHED' || statusPublikasi === 'Published' ? 'Published' : 'Draft';

    const created = await prisma.edukasi.create({
      data: {
        adminId,
        kategoriEdukasiId: cat.id,
        judul: judul.trim(),
        slug,
        penulis: sumberValue || 'Tim Halal Channel',
        ringkasan: ringkasan || (isiKonten ? isiKonten.slice(0, 180) + '...' : ''),
        isiKonten: isiKonten || '',
        statusPublikasi: pubStatus,
        foto: foto || 'https://images.unsplash.com/photo-1532094349884-543559c3661a?w=800&q=80',
      },
      include: { kategoriEdukasi: true },
    });

    await prisma.logAktivitasAdmin.create({
      data: {
        adminId,
        aksi: 'Create',
        modulTarget: 'ARTIKEL_EDUKASI',
        keterangan: `Mempublikasikan artikel baru '${judul.trim()}'`,
      },
    }).catch(() => {});

    return res.status(201).json({
      success: true,
      message: 'Artikel edukasi berhasil diterbitkan.',
      data: formatEdukasi(created),
    });
  } catch (error) {
    console.error('Error createEdukasi:', error);
    return res.status(500).json({ success: false, message: 'Gagal menerbitkan artikel edukasi.' });
  }
};

const updateEdukasi = async (req, res) => {
  try {
    const { id } = req.params;
    const { judul, kategori, penulis, sumber, ringkasan, isiKonten, statusPublikasi, foto } = req.body;
    const sumberValue = sumber !== undefined ? sumber : penulis;

    const existing = await prisma.edukasi.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Artikel tidak ditemukan.' });
    }

    const updateData = {};
    if (judul) updateData.judul = judul.trim();
    if (sumberValue !== undefined) updateData.penulis = sumberValue;
    if (ringkasan !== undefined) updateData.ringkasan = ringkasan;
    if (isiKonten !== undefined) updateData.isiKonten = isiKonten;
    if (foto) updateData.foto = foto;
    if (statusPublikasi) {
      updateData.statusPublikasi = statusPublikasi === 'PUBLISHED' || statusPublikasi === 'Published' ? 'Published' : 'Draft';
    }

    if (kategori) {
      let cat = await prisma.kategoriEdukasi.findFirst({ where: { namaKategori: kategori } });
      if (!cat) {
        cat = await prisma.kategoriEdukasi.create({
          data: { namaKategori: kategori, slug: generateSlug(kategori) },
        });
      }
      updateData.kategoriEdukasiId = cat.id;
    }

    const updated = await prisma.edukasi.update({
      where: { id },
      data: updateData,
      include: { kategoriEdukasi: true },
    });

    const adminId = await getDefaultAdminId(req);
    if (adminId) {
      await prisma.logAktivitasAdmin.create({
        data: {
          adminId,
          aksi: 'Update',
          modulTarget: 'ARTIKEL_EDUKASI',
          keterangan: `Memperbarui artikel edukasi '${updated.judul}'`,
        },
      }).catch(() => {});
    }

    return res.status(200).json({
      success: true,
      message: 'Artikel edukasi berhasil diperbarui.',
      data: formatEdukasi(updated),
    });
  } catch (error) {
    console.error('Error updateEdukasi:', error);
    return res.status(500).json({ success: false, message: 'Gagal memperbarui artikel edukasi.' });
  }
};

const deleteEdukasi = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await prisma.edukasi.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Artikel tidak ditemukan.' });
    }

    await prisma.edukasi.delete({ where: { id } });

    const adminId = await getDefaultAdminId(req);
    if (adminId) {
      await prisma.logAktivitasAdmin.create({
        data: {
          adminId,
          aksi: 'Delete',
          modulTarget: 'ARTIKEL_EDUKASI',
          keterangan: `Menghapus artikel edukasi '${existing.judul}'`,
        },
      }).catch(() => {});
    }

    return res.status(200).json({ success: true, message: 'Artikel edukasi berhasil dihapus.' });
  } catch (error) {
    console.error('Error deleteEdukasi:', error);
    return res.status(500).json({ success: false, message: 'Gagal menghapus artikel edukasi.' });
  }
};

// ========================================================
// 6. CRUD RESEP HALAL
// ========================================================
const getResep = async (req, res) => {
  try {
    const { kategori } = req.query;
    const where = {};
    if (kategori && kategori !== 'ALL') {
      where.kategoriResep = kategori;
    }

    const list = await prisma.resep.findMany({
      where,
      include: { bahanResep: true, langkahResep: true },
      orderBy: { createdAt: 'desc' },
    });

    return res.status(200).json({ success: true, data: list.map(formatResep) });
  } catch (error) {
    console.error('Error getResep:', error);
    return res.status(500).json({ success: false, message: 'Gagal mengambil data resep.' });
  }
};

const createResep = async (req, res) => {
  try {
    const {
      judulResep,
      kategoriResep = 'Olahan Sehat',
      porsi = 4,
      waktuMasakMenit = 30,
      tingkatKesulitan = 'Sedang',
      deskripsi,
      bahanBahan,
      instruksi,
      statusPublikasi = 'PUBLISHED',
      foto,
    } = req.body;

    if (!judulResep || !judulResep.trim()) {
      return res.status(400).json({ success: false, message: 'Judul resep wajib diisi.' });
    }

    const adminId = await getDefaultAdminId(req);
    const slug = generateSlug(judulResep);

    let diffEnum = 'Sedang';
    if (tingkatKesulitan === 'Mudah') diffEnum = 'Mudah';
    if (tingkatKesulitan === 'Sulit') diffEnum = 'Sulit';

    const created = await prisma.resep.create({
      data: {
        adminId,
        judulResep: judulResep.trim(),
        slug,
        kategoriResep,
        porsi: parseInt(porsi) || 4,
        waktuMasakMenit: parseInt(waktuMasakMenit) || 30,
        tingkatKesulitan: diffEnum,
        deskripsi: deskripsi || '',
        statusPublikasi: statusPublikasi || 'PUBLISHED',
        fotoResep: foto || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80',
      },
    });

    // Masukkan bahan jika disediakan
    if (bahanBahan && typeof bahanBahan === 'string') {
      const items = bahanBahan.split('\n').filter((b) => b.trim());
      if (items.length > 0) {
        await prisma.bahanResep.createMany({
          data: items.map((b) => ({
            resepId: created.id,
            namaBahan: b.trim(),
            takaran: '',
            catatanHalal: 'Halal',
          })),
        });
      }
    }

    // Masukkan instruksi jika disediakan
    if (instruksi && typeof instruksi === 'string') {
      const steps = instruksi.split('\n').filter((s) => s.trim());
      if (steps.length > 0) {
        await prisma.langkahResep.createMany({
          data: steps.map((s, idx) => ({
            resepId: created.id,
            nomorUrutan: idx + 1,
            instruksi: s.replace(/^\d+[\.\)]\s*/, '').trim(),
          })),
        });
      }
    }

    await prisma.logAktivitasAdmin.create({
      data: {
        adminId,
        aksi: 'Create',
        modulTarget: 'RESEP_HALAL',
        keterangan: `Menambahkan resep baru '${judulResep.trim()}'`,
      },
    }).catch(() => {});

    const fullResep = await prisma.resep.findUnique({
      where: { id: created.id },
      include: { bahanResep: true, langkahResep: true },
    });

    return res.status(201).json({
      success: true,
      message: 'Resep halal berhasil ditambahkan.',
      data: formatResep(fullResep),
    });
  } catch (error) {
    console.error('Error createResep:', error);
    return res.status(500).json({ success: false, message: 'Gagal menambahkan resep ke database.' });
  }
};

const updateResep = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      judulResep,
      kategoriResep,
      porsi,
      waktuMasakMenit,
      tingkatKesulitan,
      deskripsi,
      bahanBahan,
      instruksi,
      statusPublikasi,
      foto,
    } = req.body;

    const existing = await prisma.resep.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Resep tidak ditemukan.' });
    }

    const updateData = {};
    if (judulResep) updateData.judulResep = judulResep.trim();
    if (kategoriResep) updateData.kategoriResep = kategoriResep;
    if (porsi !== undefined) updateData.porsi = parseInt(porsi) || 4;
    if (waktuMasakMenit !== undefined) updateData.waktuMasakMenit = parseInt(waktuMasakMenit) || 30;
    if (deskripsi !== undefined) updateData.deskripsi = deskripsi;
    if (statusPublikasi) updateData.statusPublikasi = statusPublikasi;
    if (foto) updateData.fotoResep = foto;

    if (tingkatKesulitan) {
      let diffEnum = 'Sedang';
      if (tingkatKesulitan === 'Mudah') diffEnum = 'Mudah';
      if (tingkatKesulitan === 'Sulit') diffEnum = 'Sulit';
      updateData.tingkatKesulitan = diffEnum;
    }

    await prisma.resep.update({
      where: { id },
      data: updateData,
    });

    // Update bahan jika disediakan
    if (bahanBahan && typeof bahanBahan === 'string') {
      await prisma.bahanResep.deleteMany({ where: { resepId: id } });
      const items = bahanBahan.split('\n').filter((b) => b.trim());
      if (items.length > 0) {
        await prisma.bahanResep.createMany({
          data: items.map((b) => ({
            resepId: id,
            namaBahan: b.trim(),
            takaran: '',
            catatanHalal: 'Halal',
          })),
        });
      }
    }

    // Update langkah jika disediakan
    if (instruksi && typeof instruksi === 'string') {
      await prisma.langkahResep.deleteMany({ where: { resepId: id } });
      const steps = instruksi.split('\n').filter((s) => s.trim());
      if (steps.length > 0) {
        await prisma.langkahResep.createMany({
          data: steps.map((s, idx) => ({
            resepId: id,
            nomorUrutan: idx + 1,
            instruksi: s.replace(/^\d+[\.\)]\s*/, '').trim(),
          })),
        });
      }
    }

    const adminId = await getDefaultAdminId(req);
    if (adminId) {
      await prisma.logAktivitasAdmin.create({
        data: {
          adminId,
          aksi: 'Update',
          modulTarget: 'RESEP_HALAL',
          keterangan: `Memperbarui resep halal '${existing.judulResep}'`,
        },
      }).catch(() => {});
    }

    const fullResep = await prisma.resep.findUnique({
      where: { id },
      include: { bahanResep: true, langkahResep: true },
    });

    return res.status(200).json({
      success: true,
      message: 'Resep berhasil diperbarui.',
      data: formatResep(fullResep),
    });
  } catch (error) {
    console.error('Error updateResep:', error);
    return res.status(500).json({ success: false, message: 'Gagal memperbarui resep.' });
  }
};

const deleteResep = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await prisma.resep.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Resep tidak ditemukan.' });
    }

    await prisma.resep.delete({ where: { id } });

    const adminId = await getDefaultAdminId(req);
    if (adminId) {
      await prisma.logAktivitasAdmin.create({
        data: {
          adminId,
          aksi: 'Delete',
          modulTarget: 'RESEP_HALAL',
          keterangan: `Menghapus resep halal '${existing.judulResep}'`,
        },
      }).catch(() => {});
    }

    return res.status(200).json({ success: true, message: 'Resep berhasil dihapus.' });
  } catch (error) {
    console.error('Error deleteResep:', error);
    return res.status(500).json({ success: false, message: 'Gagal menghapus resep.' });
  }
};

// ========================================================
// 7. CRUD WISATA HALAL
// ========================================================
const getWisata = async (req, res) => {
  try {
    const { kategori } = req.query;
    const where = {};
    if (kategori && kategori !== 'ALL') {
      where.kategoriWisata = kategori;
    }

    const list = await prisma.wisataHalal.findMany({
      where,
      include: { fasilitasHalal: true },
      orderBy: { createdAt: 'desc' },
    });

    return res.status(200).json({ success: true, data: list.map(formatWisata) });
  } catch (error) {
    console.error('Error getWisata:', error);
    return res.status(500).json({ success: false, message: 'Gagal mengambil data wisata.' });
  }
};

const createWisata = async (req, res) => {
  try {
    const {
      namaDestinasi,
      kategoriWisata = 'Wisata Alam',
      lokasi,
      kecamatan,
      latitude,
      longitude,
      fasilitas,
      jamBuka = '08:00 - 17:00 WIB',
      hargaTiket = 'Gratis',
      deskripsi,
      statusVerifikasi = 'VERIFIED',
      foto,
    } = req.body;

    if (!namaDestinasi || !namaDestinasi.trim()) {
      return res.status(400).json({ success: false, message: 'Nama destinasi wajib diisi.' });
    }

    const adminId = await getDefaultAdminId(req);
    const lat = latitude ? parseFloat(latitude) : null;
    const lng = longitude ? parseFloat(longitude) : null;

    const created = await prisma.wisataHalal.create({
      data: {
        adminId,
        namaDestinasi: namaDestinasi.trim(),
        kategoriWisata,
        lokasi: lokasi || '',
        kecamatan: kecamatan || 'Sawangan',
        latitude: lat,
        longitude: lng,
        deskripsi: deskripsi || '',
        hargaTiket: hargaTiket || 'Gratis',
        jamBuka: jamBuka || '08:00 - 17:00 WIB',
        statusVerifikasi: statusVerifikasi || 'VERIFIED',
        fotoDestinasi: foto || 'https://images.unsplash.com/photo-1540979388789-6cee28a1cdc9?w=800&q=80',
      },
    });

    // Tambah fasilitas
    if (Array.isArray(fasilitas) && fasilitas.length > 0) {
      await prisma.fasilitasHalal.createMany({
        data: fasilitas.map((f) => ({
          wisataId: created.id,
          jenisFasilitas: f,
          keterangan: 'Tersedia',
        })),
      });
    }

    await prisma.logAktivitasAdmin.create({
      data: {
        adminId,
        aksi: 'Create',
        modulTarget: 'WISATA',
        keterangan: `Menambahkan objek wisata baru '${namaDestinasi.trim()}'`,
      },
    }).catch(() => {});

    const fullWisata = await prisma.wisataHalal.findUnique({
      where: { id: created.id },
      include: { fasilitasHalal: true },
    });

    return res.status(201).json({
      success: true,
      message: 'Destinasi wisata berhasil ditambahkan.',
      data: formatWisata(fullWisata),
    });
  } catch (error) {
    console.error('Error createWisata:', error);
    return res.status(500).json({ success: false, message: 'Gagal menambahkan destinasi wisata ke database.' });
  }
};

const updateWisata = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      namaDestinasi,
      kategoriWisata,
      lokasi,
      kecamatan,
      latitude,
      longitude,
      fasilitas,
      jamBuka,
      hargaTiket,
      deskripsi,
      statusVerifikasi,
      foto,
    } = req.body;

    const existing = await prisma.wisataHalal.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Destinasi wisata tidak ditemukan.' });
    }

    const updateData = {};
    if (namaDestinasi) updateData.namaDestinasi = namaDestinasi.trim();
    if (kategoriWisata) updateData.kategoriWisata = kategoriWisata;
    if (lokasi !== undefined) updateData.lokasi = lokasi;
    if (kecamatan !== undefined) updateData.kecamatan = kecamatan;
    if (latitude !== undefined) updateData.latitude = latitude ? parseFloat(latitude) : null;
    if (longitude !== undefined) updateData.longitude = longitude ? parseFloat(longitude) : null;
    if (jamBuka !== undefined) updateData.jamBuka = jamBuka;
    if (hargaTiket !== undefined) updateData.hargaTiket = hargaTiket;
    if (deskripsi !== undefined) updateData.deskripsi = deskripsi;
    if (statusVerifikasi !== undefined) updateData.statusVerifikasi = statusVerifikasi;
    if (foto) updateData.fotoDestinasi = foto;

    await prisma.wisataHalal.update({
      where: { id },
      data: updateData,
    });

    if (Array.isArray(fasilitas)) {
      await prisma.fasilitasHalal.deleteMany({ where: { wisataId: id } });
      if (fasilitas.length > 0) {
        await prisma.fasilitasHalal.createMany({
          data: fasilitas.map((f) => ({
            wisataId: id,
            jenisFasilitas: f,
            keterangan: 'Tersedia',
          })),
        });
      }
    }

    const adminId = await getDefaultAdminId(req);
    if (adminId) {
      await prisma.logAktivitasAdmin.create({
        data: {
          adminId,
          aksi: 'Update',
          modulTarget: 'WISATA',
          keterangan: `Memperbarui objek wisata '${existing.namaDestinasi}'`,
        },
      }).catch(() => {});
    }

    const fullWisata = await prisma.wisataHalal.findUnique({
      where: { id },
      include: { fasilitasHalal: true },
    });

    return res.status(200).json({
      success: true,
      message: 'Destinasi wisata berhasil diperbarui.',
      data: formatWisata(fullWisata),
    });
  } catch (error) {
    console.error('Error updateWisata:', error);
    return res.status(500).json({ success: false, message: 'Gagal memperbarui destinasi wisata.' });
  }
};

const deleteWisata = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await prisma.wisataHalal.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Destinasi wisata tidak ditemukan.' });
    }

    await prisma.wisataHalal.delete({ where: { id } });

    const adminId = await getDefaultAdminId(req);
    if (adminId) {
      await prisma.logAktivitasAdmin.create({
        data: {
          adminId,
          aksi: 'Delete',
          modulTarget: 'WISATA',
          keterangan: `Menghapus objek wisata '${existing.namaDestinasi}'`,
        },
      }).catch(() => {});
    }

    return res.status(200).json({ success: true, message: 'Destinasi wisata berhasil dihapus.' });
  } catch (error) {
    console.error('Error deleteWisata:', error);
    return res.status(500).json({ success: false, message: 'Gagal menghapus destinasi wisata.' });
  }
};

// ========================================================
// 8. CRUD MEDIA PODCAST & VIDEO SHORTS
// ========================================================
const getMedia = async (req, res) => {
  try {
    const { tipe } = req.query;
    const where = {};
    if (tipe && tipe !== 'ALL') {
      where.tipeMedia = tipe;
    }

    const list = await prisma.media.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return res.status(200).json({ success: true, data: list.map(formatMedia) });
  } catch (error) {
    console.error('Error getMedia:', error);
    return res.status(500).json({ success: false, message: 'Gagal mengambil data media.' });
  }
};

const createMedia = async (req, res) => {
  try {
    const {
      judul,
      tipeMedia = 'AUDIO_PODCAST',
      embedUrl,
      host = 'Host Halal Channel',
      narasumber,
      deskripsi,
      statusPublikasi = 'PUBLISHED',
      foto,
    } = req.body;

    if (!judul || !judul.trim()) {
      return res.status(400).json({ success: false, message: 'Judul program media wajib diisi.' });
    }

    const adminId = await getDefaultAdminId(req);

    const created = await prisma.media.create({
      data: {
        adminId,
        judul: judul.trim(),
        tipeMedia,
        embedUrl: embedUrl || '',
        host: host || 'Host Halal Channel',
        narasumber: narasumber || '',
        deskripsi: deskripsi || '',
        statusPublikasi: statusPublikasi || 'PUBLISHED',
        foto: foto || 'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?w=800&q=80',
      },
    });

    await prisma.logAktivitasAdmin.create({
      data: {
        adminId,
        aksi: 'Create',
        modulTarget: 'MEDIA',
        keterangan: `Menambahkan program media baru '${judul.trim()}'`,
      },
    }).catch(() => {});

    return res.status(201).json({
      success: true,
      message: 'Episode media berhasil ditambahkan.',
      data: formatMedia(created),
    });
  } catch (error) {
    console.error('Error createMedia:', error);
    return res.status(500).json({ success: false, message: 'Gagal menambahkan episode media ke database.' });
  }
};

const updateMedia = async (req, res) => {
  try {
    const { id } = req.params;
    const { judul, tipeMedia, embedUrl, host, narasumber, deskripsi, statusPublikasi, foto } = req.body;

    const existing = await prisma.media.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Episode media tidak ditemukan.' });
    }

    const updateData = {};
    if (judul) updateData.judul = judul.trim();
    if (tipeMedia) updateData.tipeMedia = tipeMedia;
    if (embedUrl !== undefined) updateData.embedUrl = embedUrl;
    if (host !== undefined) updateData.host = host;
    if (narasumber !== undefined) updateData.narasumber = narasumber;
    if (deskripsi !== undefined) updateData.deskripsi = deskripsi;
    if (statusPublikasi) updateData.statusPublikasi = statusPublikasi;
    if (foto) updateData.foto = foto;

    const updated = await prisma.media.update({
      where: { id },
      data: updateData,
    });

    const adminId = await getDefaultAdminId(req);
    if (adminId) {
      await prisma.logAktivitasAdmin.create({
        data: {
          adminId,
          aksi: 'Update',
          modulTarget: 'MEDIA',
          keterangan: `Memperbarui episode media '${existing.judul}'`,
        },
      }).catch(() => {});
    }

    return res.status(200).json({
      success: true,
      message: 'Episode media berhasil diperbarui.',
      data: formatMedia(updated),
    });
  } catch (error) {
    console.error('Error updateMedia:', error);
    return res.status(500).json({ success: false, message: 'Gagal memperbarui episode media.' });
  }
};

const deleteMedia = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await prisma.media.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Episode media tidak ditemukan.' });
    }

    await prisma.media.delete({ where: { id } });

    const adminId = await getDefaultAdminId(req);
    if (adminId) {
      await prisma.logAktivitasAdmin.create({
        data: {
          adminId,
          aksi: 'Delete',
          modulTarget: 'MEDIA',
          keterangan: `Menghapus episode media '${existing.judul}'`,
        },
      }).catch(() => {});
    }

    return res.status(200).json({ success: true, message: 'Episode media berhasil dihapus.' });
  } catch (error) {
    console.error('Error deleteMedia:', error);
    return res.status(500).json({ success: false, message: 'Gagal menghapus episode media.' });
  }
};

module.exports = {
  getDashboardStats,
  getLogs,
  getAdminUsers,
  createAdminUser,
  deleteAdminUser,
  getKuliner,
  createKuliner,
  updateKuliner,
  deleteKuliner,
  updateKulinerStatus,
  getEdukasi,
  createEdukasi,
  updateEdukasi,
  deleteEdukasi,
  getResep,
  createResep,
  updateResep,
  deleteResep,
  getWisata,
  createWisata,
  updateWisata,
  deleteWisata,
  getMedia,
  createMedia,
  updateMedia,
  deleteMedia,
};
