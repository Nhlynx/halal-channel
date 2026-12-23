import { useState, useEffect, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MessageCircle, Send, Trash2, Loader2, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { fetchKomentar, createKomentar, deleteKomentar } from '../../services/engagementService';

const formatDate = (dateStr) => {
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

const KomentarSection = ({ tipeEntitas, entitasId }) => {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const location = useLocation();

  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isiKomentar, setIsiKomentar] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadComments = useCallback(async () => {
    if (!tipeEntitas || !entitasId) return;
    setLoading(true);
    try {
      const res = await fetchKomentar(tipeEntitas, entitasId);
      setComments(res.data || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [tipeEntitas, entitasId]);

  useEffect(() => {
    loadComments();
  }, [loadComments]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = isiKomentar.trim();
    if (trimmed.length < 5 || trimmed.length > 500) {
      toast.error('Komentar wajib diisi antara 5 hingga 500 karakter.');
      return;
    }

    setSubmitting(true);
    try {
      await createKomentar({
        tipeEntitas,
        entitasId,
        isiKomentar: trimmed,
        currentUser: user,
      });
      toast.success('Komentar berhasil dikirim.');
      setIsiKomentar('');
      loadComments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal mengirim komentar.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Yakin ingin menghapus komentar ini?')) return;
    try {
      await deleteKomentar(id);
      toast.success('Komentar berhasil dihapus.');
      loadComments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menghapus komentar.');
    }
  };

  return (
    <div className="card bg-white dark:bg-[#14231e] shadow-sm border border-[#e8dfcf] dark:border-[#223831] p-6 sm:p-8 rounded-2xl space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <MessageCircle className="w-6 h-6 text-[#1b6a54] dark:text-[#dec684]" />
          <h2 className="text-xl font-black text-slate-900 dark:text-white">
            Komentar &amp; Diskusi ({comments.length})
          </h2>
        </div>
      </div>

      {/* Form Input atau Guest Prompt */}
      {!isAuthenticated ? (
        <div className="alert bg-base-200 dark:bg-[#1a2d27] border border-slate-200 dark:border-[#28443b] rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
            Masuk dengan akun Anda untuk menulis ulasan, berdiskusi, atau menyimpan favorit.
          </span>
          <Link
            to={`/login?redirect=${encodeURIComponent(location.pathname)}`}
            className="btn btn-primary btn-sm bg-[#1b6a54] hover:bg-[#145241] border-0 text-white rounded-xl flex-shrink-0"
          >
            Masuk untuk Berdiskusi
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3">
          <textarea
            rows={3}
            maxLength={500}
            value={isiKomentar}
            onChange={(e) => setIsiKomentar(e.target.value)}
            placeholder={
              isAdmin
                ? 'Tulis balasan atau klarifikasi resmi sebagai Admin (min. 5 karakter)...'
                : 'Tulis pertanyaan atau tanggapan Anda seputar materi ini (min. 5 karakter)...'
            }
            className="textarea textarea-bordered w-full rounded-xl bg-[#f9f6ef]/40 dark:bg-[#1a2d27] text-slate-900 dark:text-white border-slate-300 dark:border-[#28443b]"
          />
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">{isiKomentar.length} / 500 karakter</span>
            <button
              type="submit"
              disabled={submitting || isiKomentar.trim().length < 5}
              className="btn btn-sm bg-[#1b6a54] hover:bg-[#145241] text-white border-0 rounded-xl px-5 gap-2"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>Kirim Komentar</span>
            </button>
          </div>
        </form>
      )}

      {/* Daftar Komentar */}
      {loading ? (
        <div className="space-y-3 animate-pulse">
          <div className="skeleton h-16 w-full rounded-2xl" />
          <div className="skeleton h-16 w-full rounded-2xl" />
        </div>
      ) : comments.length === 0 ? (
        <p className="text-sm text-slate-400 text-center py-6">
          Belum ada diskusi. Mulai percakapan pertama di bawah konten ini!
        </p>
      ) : (
        <div className="space-y-3">
          {comments.map((c) => {
            const authorIsAdmin = c.user?.role?.namaRole === 'Admin';
            const canDelete = isAuthenticated && (c.user?.id === user?.id || isAdmin);
            return (
              <div
                key={c.id}
                className="card bg-base-200/60 dark:bg-[#0f1915] p-4 rounded-2xl border border-slate-200/70 dark:border-[#223831]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="avatar placeholder">
                      <div
                        className={`rounded-full w-9 h-9 flex items-center justify-center font-bold text-xs ${
                          authorIsAdmin ? 'bg-[#1b6a54] text-[#dec684]' : 'bg-slate-600 text-white'
                        }`}
                      >
                        <span>{c.user?.namaLengkap?.charAt(0)?.toUpperCase() || 'U'}</span>
                      </div>
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-sm text-slate-900 dark:text-white">
                          {c.user?.namaLengkap || 'Pengguna'}
                        </span>
                        {authorIsAdmin && (
                          <span className="badge badge-success badge-sm text-white font-bold gap-1">
                            <ShieldCheck className="w-3 h-3" /> Admin
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-slate-400">{formatDate(c.createdAt)}</span>
                    </div>
                  </div>

                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => handleDelete(c.id)}
                      className="btn btn-xs btn-ghost text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                      title="Hapus komentar"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <p className="text-sm text-slate-700 dark:text-slate-200 mt-3 leading-relaxed">
                  {c.isiKomentar}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default KomentarSection;
