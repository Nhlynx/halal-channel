import api from './api';
import { DUMMY_ULASAN, DUMMY_KOMENTAR, DUMMY_FAVORIT } from '../data/dummyEngagement';

const KEY_ULASAN = 'hc_demo_ulasan';
const KEY_KOMENTAR = 'hc_demo_komentar';
const KEY_FAVORIT = 'hc_demo_favorit';

const readStorage = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return [...fallback];
    }
    return JSON.parse(raw);
  } catch {
    return [...fallback];
  }
};

const writeStorage = (key, data) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // ignore storage quota errors
  }
};

const computeReviewSummary = (list) => {
  const totalUlasan = list.length;
  const distribusi = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  let sum = 0;
  for (const r of list) {
    sum += r.rating;
    if (distribusi[r.rating] !== undefined) distribusi[r.rating] += 1;
  }
  return {
    rataRataRating: totalUlasan > 0 ? Number((sum / totalUlasan).toFixed(1)) : 0,
    totalUlasan,
    distribusi,
  };
};

// ========================================================
// 1. ULASAN & RATING RESTORAN
// ========================================================

export const fetchUlasanRestoran = async (restoranId, page = 1, limit = 10) => {
  try {
    const res = await api.get(`/ulasan/restoran/${restoranId}`, { params: { page, limit } });
    if (res.data?.success) return res.data;
  } catch (err) {
    if (err.response) throw err;
  }

  const all = readStorage(KEY_ULASAN, DUMMY_ULASAN).filter((u) => u.restoranId === restoranId);
  const totalItems = all.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / limit));
  const start = (page - 1) * limit;
  return {
    success: true,
    summary: computeReviewSummary(all),
    pagination: { currentPage: page, totalPages, totalItems, limit },
    data: all.slice(start, start + limit),
  };
};

