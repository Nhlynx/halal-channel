import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Clock, Globe, Calendar, BookOpen, Share2 } from 'lucide-react';
import toast from 'react-hot-toast';
import PublicLayout from '../../layouts/PublicLayout';
import { ImgWithFallback, ArtikelCard } from '../../components/ui/ContentCard';
import FavoritButton from '../../components/engagement/FavoritButton';
import KomentarSection from '../../components/engagement/KomentarSection';
import RichTextDisplay from '../../components/admin/RichTextDisplay';
import usePublicData from '../../hooks/usePublicData';
import {
  useDetailFetch,
  DetailSkeleton,
  DetailNotFound,
  DetailBreadcrumb,
  formatTanggalID,
} from './DetailCommon';

const ArtikelDetailPage = () => {
  const { id } = useParams();
  const { item, isLoading, error } = useDetailFetch(`/public/edukasi/${id}`);
  const { data: allArticles } = usePublicData('/public/edukasi', { limit: 3, excludeId: id });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (item?.judul) {
      document.title = `${item.judul} — Halal Channel`;
    }
  }, [id, item]);

  if (isLoading) return <DetailSkeleton />;
  if (error || !item) {
    return (
      <DetailNotFound
        message={error || 'Artikel edukasi yang Anda cari tidak tersedia.'}
        backTo="/artikel"
        backLabel="Kembali ke Daftar Artikel"
      />
    );
  }

  const related = allArticles.filter((a) => a.id !== item.id).slice(0, 3);

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    toast.success('Tautan artikel disalin!');
  };

  return (
    <PublicLayout>
      <article className="public-detail public-detail--article bg-[#f9f6ef]/40 dark:bg-[#0b1410] py-8 sm:py-12">
        <div className="public-detail-container max-w-4xl mx-auto px-4">
          <DetailBreadcrumb
            parentTo="/artikel"
            parentLabel="Artikel & Edukasi"
            currentLabel={item.judul}
          />

          {/* Header Artikel */}
          <header className="mb-8">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className="badge bg-[#1b6a54] text-white border-0 font-bold px-3 py-3">
                {item.kategori || 'Sains Pangan'}
              </span>
              <span className="badge badge-outline border-[#a08145]/50 text-[#a08145] dark:text-[#dec684] font-semibold gap-1">
                <BookOpen className="w-3 h-3" /> {item.waktuBaca || '5 menit baca'}
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white leading-tight tracking-tight mb-5">
              {item.judul}
            </h1>

            <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-slate-200 dark:border-emerald-900/40">
              <div className="flex flex-wrap items-center gap-5 text-sm text-slate-600 dark:text-slate-300">
                <span className="flex items-center gap-2 font-semibold">
                  <Globe className="w-4 h-4 text-[#1b6a54] dark:text-[#dec684] flex-shrink-0" />
                  <span>
                    Sumber:{' '}
                    {/^https?:\/\//i.test(item.sumber || item.penulis || '') ? (
                      <a
                        href={item.sumber || item.penulis}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#1b6a54] dark:text-[#dec684] underline break-all"
                      >
                        {item.sumber || item.penulis}
                      </a>
                    ) : (
                      item.sumber || item.penulis || 'Tim Halal Channel'
                    )}
                  </span>
                </span>
                <span className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                  <Calendar className="w-4 h-4 text-[#1b6a54] dark:text-[#dec684]" />
                  {formatTanggalID(item.createdAt)}
                </span>
                <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                  <Clock className="w-4 h-4 text-[#1b6a54] dark:text-[#dec684]" />
                  {item.waktuBaca || '5 menit'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <FavoritButton tipeEntitas="Edukasi" entitasId={item.id} />
                <button
                  onClick={handleShare}
                  className="btn btn-sm btn-ghost border border-slate-200 dark:border-slate-700 rounded-xl gap-1.5"
                >
                  <Share2 className="w-4 h-4" /> Bagikan
                </button>
              </div>
            </div>
          </header>

          {/* Gambar Utama */}
          <figure className="rounded-2xl overflow-hidden shadow-lg border border-slate-200 dark:border-emerald-900/40 mb-8 bg-white dark:bg-[#14231e]">
            <ImgWithFallback
              src={item.foto}
              alt={item.judul}
              className="w-full max-h-[480px] object-cover"
            />
          </figure>

          {/* Ringkasan / Excerpt */}
          {item.ringkasan && (
            <div className="mb-8 p-5 sm:p-6 rounded-2xl bg-[#1b6a54]/10 dark:bg-[#1b6a54]/20 border-l-4 border-[#1b6a54] dark:border-[#dec684]">
              <p className="text-xs font-bold uppercase tracking-wider text-[#1b6a54] dark:text-[#dec684] mb-1.5">
                Ringkasan Artikel
              </p>
              <p className="text-base sm:text-lg font-medium text-slate-800 dark:text-slate-100 leading-relaxed">
                {item.ringkasan}
              </p>
            </div>
          )}

          {/* Isi Konten Utama */}
          <div className="card bg-white dark:bg-[#14231e] shadow-sm border border-slate-200/80 dark:border-emerald-900/30 p-6 sm:p-10 rounded-2xl">
            <div className="text-slate-700 dark:text-slate-200 text-base sm:text-lg leading-relaxed">
              {item.isiKonten ? (
                <RichTextDisplay content={item.isiKonten} />
              ) : (
                <p className="text-slate-400 italic">Konten artikel belum tersedia.</p>
              )}
            </div>
          </div>

          {/* Kolom Komentar & Diskusi */}
          <div className="mt-8">
            <KomentarSection tipeEntitas="Edukasi" entitasId={item.id} />
          </div>

          {/* Tombol Kembali */}
          <div className="mt-8 flex items-center justify-between">
            <Link
              to="/artikel"
              className="btn btn-outline border-[#1b6a54] text-[#1b6a54] dark:border-[#dec684] dark:text-[#dec684] hover:bg-[#1b6a54] hover:text-white rounded-xl gap-2"
            >
              <ArrowLeft className="w-4 h-4" /> Semua Artikel Edukasi
            </Link>
          </div>
        </div>
      </article>

      {/* Artikel Terkait */}
      {related.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-12 border-t border-slate-200 dark:border-emerald-900/30">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mb-6">
            Artikel Edukasi Lainnya
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {related.map((a) => (
              <ArtikelCard key={a.id} item={a} />
            ))}
          </div>
        </section>
      )}
    </PublicLayout>
  );
};

export default ArtikelDetailPage;
