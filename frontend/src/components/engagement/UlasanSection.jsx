import { useState, useEffect, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Star, Trash2, Edit2, Camera, X, Loader2, MessageSquareQuote, Info } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import {
  fetchUlasanRestoran,
  createUlasan,
  updateUlasan,
  deleteUlasan,
} from '../../services/engagementService';

const formatRelative = (dateStr) => {
  if (!dateStr) return '';
  try {
    return new Date(dateStr).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '';
  }
};

const API_ORIGIN = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');

const resolvePhotoUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http') || url.startsWith('data:')) return url;
  return `${API_ORIGIN}${url}`;
};

const UlasanSection = ({ restoranId }) => {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const location = useLocation();

  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState({
    rataRataRating: 0,
    totalUlasan: 0,
    distribusi: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
  });
  const [loading, setLoading] = useState(true);

  const [rating, setRating] = useState(5);
  const [komentar, setKomentar] = useState('');
  const [fotoFile, setFotoFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [previewPhoto, setPreviewPhoto] = useState('');

  const loadReviews = useCallback(async () => {
    if (!restoranId) return;
    setLoading(true);
    try {
      const res = await fetchUlasanRestoran(restoranId);
      setReviews(res.data || []);
      if (res.summary) setSummary(res.summary);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [restoranId]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const myReview = isAuthenticated ? reviews.find((r) => r.user?.id === user?.id) : null;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      toast.error('Format foto harus JPG, JPEG, PNG, atau WebP.');
      e.target.value = '';
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Ukuran foto maksimal 2 MB.');
      e.target.value = '';
      return;
    }
    setFotoFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = komentar.trim();
    if (trimmed.length < 5 || trimmed.length > 1000) {
      toast.error('Ulasan wajib diisi antara 5 hingga 1.000 karakter.');
      return;
    }

    setSubmitting(true);
    try {
      if (editingId) {
        await updateUlasan(editingId, { rating, komentar: trimmed, fotoFile });
        toast.success('Ulasan Anda berhasil diperbarui!');
      } else {
        await createUlasan({
          restoranId,
          rating,
          komentar: trimmed,
          fotoFile,
          currentUser: user,
        });
        toast.success('Terima kasih! Ulasan Anda berhasil dikirim.');
      }
      setKomentar('');
      setRating(5);
      setFotoFile(null);
      setEditingId(null);
      loadReviews();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal mengirim ulasan.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartEdit = (rev) => {
    setEditingId(rev.id);
    setRating(rev.rating);
    setKomentar(rev.komentar);
    setFotoFile(null);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Yakin ingin menghapus ulasan ini?')) return;
    try {
      await deleteUlasan(id);
      toast.success('Ulasan berhasil dihapus.');
      if (editingId === id) {
        setEditingId(null);
        setKomentar('');
      }
      loadReviews();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menghapus ulasan.');
    }
  };

  return (
    <div className="card bg-white dark:bg-[#14231e] shadow-sm border border-[#e8dfcf] dark:border-[#223831] p-6 sm:p-8 rounded-2xl space-y-6">
      <div className="flex items-center gap-2.5">
        <MessageSquareQuote className="w-6 h-6 text-[#1b6a54] dark:text-[#dec684]" />
        <h2 className="text-xl font-black text-slate-900 dark:text-white">
          Ulasan &amp; Rating Pengunjung
        </h2>
      </div>

      {/* Ringkasan Rating & Distribusi Bintang */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 p-5 rounded-2xl bg-[#f9f6ef]/70 dark:bg-[#0f1915] border border-[#e8dfcf] dark:border-[#223831]">
        <div className="md:col-span-4 flex flex-col items-center justify-center text-center border-b md:border-b-0 md:border-r border-[#e8dfcf] dark:border-[#223831] pb-4 md:pb-0 md:pr-4">
          <p className="text-4xl font-black text-slate-900 dark:text-white">
            {summary.rataRataRating > 0 ? summary.rataRataRating.toFixed(1) : '0.0'}
            <span className="text-base font-semibold text-slate-400"> / 5.0</span>
          </p>
          <div className="flex items-center gap-1 my-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`w-5 h-5 ${
                  star <= Math.round(summary.rataRataRating)
                    ? 'text-amber-400 fill-amber-400'
                    : 'text-slate-300 dark:text-slate-600'
                }`}
              />
            ))}
          </div>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Berdasarkan {summary.totalUlasan} ulasan
          </p>
        </div>

        <div className="md:col-span-8 space-y-2">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = summary.distribusi?.[star] || 0;
            const pct = summary.totalUlasan > 0 ? Math.round((count / summary.totalUlasan) * 100) : 0;
            return (
              <div key={star} className="flex items-center gap-3 text-xs font-semibold">
                <span className="w-10 text-slate-600 dark:text-slate-300 flex items-center gap-1">
                  {star} <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                </span>
                <progress
                  className="progress progress-warning flex-1 h-2.5"
                  value={pct}
                  max="100"
                />
                <span className="w-8 text-right text-slate-500 dark:text-slate-400">{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Form Tulis Ulasan / Guest Prompt / Admin Notice */}
      {!isAuthenticated ? (
        <div className="alert bg-base-200 dark:bg-[#1a2d27] border border-slate-200 dark:border-[#28443b] rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
            Masuk dengan akun Anda untuk menulis ulasan, berdiskusi, atau menyimpan favorit.
          </span>
          <Link
            to={`/login?redirect=${encodeURIComponent(location.pathname)}`}
            className="btn btn-primary btn-sm bg-[#1b6a54] hover:bg-[#145241] border-0 text-white rounded-xl flex-shrink-0"
          >
            Masuk Sekarang
          </Link>
        </div>
      ) : isAdmin ? (
        <div className="alert bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/40 rounded-2xl text-sm text-amber-800 dark:text-amber-300 flex items-center gap-2.5">
          <Info className="w-5 h-5 flex-shrink-0" />
          <span>
            Fitur penilaian bintang restoran dikhususkan untuk akun <strong>User</strong> agar ulasan tetap objektif. Anda tetap dapat melakukan moderasi hapus pada ulasan di bawah.
          </span>
        </div>
      ) : myReview && !editingId ? (
        <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800/40 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-medium text-emerald-900 dark:text-emerald-200">
            Anda sudah memberikan ulasan untuk restoran ini.
          </p>
          <button
            type="button"
            onClick={() => handleStartEdit(myReview)}
            className="btn btn-xs bg-[#1b6a54] text-white border-0 rounded-lg gap-1"
          >
            <Edit2 className="w-3 h-3" /> Edit Ulasan Saya
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 p-5 rounded-2xl bg-base-200/50 dark:bg-[#0f1915] border border-slate-200 dark:border-[#223831]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-1">
                {editingId ? 'Edit Ulasan Anda' : 'Beri Rating & Ulasan'}
              </p>
              <div className="rating rating-md">
                {[1, 2, 3, 4, 5].map((star) => (
                  <input
                    key={star}
                    type="radio"
                    name="rating-ulasan"
                    className="mask mask-star-2 bg-warning"
                    aria-label={`${star} bintang`}
                    checked={rating === star}
                    onChange={() => setRating(star)}
                  />
                ))}
              </div>
            </div>

            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setKomentar('');
                  setRating(5);
                }}
                className="btn btn-xs btn-ghost text-slate-500"
              >
                Batal Edit
              </button>
            )}
          </div>

          <div>
            <textarea
              rows={3}
              maxLength={1000}
              value={komentar}
              onChange={(e) => setKomentar(e.target.value)}
              placeholder="Bagikan pengalaman Anda mengenai rasa, kebersihan, dan sertifikasi halal restoran ini (min. 5 karakter)..."
              className="textarea textarea-bordered w-full rounded-xl bg-white dark:bg-[#1a2d27] text-slate-900 dark:text-white border-slate-300 dark:border-[#28443b]"
            />
            <div className="flex items-center justify-between mt-1.5 text-xs text-slate-400">
              <span>Minimal 5 karakter</span>
              <span>{komentar.length} / 1000</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="btn btn-sm btn-outline border-slate-300 dark:border-slate-700 rounded-xl gap-2 cursor-pointer">
              <Camera className="w-4 h-4" />
              <span>{fotoFile ? fotoFile.name : 'Foto Ulasan (Opsional)'}</span>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            <button
              type="submit"
              disabled={submitting || komentar.trim().length < 5}
              className="btn btn-sm bg-[#1b6a54] hover:bg-[#145241] text-white border-0 rounded-xl px-5 gap-2"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{editingId ? 'Simpan Perubahan' : 'Kirim Ulasan'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Daftar Ulasan */}
      {loading ? (
        <div className="space-y-3 animate-pulse">
          <div className="skeleton h-20 w-full rounded-2xl" />
          <div className="skeleton h-20 w-full rounded-2xl" />
        </div>
      ) : reviews.length === 0 ? (
        <p className="text-sm text-slate-400 text-center py-6">
          Belum ada ulasan untuk restoran ini. Jadilah yang pertama mengulas!
        </p>
      ) : (
        <div className="space-y-4">
          {reviews.map((rev) => {
            const canDelete = isAuthenticated && (rev.user?.id === user?.id || isAdmin);
            const canEdit = isAuthenticated && rev.user?.id === user?.id && !isAdmin;
            return (
              <div
                key={rev.id}
                className="card bg-base-200/60 dark:bg-[#0f1915] p-4 rounded-2xl border border-slate-200/70 dark:border-[#223831]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="avatar placeholder">
                      <div className="bg-[#1b6a54] text-white rounded-full w-10 h-10 flex items-center justify-center font-bold text-sm">
                        <span>{rev.user?.namaLengkap?.charAt(0)?.toUpperCase() || 'U'}</span>
                      </div>
                    </div>
                    <div>
                      <p className="font-bold text-sm text-slate-900 dark:text-white">
                        {rev.user?.namaLengkap || 'Pengguna'}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`w-3.5 h-3.5 ${
                                s <= rev.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-300'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-xs text-slate-400">{formatRelative(rev.createdAt)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => handleStartEdit(rev)}
                        className="btn btn-xs btn-ghost text-slate-500 hover:text-[#1b6a54]"
                        title="Edit ulasan"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => handleDelete(rev.id)}
                        className="btn btn-xs btn-ghost text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                        title={isAdmin && rev.user?.id !== user?.id ? 'Moderasi hapus' : 'Hapus ulasan'}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-sm text-slate-700 dark:text-slate-200 mt-3 leading-relaxed">
                  {rev.komentar}
                </p>

                {rev.fotoUlasan && (
                  <button
                    type="button"
                    onClick={() => setPreviewPhoto(resolvePhotoUrl(rev.fotoUlasan))}
                    className="mt-3 w-24 h-24 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 block hover:opacity-90 transition"
                  >
                    <img
                      src={resolvePhotoUrl(rev.fotoUlasan)}
                      alt="Foto ulasan"
                      className="w-full h-full object-cover"
                    />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Pratinjau Foto Ulasan */}
      {previewPhoto && (
        <div className="modal modal-open">
          <div className="modal-box max-w-xl p-3 bg-white dark:bg-[#14231e] rounded-2xl relative">
            <button
              type="button"
              onClick={() => setPreviewPhoto('')}
              className="btn btn-sm btn-circle btn-ghost absolute top-3 right-3 bg-black/40 text-white"
            >
              <X className="w-4 h-4" />
            </button>
            <img src={previewPhoto} alt="Pratinjau foto ulasan" className="w-full rounded-xl object-contain max-h-[75vh]" />
          </div>
          <div className="modal-backdrop bg-black/70" onClick={() => setPreviewPhoto('')} />
        </div>
      )}
    </div>
  );
};

export default UlasanSection;