export const createUlasan = async ({ restoranId, rating, komentar, fotoFile, currentUser }) => {
  try {
    if (fotoFile) {
      const fd = new FormData();
      fd.append('restoranId', restoranId);
      fd.append('rating', String(rating));
      fd.append('komentar', komentar);
      fd.append('fotoUlasan', fotoFile);
      const res = await api.post('/ulasan', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return res.data;
    }
    const res = await api.post('/ulasan', { restoranId, rating, komentar });
    return res.data;
  } catch (err) {
    if (err.response) throw err;
  }

  // Fallback localStorage
  if (!currentUser) throw { response: { status: 401, data: { message: 'Silakan login terlebih dahulu.' } } };
  if (currentUser?.role?.namaRole === 'Admin') {
    throw { response: { status: 403, data: { message: 'Rating restoran dikhususkan untuk akun User.' } } };
  }
  const all = readStorage(KEY_ULASAN, DUMMY_ULASAN);
  if (all.some((u) => u.restoranId === restoranId && u.user?.id === currentUser.id)) {
    throw { response: { status: 409, data: { message: 'Anda sudah memberikan ulasan untuk restoran ini.' } } };
  }

  const newItem = {
    id: `uls-${Date.now()}`,
    restoranId,
    rating: Number(rating),
    komentar: komentar.trim(),
    fotoUlasan: null,
    createdAt: new Date().toISOString(),
    user: {
      id: currentUser.id,
      namaLengkap: currentUser.namaLengkap,
      fotoProfil: currentUser.fotoProfil || null,
    },
  };
  writeStorage(KEY_ULASAN, [newItem, ...all]);
  return { success: true, message: 'Ulasan berhasil dikirim (mode demo).', data: newItem };
};

export const updateUlasan = async (id, { rating, komentar, fotoFile }) => {
  try {
    if (fotoFile) {
      const fd = new FormData();
      fd.append('rating', String(rating));
      fd.append('komentar', komentar);
      fd.append('fotoUlasan', fotoFile);
      const res = await api.put(`/ulasan/${id}`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return res.data;
    }
    const res = await api.put(`/ulasan/${id}`, { rating, komentar });
    return res.data;
  } catch (err) {
    if (err.response) throw err;
  }

  const all = readStorage(KEY_ULASAN, DUMMY_ULASAN);
  const idx = all.findIndex((u) => u.id === id);
  if (idx === -1) throw { response: { status: 404, data: { message: 'Ulasan tidak ditemukan.' } } };
  all[idx] = { ...all[idx], rating: Number(rating), komentar: komentar.trim() };
  writeStorage(KEY_ULASAN, all);
  return { success: true, message: 'Ulasan diperbarui.', data: all[idx] };
};

export const deleteUlasan = async (id) => {
  try {
    const res = await api.delete(`/ulasan/${id}`);
    return res.data;
  } catch (err) {
    if (err.response) throw err;
  }

  const all = readStorage(KEY_ULASAN, DUMMY_ULASAN).filter((u) => u.id !== id);
  writeStorage(KEY_ULASAN, all);
  return { success: true, message: 'Ulasan dihapus.' };
};

// ========================================================
// 2. KOMENTAR & DISKUSI (Edukasi & Resep)
// ========================================================

export const fetchKomentar = async (tipeEntitas, entitasId, page = 1, limit = 20) => {
  try {
    const res = await api.get('/komentar', { params: { tipeEntitas, entitasId, page, limit } });
    if (res.data?.success) return res.data;
  } catch (err) {
    if (err.response) throw err;
  }

  const all = readStorage(KEY_KOMENTAR, DUMMY_KOMENTAR).filter(
    (k) => k.tipeEntitas === tipeEntitas && k.entitasId === entitasId
  );
  return {
    success: true,
    pagination: { currentPage: 1, totalPages: 1, totalItems: all.length, limit },
    data: all,
  };
};

export const createKomentar = async ({ tipeEntitas, entitasId, isiKomentar, currentUser }) => {
  try {
    const res = await api.post('/komentar', { tipeEntitas, entitasId, isiKomentar });
    return res.data;
  } catch (err) {
    if (err.response) throw err;
  }

  if (!currentUser) throw { response: { status: 401, data: { message: 'Silakan login terlebih dahulu.' } } };
  const all = readStorage(KEY_KOMENTAR, DUMMY_KOMENTAR);
  const newItem = {
    id: `kmt-${Date.now()}`,
    tipeEntitas,
    entitasId,
    isiKomentar: isiKomentar.trim(),
    createdAt: new Date().toISOString(),
    user: {
      id: currentUser.id,
      namaLengkap: currentUser.namaLengkap,
      fotoProfil: currentUser.fotoProfil || null,
      role: currentUser.role || { namaRole: 'User' },
    },
  };
  writeStorage(KEY_KOMENTAR, [newItem, ...all]);
  return { success: true, message: 'Komentar ditambahkan.', data: newItem };
};

export const deleteKomentar = async (id) => {
  try {
    const res = await api.delete(`/komentar/${id}`);
    return res.data;
  } catch (err) {
    if (err.response) throw err;
  }

  const all = readStorage(KEY_KOMENTAR, DUMMY_KOMENTAR).filter((k) => k.id !== id);
  writeStorage(KEY_KOMENTAR, all);
  return { success: true, message: 'Komentar dihapus.' };
};

// ========================================================
// 3. FAVORIT POLIMORFIK
// ========================================================

export const checkFavoritStatus = async (tipeEntitas, entitasId, currentUser) => {
  if (!currentUser) return false;
  try {
    const res = await api.get('/favorit/check', { params: { tipeEntitas, entitasId } });
    if (res.data?.success) return Boolean(res.data.data?.isFavorited);
  } catch (err) {
    if (err.response && err.response.status === 401) return false;
  }

  const all = readStorage(KEY_FAVORIT, DUMMY_FAVORIT);
  return all.some((f) => f.userId === currentUser.id && f.tipeEntitas === tipeEntitas && f.entitasId === entitasId);
};

export const toggleFavoritItem = async ({ tipeEntitas, entitasId, currentUser, detail }) => {
  try {
    const res = await api.post('/favorit/toggle', { tipeEntitas, entitasId });
    return res.data;
  } catch (err) {
    if (err.response) throw err;
  }

  if (!currentUser) throw { response: { status: 401, data: { message: 'Silakan login terlebih dahulu.' } } };
  const all = readStorage(KEY_FAVORIT, DUMMY_FAVORIT);
  const existsIdx = all.findIndex(
    (f) => f.userId === currentUser.id && f.tipeEntitas === tipeEntitas && f.entitasId === entitasId
  );

  if (existsIdx >= 0) {
    all.splice(existsIdx, 1);
    writeStorage(KEY_FAVORIT, all);
    return {
      success: true,
      message: 'Konten dihapus dari daftar favorit.',
      data: { action: 'removed', isFavorited: false, tipeEntitas, entitasId },
    };
  }

  all.unshift({
    id: `fav-${Date.now()}`,
    userId: currentUser.id,
    tipeEntitas,
    entitasId,
    createdAt: new Date().toISOString(),
    detail: detail || null,
  });
  writeStorage(KEY_FAVORIT, all);
  return {
    success: true,
    message: 'Konten disimpan ke daftar favorit.',
    data: { action: 'added', isFavorited: true, tipeEntitas, entitasId },
  };
};

export const fetchMyFavorit = async (tipeEntitas = 'Semua', currentUser) => {
  try {
    const params = tipeEntitas && tipeEntitas !== 'Semua' ? { tipeEntitas } : {};
    const res = await api.get('/favorit/me', { params });
    if (res.data?.success) return res.data;
  } catch (err) {
    if (err.response) throw err;
  }

  const all = readStorage(KEY_FAVORIT, DUMMY_FAVORIT).filter((f) => {
    if (currentUser && f.userId !== currentUser.id) return false;
    if (tipeEntitas && tipeEntitas !== 'Semua' && f.tipeEntitas !== tipeEntitas) return false;
    return true;
  });
  return { success: true, data: all };
};

// ========================================================
// 4. MODERASI ADMIN
// ========================================================

export const fetchModerasiList = async ({ tipe = 'all', q = '', page = 1, limit = 15 } = {}) => {
  const res = await api.get('/admin/moderasi', { params: { tipe, q, page, limit } });
  return res.data;
};
