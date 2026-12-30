import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Clock,
  Users,
  ChefHat,
  CheckSquare,
  Square,
  Flame,
  ListOrdered,
} from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import { ImgWithFallback, ResepCard } from '../../components/ui/ContentCard';
import FavoritButton from '../../components/engagement/FavoritButton';
import KomentarSection from '../../components/engagement/KomentarSection';
import RichTextDisplay from '../../components/admin/RichTextDisplay';
import usePublicData from '../../hooks/usePublicData';
import {
  useDetailFetch,
  DetailSkeleton,
  DetailNotFound,
  DetailBreadcrumb,
} from './DetailCommon';

const ResepDetailPage = () => {
  const { id } = useParams();
  const { item, isLoading, error } = useDetailFetch(`/public/resep/${id}`);
  const { data: allResep } = usePublicData('/public/resep');
  const [checkedBahan, setCheckedBahan] = useState({});

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setCheckedBahan({});
    if (item?.judulResep) {
      document.title = `${item.judulResep} — Resep Halal`;
    }
  }, [id, item]);

  if (isLoading) return <DetailSkeleton />;
  if (error || !item) {
    return (
      <DetailNotFound
        message={error || 'Resep halal yang Anda cari tidak ditemukan.'}
        backTo="/resep"
        backLabel="Kembali ke Daftar Resep"
      />
    );
  }

  const related = allResep.filter((r) => r.id !== item.id).slice(0, 3);

  // Normalisasi bahan: pakai array `bahan` jika ada, jika tidak pecah `bahanBahan` per baris
  const bahanList =
    Array.isArray(item.bahan) && item.bahan.length > 0
      ? item.bahan.map((b) => (b.takaran ? `${b.takaran} ${b.nama}` : b.nama))
      : (item.bahanBahan || '')
          .split(/\n+/)
          .map((s) => s.trim())
          .filter(Boolean);

  // Normalisasi langkah: pakai array `langkah` jika ada, jika tidak pecah `instruksi` per baris
  const langkahList =
    Array.isArray(item.langkah) && item.langkah.length > 0
      ? item.langkah.map((l) => l.text)
      : (item.instruksi || '')
          .split(/\n+/)
          .map((s) => s.replace(/^\d+\.\s*/, '').trim())
          .filter(Boolean);

  const toggleBahan = (idx) => {
    setCheckedBahan((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <PublicLayout>
      <section className="public-detail public-detail--resep bg-[#f9f6ef]/50 dark:bg-[#0b1410] py-8 sm:py-12">
        <div className="public-detail-container max-w-6xl mx-auto px-4">
          <DetailBreadcrumb
            parentTo="/resep"
            parentLabel="Resep Halal"
            currentLabel={item.judulResep}
          />

          {/* Header Resep */}
          <div className="card lg:card-side bg-white dark:bg-[#14231e] shadow-lg border border-slate-200 dark:border-emerald-900/40 overflow-hidden rounded-2xl mb-8">
            <figure className="lg:w-5/12 h-72 sm:h-96 lg:h-auto overflow-hidden">
              <ImgWithFallback
                src={item.foto || item.fotoResep}
                alt={item.judulResep}
                className="w-full h-full object-cover"
              />
            </figure>

            <div className="card-body lg:w-7/12 p-6 sm:p-8 justify-center gap-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  {item.kategoriResep && (
                    <span className="badge bg-orange-500 text-white border-0 font-bold px-3 py-3">
                      {item.kategoriResep}
                    </span>
                  )}
                  <span className="badge bg-emerald-100 dark:bg-emerald-900/40 text-[#1b6a54] dark:text-[#dec684] border-0 font-bold px-3 py-3">
                    100% Bahan Halal
                  </span>
                </div>
                <FavoritButton tipeEntitas="Resep" entitasId={item.id} />
              </div>

              <h1 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white leading-tight">
                {item.judulResep}
              </h1>

              {item.deskripsi && (
                <RichTextDisplay content={item.deskripsi} className="text-slate-600 dark:text-slate-300 text-base" />
              )}

              {/* Quick Stats */}
              <div className="grid grid-cols-3 gap-3 pt-2">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0f1915] border border-slate-200 dark:border-emerald-900/40 text-center">
                  <Clock className="w-5 h-5 text-[#1b6a54] dark:text-[#dec684] mx-auto mb-1" />
                  <p className="text-xs text-slate-400">Waktu Masak</p>
                  <p className="font-bold text-sm text-slate-900 dark:text-white">
                    {item.waktuMasakMenit ? `${item.waktuMasakMenit} Menit` : '-'}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0f1915] border border-slate-200 dark:border-emerald-900/40 text-center">
                  <Users className="w-5 h-5 text-[#1b6a54] dark:text-[#dec684] mx-auto mb-1" />
                  <p className="text-xs text-slate-400">Porsi</p>
                  <p className="font-bold text-sm text-slate-900 dark:text-white">
                    {item.porsi ? `${item.porsi} Porsi` : '-'}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0f1915] border border-slate-200 dark:border-emerald-900/40 text-center">
                  <ChefHat className="w-5 h-5 text-[#1b6a54] dark:text-[#dec684] mx-auto mb-1" />
                  <p className="text-xs text-slate-400">Kesulitan</p>
                  <p className="font-bold text-sm text-slate-900 dark:text-white">
                    {item.tingkatKesulitan || 'Sedang'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Isi Resep: 2 Kolom (Bahan & Langkah) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Kolom Kiri: Bahan-bahan */}
            <div className="lg:col-span-5">
              <div className="card bg-white dark:bg-[#14231e] shadow-sm border border-slate-200 dark:border-emerald-900/40 p-6 rounded-2xl lg:sticky lg:top-24">
                <h2 className="text-xl font-black text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                  <Flame className="w-5 h-5 text-orange-500" />
                  Bahan-Bahan
                </h2>
                {bahanList.length > 0 ? (
                  <ul className="space-y-2.5">
                    {bahanList.map((b, idx) => {
                      const done = Boolean(checkedBahan[idx]);
                      return (
                        <li key={idx}>
                          <button
                            type="button"
                            onClick={() => toggleBahan(idx)}
                            className={`w-full text-left flex items-start gap-3 p-2.5 rounded-xl transition ${
                              done
                                ? 'bg-emerald-50/70 dark:bg-emerald-900/20 text-slate-400 line-through'
                                : 'hover:bg-slate-50 dark:hover:bg-[#0f1915] text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            {done ? (
                              <CheckSquare className="w-5 h-5 text-[#1b6a54] dark:text-[#dec684] flex-shrink-0 mt-0.5" />
                            ) : (
                              <Square className="w-5 h-5 text-slate-300 dark:text-slate-600 flex-shrink-0 mt-0.5" />
                            )}
                            <span className="text-sm font-medium">{b}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="text-sm text-slate-400">Daftar bahan belum tersedia.</p>
                )}
              </div>
            </div>

            {/* Kolom Kanan: Langkah Memasak */}
            <div className="lg:col-span-7 space-y-6">
              <div className="card bg-white dark:bg-[#14231e] shadow-sm border border-slate-200 dark:border-emerald-900/40 p-6 sm:p-8 rounded-2xl">
                <h2 className="text-xl font-black text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                  <ListOrdered className="w-5 h-5 text-[#1b6a54] dark:text-[#dec684]" />
                  Langkah Memasak
                </h2>
                {langkahList.length > 0 ? (
                  <ol className="space-y-5">
                    {langkahList.map((step, idx) => (
                      <li key={idx} className="flex items-start gap-4">
                        <span className="w-8 h-8 rounded-full bg-[#1b6a54] text-white font-black text-sm flex items-center justify-center flex-shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <RichTextDisplay
                          content={step}
                          className="text-slate-700 dark:text-slate-200 text-base pt-1"
                        />
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="text-sm text-slate-400">Langkah memasak belum tersedia.</p>
                )}
              </div>

              <div>
                <Link
                  to="/resep"
                  className="btn btn-outline border-[#1b6a54] text-[#1b6a54] dark:border-[#dec684] dark:text-[#dec684] hover:bg-[#1b6a54] hover:text-white rounded-xl gap-2"
                >
                  <ArrowLeft className="w-4 h-4" /> Semua Resep Halal
                </Link>
              </div>
            </div>
          </div>

          {/* Kolom Komentar & Diskusi */}
          <div className="mt-8">
            <KomentarSection tipeEntitas="Resep" entitasId={item.id} />
          </div>
        </div>
      </section>

      {/* Resep Terkait */}
      {related.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-12 border-t border-slate-200 dark:border-emerald-900/30">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mb-6">
            Resep Halal Lainnya
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {related.map((r) => (
              <ResepCard key={r.id} item={r} />
            ))}
          </div>
        </section>
      )}
    </PublicLayout>
  );
};

export default ResepDetailPage;
