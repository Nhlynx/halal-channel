import api from './api';
import { DUMMY_KULINER, DUMMY_WISATA } from '../data/dummyDirectory';

const paginateArray = (items, page = 1, limit = 8) => {
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / limit));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const start = (currentPage - 1) * limit;
  return {
    data: items.slice(start, start + limit),
    pagination: {
      currentPage,
      totalPages,
      totalItems,
      limit,
    },
  };
};

const filterKuliner = (list, { q = '', kategori = 'Semua', kecamatan = 'Semua', statusSertifikasi = 'Semua' }) => {
  return list.filter((item) => {
    if (q.trim()) {
      const needle = q.toLowerCase();
      const matchText =
        item.namaRestoran?.toLowerCase().includes(needle) ||
        item.alamat?.toLowerCase().includes(needle) ||
        item.kecamatan?.toLowerCase().includes(needle) ||
        item.kategoriKuliner?.toLowerCase().includes(needle);
      if (!matchText) return false;
    }
    if (kategori !== 'Semua' && item.kategoriKuliner !== kategori) return false;
    if (kecamatan !== 'Semua' && item.kecamatan?.toLowerCase() !== kecamatan.toLowerCase()) return false;
    if (statusSertifikasi !== 'Semua' && item.statusSertifikasi !== statusSertifikasi) return false;
    return true;
  });
};

const filterWisata = (list, { q = '', kategori = 'Semua', kecamatan = 'Semua' }) => {
  return list.filter((item) => {
    if (q.trim()) {
      const needle = q.toLowerCase();
      const matchText =
        item.namaDestinasi?.toLowerCase().includes(needle) ||
        item.lokasi?.toLowerCase().includes(needle) ||
        item.kecamatan?.toLowerCase().includes(needle) ||
        item.deskripsi?.toLowerCase().includes(needle);
      if (!matchText) return false;
    }
    if (kategori !== 'Semua' && item.kategoriWisata !== kategori) return false;
    if (kecamatan !== 'Semua' && item.kecamatan?.toLowerCase() !== kecamatan.toLowerCase()) return false;
    return true;
  });
};

/**
 * Mengambil katalog Kuliner atau Wisata dengan fallback otomatis ke dummyDirectory.js
 */
export const fetchDirectoryList = async (tipe, filters = {}) => {
  const { page = 1, limit = 8 } = filters;
  const endpoint = tipe === 'wisata' ? '/public/wisata' : '/public/kuliner';

  try {
    const res = await api.get(endpoint);
    if (res.data?.success && Array.isArray(res.data.data)) {
      const raw = res.data.data.length > 0 ? res.data.data : tipe === 'wisata' ? DUMMY_WISATA : DUMMY_KULINER;
      const filtered = tipe === 'wisata' ? filterWisata(raw, filters) : filterKuliner(raw, filters);
      return {
        ...paginateArray(filtered, page, limit),
        allFiltered: filtered,
        isFallback: res.data.data.length === 0,
      };
    }
  } catch {
    // Fallback ke data dummy statis saat API tidak terjangkau (misal Vercel preview)
  }

  const fallbackRaw = tipe === 'wisata' ? DUMMY_WISATA : DUMMY_KULINER;
  const filtered = tipe === 'wisata' ? filterWisata(fallbackRaw, filters) : filterKuliner(fallbackRaw, filters);
  return {
    ...paginateArray(filtered, page, limit),
    allFiltered: filtered,
    isFallback: true,
  };
};

/**
 * Mengambil detail satu entitas direktori berdasarkan tipe ('kuliner' | 'wisata') dan id
 */
export const fetchDirectoryDetail = async (tipe, id) => {
  const endpoint = tipe === 'wisata' ? `/public/wisata/${id}` : `/public/kuliner/${id}`;

  try {
    const res = await api.get(endpoint);
    if (res.data?.success && res.data?.data) {
      return { data: res.data.data, isFallback: false };
    }
  } catch {
    // Fallback ke data dummy
  }

  const list = tipe === 'wisata' ? DUMMY_WISATA : DUMMY_KULINER;
  const found = list.find((item) => item.id === id);
  if (found) {
    return { data: found, isFallback: true };
  }

  return { data: null, isFallback: true };
};
