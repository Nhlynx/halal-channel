import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Heart } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { checkFavoritStatus, toggleFavoritItem } from '../../services/engagementService';

const FavoritButton = ({ tipeEntitas, entitasId, detail = null, className = '' }) => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isFavorited, setIsFavorited] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let ignore = false;
    if (!isAuthenticated || !entitasId) {
      setIsFavorited(false);
      return;
    }

    checkFavoritStatus(tipeEntitas, entitasId, user).then((status) => {
      if (!ignore) setIsFavorited(status);
    });

    return () => {
      ignore = true;
    };
  }, [tipeEntitas, entitasId, user, isAuthenticated]);

  const handleClick = async () => {
    if (!isAuthenticated) {
      toast('Silakan masuk terlebih dahulu untuk menyimpan favorit.', { icon: '🔒' });
      navigate(`/login?redirect=${encodeURIComponent(location.pathname)}`);
      return;
    }
    if (busy) return;

    const prev = isFavorited;
    // Optimistic UI update
    setIsFavorited(!prev);
    setBusy(true);

    try {
      const res = await toggleFavoritItem({
        tipeEntitas,
        entitasId,
        currentUser: user,
        detail,
      });
      if (res?.data?.isFavorited !== undefined) {
        setIsFavorited(res.data.isFavorited);
      }
      toast.success(
        !prev ? 'Berhasil disimpan ke Favorit Saya!' : 'Dihapus dari daftar Favorit.'
      );
    } catch (err) {
      setIsFavorited(prev);
      toast.error(err.response?.data?.message || 'Gagal memperbarui favorit.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={busy}
      className={`btn btn-sm rounded-xl gap-1.5 transition ${
        isFavorited
          ? 'btn-primary bg-[#1b6a54] hover:bg-[#145241] border-[#1b6a54] text-white'
          : 'btn-outline border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-[#1b6a54] hover:text-white hover:border-[#1b6a54]'
      } ${className}`}
    >
      <Heart className={`w-4 h-4 ${isFavorited ? 'fill-current' : ''}`} />
      <span>{isFavorited ? 'Tersimpan' : 'Simpan Favorit'}</span>
    </button>
  );
};

export default FavoritButton;
