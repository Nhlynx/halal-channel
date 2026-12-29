const jwt = require('jsonwebtoken');
const prisma = require('../config/db');

// Middleware untuk memverifikasi JWT Token dari Request Header
const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Format: "Bearer <token>"

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Sesi berakhir atau tidak terautentikasi. Silakan login kembali.',
    });
  }

  if (!process.env.JWT_SECRET) {
    console.error('[verifyToken] JWT_SECRET belum dikonfigurasi di environment.');
    return res.status(500).json({
      success: false,
      message: 'Konfigurasi autentikasi server belum lengkap.',
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = {
      ...decoded,
      namaRole: decoded.roleName || decoded.namaRole || '',
    };
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Token tidak valid atau telah kedaluwarsa.',
    });
  }
};

// Middleware untuk membatasi akses berdasarkan Role (misal: Admin atau User)
const checkRole = (allowedRoles) => {
  return (req, res, next) => {
    const userRole = req.user?.namaRole || req.user?.roleName || '';
    if (!req.user || !allowedRoles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: 'Anda tidak memiliki izin untuk melakukan tindakan ini.',
      });
    }
    next();
  };
};

// Middleware untuk memeriksa kepemilikan resource atau peran Admin
const checkOwnershipOrAdmin = (modelName) => {
  return async (req, res, next) => {
    try {
      const { id } = req.params;
      const record = await prisma[modelName].findUnique({ where: { id } });

      if (!record) {
        return res.status(404).json({
          success: false,
          message: 'Data target tidak ditemukan.',
        });
      }

      const userRole = req.user?.namaRole || req.user?.roleName || '';
      if (record.userId !== req.user?.id && userRole !== 'Admin') {
        return res.status(403).json({
          success: false,
          message: 'Anda tidak memiliki izin untuk melakukan tindakan ini.',
        });
      }

      req.targetRecord = record;
      next();
    } catch (error) {
      console.error(`Error checkOwnershipOrAdmin (${modelName}):`, error);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat memverifikasi kepemilikan data.',
      });
    }
  };
};

module.exports = { verifyToken, checkRole, checkOwnershipOrAdmin };
