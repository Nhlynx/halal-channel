const express = require('express');
const { rateLimit } = require('express-rate-limit');
const router = express.Router();
const {
  login,
  register,
  forgotPassword,
  resetPassword,
  getMe,
} = require('../controllers/authController');
const { verifyToken } = require('../middlewares/authMiddleware');

const createLimiter = (windowMs, max, message) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message,
    },
  });

const loginLimiter = createLimiter(
  15 * 60 * 1000,
  10,
  'Terlalu banyak percobaan login. Silakan coba lagi dalam 15 menit.'
);

const registerLimiter = createLimiter(
  60 * 60 * 1000,
  5,
  'Terlalu banyak percobaan pendaftaran. Silakan coba lagi dalam 1 jam.'
);

const forgotLimiter = createLimiter(
  15 * 60 * 1000,
  3,
  'Terlalu banyak permintaan reset kata sandi. Silakan coba lagi dalam 15 menit.'
);

const resetLimiter = createLimiter(
  15 * 60 * 1000,
  5,
  'Terlalu banyak percobaan reset kata sandi. Silakan coba lagi dalam 15 menit.'
);

// Endpoint Autentikasi v2
router.post('/login', loginLimiter, login);
router.post('/register', registerLimiter, register);
router.post('/forgot-password', forgotLimiter, forgotPassword);
router.post('/reset-password', resetLimiter, resetPassword);

// Endpoint Cek Profil / Status Sesi Sesuai JWT Token
router.get('/me', verifyToken, getMe);

module.exports = router;
