import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import api from '../../services/api';

/** Hook fetch detail item berdasarkan endpoint */
export const useDetailFetch = (endpoint) => {
  const [item, setItem] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;
    setIsLoading(true);
    setError(null);

    api
      .get(endpoint)
      .then((res) => {
        if (!ignore) {
          if (res.data?.success && res.data?.data) {
            setItem(res.data.data);
          } else {
            setError(res.data?.message || 'Konten tidak ditemukan.');
          }
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(err.response?.data?.message || 'Konten tidak ditemukan atau gagal dimuat.');
        }
      })
      .finally(() => {
        if (!ignore) setIsLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [endpoint]);

  return { item, isLoading, error };
};

/** Skeleton loading halaman detail */
export const DetailSkeleton = () => (
  <PublicLayout>
    <div className="public-detail public-detail-skeleton max-w-5xl mx-auto px-4 py-10 space-y-6 animate-pulse">
      <div className="skeleton h-6 w-36 rounded-lg" />
      <div className="skeleton h-72 sm:h-96 w-full rounded-2xl" />
      <div className="skeleton h-8 w-3/4 rounded-lg" />
      <div className="skeleton h-4 w-1/2 rounded-lg" />
      <div className="space-y-3 pt-4">
        <div className="skeleton h-4 w-full rounded" />
        <div className="skeleton h-4 w-full rounded" />
        <div className="skeleton h-4 w-5/6 rounded" />
      </div>
    </div>
  </PublicLayout>
);

/** Tampilan 404 / error halaman detail */
export const DetailNotFound = ({ message, backTo = '/', backLabel = 'Kembali ke Beranda' }) => (
  <PublicLayout>
    <div className="max-w-xl mx-auto px-4 py-24 text-center">
      <div className="w-16 h-16 rounded-full bg-rose-100 dark:bg-rose-900/30 text-rose-500 flex items-center justify-center mx-auto mb-4">
        <AlertCircle className="w-8 h-8" />
      </div>
      <h1 className="text-2xl font-black text-slate-900 dark:text-white mb-2">Konten Tidak Ditemukan</h1>
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">{message}</p>
      <Link to={backTo} className="btn bg-[#1b6a54] hover:bg-[#155442] text-white border-0 rounded-xl gap-2">
        <ArrowLeft className="w-4 h-4" /> {backLabel}
      </Link>
    </div>
  </PublicLayout>
);

/** Breadcrumb / tombol kembali */
export const DetailBreadcrumb = ({ parentTo, parentLabel, currentLabel, dark = false }) => (
  <div className={`flex flex-wrap items-center gap-2 text-xs sm:text-sm font-medium mb-6 ${dark ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'}`}>
    <Link to="/" className="hover:text-[#1b6a54] dark:hover:text-[#dec684] transition">Beranda</Link>
    <span>/</span>
    <Link to={parentTo} className="hover:text-[#1b6a54] dark:hover:text-[#dec684] transition">{parentLabel}</Link>
    <span>/</span>
    <span className={`truncate max-w-[240px] sm:max-w-md font-semibold ${dark ? 'text-white' : 'text-slate-800 dark:text-slate-200'}`}>
      {currentLabel}
    </span>
  </div>
);

/** Format tanggal lokal Indonesia */
export const formatTanggalID = (dateStr) => {
  if (!dateStr) return '-';
  try {
    return new Date(dateStr).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return '-';
  }
};
