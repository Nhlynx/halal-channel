import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Mic2,
  UserCheck,
  Calendar,
  Play,
  ExternalLink,
  Video,
} from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import { ImgWithFallback } from '../../components/ui/ContentCard';
import usePublicData from '../../hooks/usePublicData';
import {
  useDetailFetch,
  DetailSkeleton,
  DetailNotFound,
  DetailBreadcrumb,
  formatTanggalID,
} from './DetailCommon';

/** Konversi URL YouTube biasa menjadi URL embed jika memungkinkan */
const toEmbedUrl = (url) => {
  if (!url) return '';
  try {
    const u = new URL(url);
    if (u.hostname.includes('youtube.com') && u.searchParams.get('v')) {
      return `https://www.youtube.com/embed/${u.searchParams.get('v')}`;
    }
    if (u.hostname === 'youtu.be') {
      return `https://www.youtube.com/embed/${u.pathname.replace('/', '')}`;
    }
    if (u.hostname.includes('youtube.com') && u.pathname.startsWith('/shorts/')) {
      return `https://www.youtube.com/embed/${u.pathname.replace('/shorts/', '')}`;
    }
    if (url.includes('embed') || url.includes('spotify.com/embed')) {
      return url;
    }
    return '';
  } catch {
    return '';
  }
};

const PodcastDetailPage = () => {
  const { id } = useParams();
  const { item, isLoading, error } = useDetailFetch(`/public/media/${id}`);
  const { data: allMedia } = usePublicData('/public/media');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (item?.judul) {
      document.title = `${item.judul} — Podcast & Media`;
    }
  }, [id, item]);

  if (isLoading) return <DetailSkeleton />;
  if (error || !item) {
    return (
      <DetailNotFound
        message={error || 'Episode podcast atau video tidak ditemukan.'}
        backTo="/podcast"
        backLabel="Kembali ke Daftar Podcast"
      />
    );
  }

  const related = allMedia.filter((m) => m.id !== item.id).slice(0, 3);
  const embedSrc = toEmbedUrl(item.embedUrl);
  const isPodcast = item.tipeMedia === 'AUDIO_PODCAST';

  return (
    <PublicLayout>
      {/* Studio Dark Stage */}
      <section className="bg-slate-950 text-white py-8 sm:py-12">
        <div className="max-w-5xl mx-auto px-4">
          <DetailBreadcrumb
            parentTo="/podcast"
            parentLabel="Podcast & Media"
            currentLabel={item.judul}
            dark
          />

          {/* Player / Visual Stage */}
          <div className="rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 shadow-2xl mb-8">
            {embedSrc ? (
              <div className="aspect-video w-full">
                <iframe
                  src={embedSrc}
                  title={item.judul}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <div className="relative h-72 sm:h-[420px] flex items-center justify-center">
                <ImgWithFallback
                  src={item.foto}
                  alt={item.judul}
                  className="w-full h-full object-cover opacity-60"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent" />
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                  {item.embedUrl ? (
                    <a
                      href={item.embedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-lg bg-purple-600 hover:bg-purple-700 text-white border-0 rounded-full gap-2 shadow-xl px-8"
                    >
                      <Play className="w-5 h-5 fill-white" /> Putar di Sumber Asli
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-white/15 backdrop-blur-sm flex items-center justify-center border border-white/30">
                      {isPodcast ? <Mic2 className="w-7 h-7 text-purple-300" /> : <Video className="w-7 h-7 text-purple-300" />}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Metadata Episode */}
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="badge bg-purple-600 text-white border-0 font-bold px-3 py-3">
                {isPodcast ? 'Audio Podcast' : 'Video Shorts'}
              </span>
              <span className="badge bg-slate-800 text-slate-300 border-slate-700 gap-1 px-3 py-3">
                <Calendar className="w-3.5 h-3.5" /> {formatTanggalID(item.createdAt)}
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black text-white leading-tight">
              {item.judul}
            </h1>

            <div className="flex flex-wrap gap-6 py-4 border-y border-slate-800 text-sm text-slate-300">
              {item.host && (
                <div className="flex items-center gap-2">
                  <Mic2 className="w-4 h-4 text-purple-400" />
                  <span>
                    Host: <strong className="text-white">{item.host}</strong>
                  </span>
                </div>
              )}
              {item.narasumber && (
                <div className="flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-[#dec684]" />
                  <span>
                    Narasumber: <strong className="text-white">{item.narasumber}</strong>
                  </span>
                </div>
              )}
            </div>

            {/* Show Notes / Deskripsi */}
            <div className="card bg-slate-900/90 border border-slate-800 p-6 sm:p-8 rounded-2xl">
              <h2 className="text-lg font-bold text-purple-300 mb-3">Catatan Episode (Show Notes)</h2>
              <p className="text-slate-300 text-base leading-relaxed whitespace-pre-line">
                {item.deskripsi || 'Belum ada deskripsi untuk episode ini.'}
              </p>

              {item.embedUrl && (
                <div className="mt-6 pt-4 border-t border-slate-800">
                  <a
                    href={item.embedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-sm btn-outline border-purple-500 text-purple-300 hover:bg-purple-600 hover:text-white rounded-xl gap-2"
                  >
                    <ExternalLink className="w-4 h-4" /> Buka Tautan Media Eksternal
                  </a>
                </div>
              )}
            </div>

            <div className="pt-2">
              <Link
                to="/podcast"
                className="btn btn-outline border-slate-700 text-slate-300 hover:bg-slate-800 rounded-xl gap-2"
              >
                <ArrowLeft className="w-4 h-4" /> Semua Episode Podcast &amp; Shorts
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Episode Lainnya */}
      {related.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-12 bg-slate-50 dark:bg-[#0a1510]">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mb-6">
            Episode Media Lainnya
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {related.map((ep) => (
              <Link
                key={ep.id}
                to={`/podcast/${ep.id}`}
                className="card bg-slate-800 shadow-lg overflow-hidden group hover:-translate-y-1 transition-all border border-slate-700/50"
              >
                <figure className="relative h-44 overflow-hidden">
                  <ImgWithFallback
                    src={ep.foto}
                    alt={ep.judul}
                    className="w-full h-full object-cover brightness-75 group-hover:brightness-90 transition-all duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center border-2 border-white/40">
                      <Play className="w-5 h-5 text-white fill-white ml-0.5" />
                    </div>
                  </div>
                  <span className="absolute top-3 left-3 badge badge-sm bg-purple-600 text-white border-0 font-bold">
                    {ep.tipeMedia === 'AUDIO_PODCAST' ? 'Podcast' : 'Video Shorts'}
                  </span>
                </figure>
                <div className="card-body px-4 py-3 gap-1">
                  <h3 className="font-bold text-white text-sm leading-snug line-clamp-2">{ep.judul}</h3>
                  <p className="text-xs text-slate-400 line-clamp-2">{ep.deskripsi}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </PublicLayout>
  );
};

export default PodcastDetailPage;
