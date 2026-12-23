const express = require('express');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const multer = require('multer');
const { verifyToken, checkRole, checkOwnershipOrAdmin } = require('../middlewares/authMiddleware');
const {
  getUlasanByRestoran,
  createUlasan,
  updateUlasan,
  deleteUlasan,
} = require('../controllers/ulasanController');
const {
  getKomentar,
  createKomentar,
  deleteKomentar,
} = require('../controllers/komentarController');
const {
  getMyFavorit,
  checkFavorit,
  toggleFavorit,
} = require('../controllers/favoritController');

const router = express.Router();

// Konfigurasi Multer untuk fotoUlasan (opsional, maks 2 MB, jpg/jpeg/png/webp)
const uploadDir = path.join(__dirname, '../../uploads/ulasan');
try {
  fs.mkdirSync(uploadDir, { recursive: true });
} catch {
  // Abaikan pada environment read-only seperti serverless
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    try {
      fs.mkdirSync(uploadDir, { recursive: true });
    } catch {
      // ignore
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
    cb(null, `${crypto.randomUUID()}${ext}`);
  },
});

const uploadFotoUlasan = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Format foto ulasan harus JPG, JPEG, PNG, atau WebP.'));
    }
  },
});

const handleOptionalUpload = (req, res, next) => {
  if (req.is('multipart/form-data')) {
    uploadFotoUlasan.single('fotoUlasan')(req, res, (err) => {
      if (err) {
        return res.status(400).json({ success: false, message: err.message });
      }
      next();
    });
  } else {
    next();
  }
};

// ── Ulasan & Rating Restoran ──
router.get('/ulasan/restoran/:restoranId', getUlasanByRestoran);
router.post('/ulasan', verifyToken, checkRole(['User']), handleOptionalUpload, createUlasan);
router.put(
  '/ulasan/:id',
  verifyToken,
  checkRole(['User']),
  checkOwnershipOrAdmin('ulasanRestoran'),
  handleOptionalUpload,
  updateUlasan
);
router.delete('/ulasan/:id', verifyToken, checkOwnershipOrAdmin('ulasanRestoran'), deleteUlasan);

// ── Komentar & Diskusi (Edukasi & Resep) ──
router.get('/komentar', getKomentar);
router.post('/komentar', verifyToken, checkRole(['User', 'Admin']), createKomentar);
router.delete('/komentar/:id', verifyToken, checkOwnershipOrAdmin('komentar'), deleteKomentar);

// ── Simpan Favorit Polimorfik ──
router.get('/favorit/me', verifyToken, checkRole(['User', 'Admin']), getMyFavorit);
router.get('/favorit/check', verifyToken, checkFavorit);
router.post('/favorit/toggle', verifyToken, checkRole(['User', 'Admin']), toggleFavorit);

module.exports = router;
