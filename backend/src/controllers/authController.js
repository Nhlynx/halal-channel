const crypto = require('crypto');
const prisma = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { sendResetPasswordEmail } = require('../utils/emailService');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000; // 15 menit
const RESET_TOKEN_TTL_MS = 15 * 60 * 1000; // 15 menit
const GENERIC_FORGOT_MSG =
  'Jika email terdaftar, tautan pengaturan ulang kata sandi telah dikirim ke kotak masuk Anda.';

const hashResetToken = (rawToken) =>
  crypto.createHash('sha256').update(String(rawToken)).digest('hex');

// POST /api/auth/login (Terisolasi penuh dari layanan email/SMTP)
const login = async (req, res) => {
  try {
    const { email, password, rememberMe = false } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email dan kata sandi wajib diisi.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: { role: true },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Email atau kata sandi tidak sesuai.',
      });
    }

    // Periksa apakah akun sedang terkunci sementara akibat gagal login beruntun
    if (user.lockedUntil && new Date(user.lockedUntil) > new Date()) {
      const minutesLeft = Math.max(
        1,
        Math.ceil((new Date(user.lockedUntil).getTime() - Date.now()) / 60000)
      );
      return res.status(429).json({
        success: false,
        message: `Terlalu banyak percobaan. Silakan coba lagi dalam ${minutesLeft} menit.`,
      });
    }

    const isPasswordValid = await bcrypt.compare(String(password), user.password);
    if (!isPasswordValid) {
      const attempts = (user.failedLoginAttempts || 0) + 1;
      const shouldLock = attempts >= MAX_FAILED_ATTEMPTS;

      await prisma.user.update({
        where: { id: user.id },
        data: {
          failedLoginAttempts: attempts,
          lockedUntil: shouldLock ? new Date(Date.now() + LOCK_DURATION_MS) : null,
        },
      });

      return res.status(401).json({
        success: false,
        message: shouldLock
          ? 'Email atau kata sandi tidak sesuai. Akun dikunci sementara selama 15 menit.'
          : 'Email atau kata sandi tidak sesuai.',
      });
    }

    // Login berhasil: reset hitungan gagal & kunci akun
    if (user.failedLoginAttempts > 0 || user.lockedUntil) {
      await prisma.user.update({
        where: { id: user.id },
        data: {
          failedLoginAttempts: 0,
          lockedUntil: null,
        },
      });
    }

    if (!process.env.JWT_SECRET) {
      console.error('[authController.login] JWT_SECRET belum dikonfigurasi di environment.');
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan pada server. Silakan coba beberapa saat lagi.',
      });
    }

    const secretKey = process.env.JWT_SECRET;
    const expiresIn = rememberMe ? '7d' : '24h';
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        roleId: user.roleId,
        roleName: user.role.namaRole,
        namaRole: user.role.namaRole,
      },
      secretKey,
      { expiresIn }
    );

    return res.status(200).json({
      success: true,
      message: 'Login berhasil',
      data: {
        token,
        user: {
          id: user.id,
          namaLengkap: user.namaLengkap,
          email: user.email,
          fotoProfil: user.fotoProfil,
          isDummy: Boolean(user.isDummy),
          role: {
            id: user.role.id,
            namaRole: user.role.namaRole,
          },
        },
      },
    });
  } catch (error) {
    console.error('Error pada authController.login:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan pada server. Silakan coba beberapa saat lagi.',
    });
  }
};

// POST /api/auth/register (Paksa peran default ke User, isDummy: false)
const register = async (req, res) => {
  try {
    // Abaikan role / roleId dari body klien untuk mencegah eskalasi hak akses
    const { namaLengkap, email, password, confirmPassword } = req.body || {};

    const cleanName = typeof namaLengkap === 'string' ? namaLengkap.trim() : '';
    if (cleanName.length < 3 || cleanName.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Nama lengkap minimal 3 karakter.',
      });
    }

    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (!EMAIL_REGEX.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Masukkan alamat email yang valid.',
      });
    }

    if (typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Kata sandi minimal 8 karakter.',
      });
    }

    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Konfirmasi kata sandi tidak cocok.',
      });
    }

    const existingUser = await prisma.user.findUnique({ where: { email: cleanEmail } });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Email sudah terdaftar. Silakan masuk atau gunakan email lain.',
      });
    }

    let roleUser = await prisma.role.findFirst({ where: { namaRole: 'User' } });
    if (!roleUser) {
      roleUser = await prisma.role.create({
        data: {
          namaRole: 'User',
          deskripsi: 'Pengguna terdaftar portal publik Halal Channel',
        },
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const created = await prisma.user.create({
      data: {
        namaLengkap: cleanName,
        email: cleanEmail,
        password: hashedPassword,
        roleId: roleUser.id,
        isDummy: false,
      },
      include: { role: true },
    });

    return res.status(201).json({
      success: true,
      message: 'Pendaftaran berhasil. Silakan masuk ke akun Anda.',
      data: {
        id: created.id,
        namaLengkap: created.namaLengkap,
        email: created.email,
        isDummy: false,
        role: {
          id: created.role.id,
          namaRole: created.role.namaRole,
        },
      },
    });
  } catch (error) {
    console.error('Error pada authController.register:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan pada server. Silakan coba beberapa saat lagi.',
    });
  }
};

