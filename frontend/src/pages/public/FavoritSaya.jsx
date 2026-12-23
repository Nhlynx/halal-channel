import { useState, useEffect, useCallback } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Heart, Trash2, ExternalLink, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import PublicLayout from '../../layouts/PublicLayout';
import { ImgWithFallback } from '../../components/ui/ContentCard';
import { useAuth } from '../../context/AuthContext';
import { fetchMyFavorit, toggleFavoritItem } from '../../services/engagementService';
import useDocumentTitle from '../../hooks/useDocumentTitle';

const TABS = [
  { key: 'Semua', label: 'Semua' },
  { key: 'Edukasi', label: 'Edukasi' },
  { key: 'Resep', label: 'Resep' },
  { key: 'Restoran', label: 'Kuliner' },
  { key: 'Wisata', label: 'Wisata' },
];

const FavoritSaya = () => {
  useDocumentTitle('Favorit Saya — Halal Channel');
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState('Semua');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadFavorites = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await fetchMyFavorit(activeTab, user);
      setItems(res.data || []);
    } catch {
      toast.error('Gagal memuat daftar favorit.');
    } finally {
      setLoading(false);
    }
  }, [activeTab, user]);

  useEffect(() => {
    if (isAuthenticated) {
      loadFavorites();
    }
  }, [isAuthenticated, loadFavorites]);

  if (!authLoading && !isAuthenticated) {
    return <Navigate to="/login?redirect=/favorit" replace />;
  }

  const handleRemove = async (fav) => {
    try {
      await toggleFavoritItem({
        tipeEntitas: fav.tipeEntitas,
        entitasId: fav.entitasId,
        currentUser: user,
      });
      setItems((prev) => prev.filter((item) => item.id !== fav.id));
      toast.success('Dihapus dari Favorit Saya.');
    } catch {
      toast.error('Gagal menghapus favorit.');
    }
  };

  return (
    <PublicLayout>
      <section className="max-w-7xl mx-auto px-4 py-10 min-h-[65vh]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <span className="badge bg-[#1b6a54]/10 text-[#1b6a54] dark:text-[#dec684] border-0 font-bold mb-2">
              Koleksi Pribadi
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white flex items-center gap-2.5">
              <Heart className="w-7 h-7 text-rose-500 fill-rose-500" />
              <span>Favorit Saya</span>
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Daftar artikel, resep, restoran halal, dan destinasi wisata ramah Muslim yang Anda simpan.
            </p>
          </div>
        </div>

        {/* Tabs Filter (daisyUI tabs-box) */}
        <div className="tabs tabs-box bg-base-200 dark:bg-[#14231e] p-1.5 rounded-2xl inline-flex flex-wrap gap-1 mb-8">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setActiveTab(t.key)}
              className={`tab rounded-xl font-bold px-4 ${
                activeTab === t.key
                  ? 'tab-active bg-[#1b6a54] text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {loading || authLoading ? (
          <div className="py-20 text-center">
            <Loader2 className="w-10 h-10 animate-spin mx-auto text-[#1b6a54]" />
          </div>
        ) : items.length === 0 ? (
          <div className="card bg-white dark:bg-[#14231e] border border-[#e8dfcf] dark:border-[#223831] p-12 text-center rounded-2xl">
            <Heart className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">
              Belum Ada Konten Favorit
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 mb-5">
              Jelajahi direktori kuliner, wisata, resep, atau artikel dan klik tombol Simpan Favorit.
            </p>
            <Link
              to="/direktori"
              className="btn btn-sm bg-[#1b6a54] hover:bg-[#145241] text-white border-0 rounded-xl mx-auto"
            >
              Jelajahi Direktori Halal
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {items.map((fav) => (
              <div
                key={fav.id}
                className="card bg-white dark:bg-[#14231e] shadow-md border border-[#e8dfcf] dark:border-[#223831] overflow-hidden rounded-2xl"
              >
                <figure className="relative h-44 overflow-hidden">
                  <ImgWithFallback
                    src={fav.detail?.foto}
                    alt={fav.detail?.judul || 'Konten Favorit'}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3 left-3 badge badge-sm bg-[#1b6a54] text-white border-0 font-bold">
                    {fav.tipeEntitas}
                  </span>
                </figure>
                <div className="card-body p-4 gap-2">
                  <p className="text-xs font-bold text-[#a08145] dark:text-[#dec684] truncate">
                    {fav.detail?.subjudul}
                  </p>
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm line-clamp-2">
                    {fav.detail?.judul || 'Konten Tersimpan'}
                  </h3>

                  <div className="flex items-center justify-between gap-2 mt-auto pt-3 border-t border-slate-100 dark:border-emerald-900/30">
                    <Link
                      to={fav.detail?.linkTo || '/'}
                      className="btn btn-xs bg-[#1b6a54] text-white border-0 rounded-lg gap-1"
                    >
                      <ExternalLink className="w-3 h-3" /> Buka
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleRemove(fav)}
                      className="btn btn-xs btn-ghost text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Hapus
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </PublicLayout>
  );
};

export default FavoritSaya;
