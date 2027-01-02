import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, BookOpen, Clock, Globe, ArrowRight, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import { ImgWithFallback } from '../../components/ui/ContentCard';
import usePublicData from '../../hooks/usePublicData';
import useDocumentTitle from '../../hooks/useDocumentTitle';

const KATEGORI = ['Semua', 'Sains Pangan', 'Edukasi Halal', 'Survival Guide', 'Travel Halal', 'Pangan Lokal'];

const formatDateShort = (dateStr) => {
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

const PAGE_SIZE = 9;

const ArtikelPage = () => {
  useDocumentTitle('Artikel & Sains Pangan — Halal Channel');

  const [keyword, setKeyword] = useState('');
  const [debouncedKeyword, setDebouncedKeyword] = useState('');
  const [kategori, setKategori] = useState('Semua');
  const [page, setPage] = useState(1);

  // Debounce pencarian agar tidak memanggil API setiap ketikan
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedKeyword(keyword.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(handler);
  }, [keyword]);

  const { data: articles, pagination, isLoading } = usePublicData('/public/edukasi', {
    page,
    limit: PAGE_SIZE,
    ...(debouncedKeyword ? { q: debouncedKeyword } : {}),
    ...(kategori !== 'Semua' ? { kategori } : {}),
  });

  const featured = articles.length > 0 ? articles[0] : null;
  const restArticles = articles.length > 1 ? articles.slice(1) : [];

  return (
    <PublicLayout>
      {/* Hero Editorial Sains Pangan (Scholarly Navy-Emerald Journal) */}
      <section className="catalog-page catalog-page--article relative py-16 sm:py-20 px-4 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1532094349884-543559c3661a?w=1600&q=80"
          alt="Sains Pangan & Edukasi"
          className="absolute inset-0 w-full h-full object-cover scale-105"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(135deg, rgba(15,23,42,0.94) 0%, rgba(30,58,95,0.88) 55%, rgba(27,106,84,0.85) 100%)',
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-5xl mx-auto text-center space-y-5">
          <span className="badge bg-sky-400/20 text-sky-200 border border-sky-300/30 font-bold px-4 py-3 gap-1.5 backdrop-blur-sm">
            <BookOpen className="w-3.5 h-3.5" /> Jurnal &amp; Literasi Sains Pangan
          </span>
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
            Edukasi Halal <span className="text-[#dec684]">Berbasis Riset</span> &amp; Fakta
          </h1>
          <p className="text-slate-200/90 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            Kupas tuntas titik kritis bahan baku, mikrobiologi pangan, regulasi sertifikasi BPJPH, serta panduan konsumsi thayyib sehari-hari.
          </p>

          <div className="max-w-xl mx-auto pt-2">
            <label className="input input-bordered w-full flex items-center gap-2 rounded-2xl bg-white/95 dark:bg-[#14231e]/95 border-0 shadow-2xl h-12 px-4">
              <Search className="w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Cari topik, judul artikel, atau sumber..."
                className="grow text-sm bg-transparent outline-none text-slate-900 dark:text-white"
              />
            </label>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="catalog-content catalog-content--article max-w-7xl mx-auto px-4 py-12">
        {/* Category Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-slate-200 dark:border-emerald-900/40">
          <div className="flex flex-wrap gap-2">
            {KATEGORI.map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setKategori(k);
                  setPage(1);
                }}
                className={`btn btn-sm rounded-xl font-bold border transition ${
                  kategori === k
                    ? 'bg-slate-900 dark:bg-[#dec684] text-white dark:text-slate-950 border-transparent'
                    : 'bg-white dark:bg-[#14231e] border-slate-200 dark:border-[#223831] text-slate-600 dark:text-slate-300'
                }`}
              >
                {k}
              </button>
            ))}
          </div>

          {(keyword || kategori !== 'Semua') && (
            <button
              type="button"
              onClick={() => {
                setKeyword('');
                setDebouncedKeyword('');
                setKategori('Semua');
                setPage(1);
              }}
              className="btn btn-sm btn-ghost text-slate-500 gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          )}
        </div>

        {isLoading ? (
          <div className="space-y-6">
            <div className="skeleton h-80 w-full rounded-3xl" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="skeleton h-72 w-full rounded-2xl" />
              <div className="skeleton h-72 w-full rounded-2xl" />
              <div className="skeleton h-72 w-full rounded-2xl" />
            </div>
          </div>
        ) : !featured ? (
          <div className="card bg-white dark:bg-[#14231e] border border-slate-200 dark:border-[#223831] p-12 text-center rounded-3xl">
            <BookOpen className="w-10 h-10 text-sky-600 mx-auto mb-3 opacity-60" />
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">Artikel tidak ditemukan</h3>
            <p className="text-sm text-slate-500 mt-1">Coba kata kunci atau pilih kategori edukasi lain.</p>
          </div>
        ) : (
          <div className="space-y-10">
            {/* Artikel Utama (Featured Magazine Spotlight) */}
            <Link
              to={`/artikel/${featured.id}`}
              className="grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden bg-white dark:bg-[#14231e] border border-slate-200 dark:border-[#223831] shadow-lg hover:shadow-2xl transition group"
            >
              <div className="lg:col-span-7 relative h-72 lg:h-auto overflow-hidden">
                <ImgWithFallback
                  src={featured.foto}
                  alt={featured.judul}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="lg:col-span-5 p-7 sm:p-10 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="badge bg-[#1b6a54] text-white border-0 font-bold">
                      Sorotan Utama
                    </span>
                    <span className="badge badge-outline border-sky-500/40 text-sky-700 dark:text-sky-300 font-semibold">
                      {featured.kategori}
                    </span>
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white leading-tight group-hover:text-[#1b6a54] dark:group-hover:text-[#dec684] transition">
                    {featured.judul}
                  </h2>

                  {featured.ringkasan && (
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-4">
                      {featured.ringkasan}
                    </p>
                  )}
                </div>

                <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-emerald-900/30">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-1.5 font-semibold truncate max-w-[220px]">
                      <Globe className="w-3.5 h-3.5 text-[#1b6a54] dark:text-[#dec684] flex-shrink-0" />
                      {featured.sumber || featured.penulis || 'Tim Halal Channel'}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {featured.waktuBaca || '5 menit'}
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-2 text-sm font-black text-[#1b6a54] dark:text-[#dec684]">
                    Baca Artikel Lengkap <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </div>
            </Link>

            {/* Daftar Artikel Lainnya (Grid Jurnal 3 Kolom) */}
            {restArticles.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {restArticles.map((item) => (
                  <Link
                    key={item.id}
                    to={`/artikel/${item.id}`}
                    className="card bg-white dark:bg-[#14231e] border border-slate-200 dark:border-[#223831] shadow-sm hover:shadow-xl overflow-hidden group transition-all duration-200 hover:-translate-y-1 rounded-2xl flex flex-col"
                  >
                    <div className="relative h-48 overflow-hidden">
                      <figure className="w-full h-full">
                        <ImgWithFallback
                          src={item.foto}
                          alt={item.judul}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </figure>
                      {item.kategori && (
                        <span className="absolute top-3 left-3 badge badge-sm h-auto py-1 px-2.5 bg-slate-900/85 text-white border-0 font-bold backdrop-blur-sm">
                          {item.kategori}
                        </span>
                      )}
                    </div>

                    <div className="card-body p-5 flex-1 flex flex-col gap-2.5">
                      <span className="text-[11px] font-bold text-slate-400">
                        {formatDateShort(item.createdAt)} • {item.waktuBaca || '5 menit'}
                      </span>
                      <h3 className="text-base font-black text-slate-900 dark:text-white leading-snug line-clamp-2 group-hover:text-[#1b6a54] dark:group-hover:text-[#dec684] transition">
                        {item.judul}
                      </h3>
                      {item.ringkasan && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 leading-relaxed">
                          {item.ringkasan}
                        </p>
                      )}
                      <div className="mt-auto pt-3 border-t border-slate-100 dark:border-emerald-900/30 flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 font-medium truncate max-w-[180px]">
                          <Globe className="w-3.5 h-3.5 text-[#1b6a54] dark:text-[#dec684] flex-shrink-0" />
                          {item.sumber || item.penulis || '-'}
                        </span>
                        <ArrowRight className="w-4 h-4 text-[#1b6a54] dark:text-[#dec684] flex-shrink-0 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {/* Pagination server-side */}
            {pagination && pagination.totalPages > 1 && (
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="btn btn-sm rounded-xl border-slate-200 dark:border-[#223831] gap-1"
                >
                  <ChevronLeft className="w-4 h-4" /> Sebelumnya
                </button>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Halaman {pagination.currentPage} dari {pagination.totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="btn btn-sm rounded-xl border-slate-200 dark:border-[#223831] gap-1"
                >
                  Berikutnya <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}
      </section>
    </PublicLayout>
  );
};

export default ArtikelPage;