// POST /api/auth/forgot-password (Anti-enumerasi & lindungi akun isDummy)
const forgotPassword = async (req, res) => {
  try {
    const cleanEmail = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    if (!EMAIL_REGEX.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Masukkan alamat email yang valid.',
      });
    }

    const user = await prisma.user.findUnique({ where: { email: cleanEmail } });

    // Jika akun tidak ditemukan ATAU akun demo (isDummy === true), jangan kirim email
    if (!user || user.isDummy) {
      return res.status(200).json({
        success: true,
        message: GENERIC_FORGOT_MSG,
      });
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashResetToken(rawToken);
    const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetTokenHash: tokenHash,
        resetTokenExpires: expiresAt,
      },
    });

    const frontendUrl = (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/$/, '');
    const resetUrl = `${frontendUrl}/reset-password?token=${rawToken}`;

    // Pengiriman email terisolasi dalam try-catch dengan timeout 8 detik.
    // Hasil tidak dikirim ke client agar anti-enumerasi tetap terjaga.
    try {
      const mailResult = await sendResetPasswordEmail({
        to: user.email,
        namaLengkap: user.namaLengkap,
        resetUrl,
      });
      if (!mailResult.sent) {
        console.error(
          `[auth] Reset token dibuat, tetapi email gagal dikirim via ${mailResult.provider || 'unknown'}: ${mailResult.error || 'unknown error'}`
        );
      }
    } catch (mailErr) {
      console.error('Error pengiriman email reset password:', mailErr.message);
    }

    return res.status(200).json({
      success: true,
      message: GENERIC_FORGOT_MSG,
    });
  } catch (error) {
    console.error('Error pada authController.forgotPassword:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan pada server. Silakan coba beberapa saat lagi.',
    });
  }
};

// POST /api/auth/reset-password (Single-use SHA-256 token & reset lockout)
const resetPassword = async (req, res) => {
  try {
    const { token, newPassword, confirmPassword } = req.body || {};

    if (!token || typeof token !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Tautan reset tidak valid atau sudah kedaluwarsa.',
      });
    }

    if (typeof newPassword !== 'string' || newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Kata sandi minimal 8 karakter.',
      });
    }

    if (confirmPassword !== undefined && newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Konfirmasi kata sandi tidak cocok.',
      });
    }

    const tokenHash = hashResetToken(token);
    const user = await prisma.user.findFirst({
      where: {
        resetTokenHash: tokenHash,
        resetTokenExpires: { gt: new Date() },
      },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Tautan reset tidak valid atau sudah kedaluwarsa.',
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        resetTokenHash: null,
        resetTokenExpires: null,
        failedLoginAttempts: 0,
        lockedUntil: null,
      },
    });

    return res.status(200).json({
      success: true,
      message: 'Kata sandi berhasil diperbarui. Silakan masuk menggunakan kata sandi baru.',
    });
  } catch (error) {
    console.error('Error pada authController.resetPassword:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan pada server. Silakan coba beberapa saat lagi.',
    });
  }
};

// GET /api/auth/me (Mendapatkan Data Profil Pengguna Aktif)
const getMe = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        namaLengkap: true,
        email: true,
        fotoProfil: true,
        isDummy: true,
        role: {
          select: {
            id: true,
            namaRole: true,
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Pengguna tidak ditemukan.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Data profil berhasil diambil.',
      data: user,
    });
  } catch (error) {
    console.error('Error pada authController.getMe:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server saat mengambil data profil.',
    });
  }
};

module.exports = {
  login,
  register,
  forgotPassword,
  resetPassword,
  getMe,
};
