const express = require('express');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const multer = require('multer');
const router = express.Router();
const { verifyToken, checkRole } = require('../middlewares/authMiddleware');

const certUploadDir = path.join(__dirname, '../../uploads/sertifikat');
const certUpload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      try {
        fs.mkdirSync(certUploadDir, { recursive: true });
      } catch {
        // ignore on read-only serverless
      }
      cb(null, certUploadDir);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
      cb(null, `${crypto.randomUUID()}${ext}`);
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
});

const handleOptionalCertUpload = (req, res, next) => {
  if (req.is('multipart/form-data')) {
    certUpload.single('fotoSertifikat')(req, res, (err) => {
      if (err) {
        return res.status(400).json({ success: false, message: err.message });
      }
      next();
    });
  } else {
    next();
  }
};
const {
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
} = require('../controllers/adminController');

const { getModerasiList } = require('../controllers/ulasanController');

// Proteksi seluruh rute /api/admin/* khusus peran Admin
router.use(verifyToken);
router.use(checkRole(['Admin']));

// Summary, Logs & Moderasi
router.get('/dashboard/stats', getDashboardStats);
router.get('/logs', getLogs);
router.get('/moderasi', getModerasiList);

// Manajemen Admin & Pengguna
router.get('/users', getAdminUsers);
router.post('/users', createAdminUser);
router.delete('/users/:id', deleteAdminUser);

// CRUD Kuliner & Resto Korea Halal
router.get('/kuliner', getKuliner);
router.post('/kuliner', handleOptionalCertUpload, createKuliner);
router.put('/kuliner/:id', handleOptionalCertUpload, updateKuliner);
router.delete('/kuliner/:id', deleteKuliner);
router.patch('/kuliner/:id/status', updateKulinerStatus);

// CRUD Edukasi (Artikel Sains Pangan & Syariat)
router.get('/edukasi', getEdukasi);
router.post('/edukasi', createEdukasi);
router.put('/edukasi/:id', updateEdukasi);
router.delete('/edukasi/:id', deleteEdukasi);

// CRUD Resep Halal
router.get('/resep', getResep);
router.post('/resep', createResep);
router.put('/resep/:id', updateResep);
router.delete('/resep/:id', deleteResep);

// CRUD Wisata Halal
router.get('/wisata', getWisata);
router.post('/wisata', createWisata);
router.put('/wisata/:id', updateWisata);
router.delete('/wisata/:id', deleteWisata);

// CRUD Media Podcast & Shorts
router.get('/media', getMedia);
router.post('/media', createMedia);
router.put('/media/:id', updateMedia);
router.delete('/media/:id', deleteMedia);

module.exports = router;

