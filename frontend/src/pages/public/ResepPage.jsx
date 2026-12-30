import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Clock, Users, ChefHat, Flame, RotateCcw, UtensilsCrossed } from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import { ImgWithFallback } from '../../components/ui/ContentCard';
import usePublicData from '../../hooks/usePublicData';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { stripHtml } from '../../utils/richText';

const KATEGORI = ['Semua', 'Olahan Sehat', 'Pangan Lokal / Koro Pedang', 'Bebas Bahan Sintetis', 'Masakan Korea Halal'];
const KESULITAN = ['Semua', 'Mudah', 'Sedang', 'Sulit'];

const getDifficultyBadge = (level) => {
  if (level === 'Mudah') return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300';
  if (level === 'Sulit') return 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300';
  return 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300';
};

const ResepPage = () => {
  useDocumentTitle('Resep Halal & Thayyib — Halal Channel');

  const { data: rawData, isLoading } = usePublicData('/public/resep');
  const [keyword, setKeyword] = useState('');
  const [kategori, setKategori] = useState('Semua');
  const [kesulitan, setKesulitan] = useState('Semua');
  const [filtered, setFiltered] = useState([]);

  useEffect(() => {
    let result = rawData;
    if (keyword.trim()) {
      const q = keyword.toLowerCase();
      result = result.filter(
        (r) =>
          r.judulResep?.toLowerCase().includes(q) ||
          r.kategoriResep?.toLowerCase().includes(q) ||
          stripHtml(r.deskripsi).toLowerCase().includes(q)
      );
    }
    if (kategori !== 'Semua') result = result.filter((r) => r.kategoriResep === kategori);
    if (kesulitan !== 'Semua') result = result.filter((r) => r.tingkatKesulitan === kesulitan);
    setFiltered(result);
  }, [rawData, keyword, kategori, kesulitan]);

  const handleReset = () => {
    setKeyword('');
    setKategori('Semua');
    setKesulitan('Semua');
  };

  return (
    <PublicLayout>
      {/* Hero Dapur Halal (Warm Terracotta Cookbook Style) */}
      <section className="catalog-page catalog-page--recipe relative py-16 sm:py-20 px-4 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1600&q=80"
          alt="Resep Halal"
          className="absolute inset-0 w-full h-full object-cover scale-105"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(125deg, rgba(67,20,7,0.92) 0%, rgba(154,52,18,0.82) 55%, rgba(28,25,23,0.9) 100%)',
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-6xl mx-auto flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-2xl space-y-4">
            <span className="badge bg-orange-500 text-white border-0 font-bold px-3.5 py-3 gap-1.5 shadow-md">
              <Flame className="w-3.5 h-3.5" /> Dapur Halal &amp; Cookbook
            </span>
            <h1 className="text-3xl sm:text-5xl font-black text-[#fff7ed] leading-tight tracking-tight">
              Kreasi Resep <span className="text-[#dec684]">Halal &amp; Bergizi</span> di Rumah
            </h1>
            <p className="text-orange-100/90 text-sm sm:text-base leading-relaxed">
              Kumpulan resep autentik Nusantara dan Korea tanpa bahan kritis haram — lengkap dengan takaran bahan, substitusi halal, dan langkah memasak praktis.
            </p>
          </div>

          <div className="w-full lg:w-96 card bg-white/95 dark:bg-[#14231e]/95 backdrop-blur-md border border-orange-200/40 dark:border-[#223831] p-5 rounded-3xl shadow-2xl space-y-3">
            <label className="input input-bordered w-full flex items-center gap-2 rounded-xl bg-orange-50/50 dark:bg-[#1a2d27] border-slate-300 dark:border-[#28443b]">
              <Search className="w-4 h-4 text-orange-600 dark:text-[#dec684]" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Cari nama resep atau bahan..."
                className="grow text-sm bg-transparent outline-none text-slate-900 dark:text-white"
              />
            </label>
            <select
              value={kategori}
              onChange={(e) => setKategori(e.target.value)}
              className="select select-bordered w-full rounded-xl bg-orange-50/50 dark:bg-[#1a2d27] border-slate-300 dark:border-[#28443b] text-xs font-bold text-slate-800 dark:text-white"
            >
              {KATEGORI.map((k) => (
                <option key={k} value={k}>
                  {k === 'Semua' ? 'Semua Kategori Resep' : k}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="catalog-content catalog-content--recipe max-w-7xl mx-auto px-4 py-12">
        {/* Filter bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <p className="text-sm text-slate-600 dark:text-slate-300 font-medium">
            Menampilkan <strong className="text-orange-600 dark:text-orange-400">{isLoading ? '...' : filtered.length}</strong> resep pilihan
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-400 font-semibold flex items-center gap-1">
              <ChefHat className="w-3.5 h-3.5" /> Tingkat Kesulitan:
            </span>
            {KESULITAN.map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setKesulitan(k)}
                className={`btn btn-xs rounded-full border font-bold px-3 py-1.5 h-auto transition ${
                  kesulitan === k
                    ? 'bg-orange-600 border-orange-600 text-white'
                    : 'bg-white dark:bg-[#14231e] border-[#e8dfcf] dark:border-[#223831] text-slate-600 dark:text-slate-300'
                }`}
              >
                {k}
              </button>
            ))}
            {(keyword || kategori !== 'Semua' || kesulitan !== 'Semua') && (
              <button
                type="button"
                onClick={handleReset}
                className="btn btn-xs btn-ghost text-slate-500 gap-1"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            )}
          </div>
        </div>

        {/* Grid Kartu Cookbook */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="skeleton h-96 w-full rounded-3xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="card bg-white dark:bg-[#14231e] border border-[#e8dfcf] dark:border-[#223831] p-12 text-center rounded-3xl">
            <UtensilsCrossed className="w-10 h-10 text-orange-500 mx-auto mb-3 opacity-60" />
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">Resep tidak ditemukan</h3>
            <p className="text-sm text-slate-500 mt-1 mb-4">Coba kata kunci lain atau pilih tingkat kesulitan berbeda.</p>
            <button
              type="button"
              onClick={handleReset}
              className="btn btn-sm bg-orange-600 text-white border-0 rounded-xl mx-auto"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((item) => (
              <Link
                key={item.id}
                to={`/resep/${item.id}`}
                className="card bg-white dark:bg-[#14231e] shadow-md hover:shadow-xl border border-[#e8dfcf] dark:border-[#223831] overflow-hidden group transition-all duration-200 hover:-translate-y-1 rounded-3xl flex flex-col"
              >
                {/* Wrapper relative agar badge tidak ikut tertarik rule daisyUI figure */}
                <div className="relative h-52 overflow-hidden">
                  <figure className="w-full h-full">
                    <ImgWithFallback
                      src={item.foto || item.fotoResep}
                      alt={item.judulResep}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  </figure>
                  {item.kategoriResep && (
                    <span className="absolute top-3 left-3 badge badge-sm h-auto py-1 px-2.5 bg-orange-600 text-white border-0 font-bold shadow-md">
                      {item.kategoriResep}
                    </span>
                  )}
                </div>

                <div className="card-body p-5 flex-1 flex flex-col gap-3">
                  <h3 className="text-lg font-black text-slate-900 dark:text-white leading-snug line-clamp-2 group-hover:text-orange-600 dark:group-hover:text-[#dec684] transition">
                    {item.judulResep}
                  </h3>

                  {item.deskripsi && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {stripHtml(item.deskripsi)}
                    </p>
                  )}

                  {/* 3-Metric Strip Khas Resep */}
                  <div className="grid grid-cols-3 gap-2 py-2.5 px-3 rounded-2xl bg-orange-50/70 dark:bg-[#0f1915] border border-orange-100 dark:border-[#223831] text-center mt-auto">
                    <div>
                      <Clock className="w-3.5 h-3.5 text-orange-600 dark:text-[#dec684] mx-auto mb-0.5" />
                      <p className="text-[11px] font-bold text-slate-800 dark:text-white">
                        {item.waktuMasakMenit ? `${item.waktuMasakMenit} mnt` : '-'}
                      </p>
                    </div>
                    <div className="border-x border-orange-200/60 dark:border-[#223831]">
                      <Users className="w-3.5 h-3.5 text-orange-600 dark:text-[#dec684] mx-auto mb-0.5" />
                      <p className="text-[11px] font-bold text-slate-800 dark:text-white">
                        {item.porsi ? `${item.porsi} porsi` : '-'}
                      </p>
                    </div>
                    <div>
                      <ChefHat className="w-3.5 h-3.5 text-orange-600 dark:text-[#dec684] mx-auto mb-0.5" />
                      <span
                        className={`inline-block text-[10px] font-extrabold px-2 py-0.5 rounded-full ${getDifficultyBadge(
                          item.tingkatKesulitan
                        )}`}
                      >
                        {item.tingkatKesulitan || 'Sedang'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1 text-xs font-bold text-orange-600 dark:text-[#dec684]">
                    <span>100% Bahan Halal</span>
                    <span className="group-hover:translate-x-1 transition-transform">Lihat Resep →</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </PublicLayout>
  );
};

export default ResepPage;
