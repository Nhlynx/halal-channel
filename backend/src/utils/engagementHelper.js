const prisma = require('../config/db');

/**
 * Sanitasi teks UGC untuk mencegah serangan XSS (Cross-Site Scripting)
 */
const sanitizeText = (str) => {
  if (typeof str !== 'string') return '';
  return str
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<[^>]+>/g, '')
    .trim();
};

/**
 * Verifikasi eksistensi entitas target secara polimorfik
 * @param {'Edukasi'|'Resep'|'Restoran'|'Wisata'} tipeEntitas
 * @param {string} entitasId
 */
const checkTargetExists = async (tipeEntitas, entitasId) => {
  if (!entitasId) return false;
  switch (tipeEntitas) {
    case 'Edukasi':
      return Boolean(await prisma.edukasi.findUnique({ where: { id: entitasId }, select: { id: true } }));
    case 'Resep':
      return Boolean(await prisma.resep.findUnique({ where: { id: entitasId }, select: { id: true } }));
    case 'Restoran':
      return Boolean(await prisma.restoran.findUnique({ where: { id: entitasId }, select: { id: true } }));
    case 'Wisata':
      return Boolean(await prisma.wisataHalal.findUnique({ where: { id: entitasId }, select: { id: true } }));
    default:
      return false;
  }
};

module.exports = { sanitizeText, checkTargetExists };
