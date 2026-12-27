import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, Mic2, Video, Radio, UserCheck } from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import { ImgWithFallback, SkeletonCard, EmptyState } from '../../components/ui/ContentCard';
import usePublicData from '../../hooks/usePublicData';
import useDocumentTitle from '../../hooks/useDocumentTitle';

const PodcastPage = () => {
  useDocumentTitle('Podcast & Video Shorts — Halal Channel');

  const { data, isLoading } = usePublicData('/public/media');
  const [filterTipe, setFilterTipe] = useState('ALL');

  const filtered = data.filter((ep) => {
    if (filterTipe === 'ALL') return true;
    return ep.tipeMedia === filterTipe;
  });

  return (
    <PublicLayout>
      {/* Hero Studio Podcast (Dark Broadcast Cinema) */}
      <section className="relative py-20 sm:py-24 px-4 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1478737270239-2f02b77fc618?w=1600&q=80"
          alt="Studio Podcast Halal Channel"
          className="absolute inset-0 w-full h-full object-cover scale-105"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(135deg, rgba(9,7,20,0.95) 0%, rgba(46,16,101,0.85) 55%, rgba(15,23,42,0.94) 100%)',
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-4xl mx-auto text-center space-y-5">
          <span className="badge bg-purple-500/25 text-purple-200 border border-purple-400/40 font-bold px-4 py-3 gap-1.5 backdrop-blur-sm">
            <Radio className="w-3.5 h-3.5 animate-pulse text-purple-300" /> Studio Media &amp; Podcast
          </span>
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
            Podcast Kasual &amp; <span className="text-[#dec684]">Video Shorts</span>
          </h1>
          <p className="text-purple-100/85 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            Obrolan santai tapi berbobot seputar gaya hidup halal, investigasi titik kritis pangan, kuliner Korea halal, dan inspirasi wisata ramah Muslim.
          </p>

          {/* Filter Tipe Media */}
          <div className="inline-flex tabs tabs-box bg-black/40 backdrop-blur-md p-1.5 rounded-2xl border border-purple-400/25">
            {[
              { key: 'ALL', label: 'Semua Episode' },
              { key: 'AUDIO_PODCAST', label: 'Podcast' },
              { key: 'VIDEO_SHORTS', label: 'Video Shorts' },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setFilterTipe(t.key)}
                className={`tab rounded-xl font-bold px-5 transition ${
                  filterTipe === t.key
                    ? 'tab-active bg-purple-600 text-white'
                    : 'text-purple-100/80 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Content Broadcast Grid */}
      <section className="bg-[#090b12] py-14 min-h-[45vh]">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {isLoading ? (
              <SkeletonCard count={3} />
            ) : filtered.length === 0 ? (
              <EmptyState title="Belum ada episode" desc="Episode untuk kategori ini akan segera hadir." />
            ) : (
              filtered.map((ep) => {
                const isPodcast = ep.tipeMedia === 'AUDIO_PODCAST';
                return (
                  <Link
                    key={ep.id}
                    to={`/podcast/${ep.id}`}
                    className="card bg-[#131722] shadow-2xl overflow-hidden group hover:-translate-y-1 transition-all duration-200 border border-purple-500/20 hover:border-purple-400/50 rounded-3xl flex flex-col"
                  >
                    {/* Thumbnail Studio dengan tombol Play berpendar */}
                    <div className="relative h-52 overflow-hidden">
                      <figure className="w-full h-full">
                        <ImgWithFallback
                          src={ep.foto}
                          alt={ep.judul}
                          className="w-full h-full object-cover brightness-75 group-hover:brightness-95 transition-all duration-500 group-hover:scale-105"
                        />
                      </figure>
                      <div className="absolute inset-0 bg-gradient-to-t from-[#131722] via-transparent to-black/30" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-16 h-16 rounded-full bg-purple-600/85 backdrop-blur-md flex items-center justify-center border-2 border-white/50 shadow-[0_0_25px_rgba(147,51,234,0.6)] group-hover:scale-110 transition-transform">
                          <Play className="w-7 h-7 text-white fill-white ml-1" />
                        </div>
                      </div>
                      <span className="absolute top-3 left-3 badge badge-sm h-auto py-1 px-2.5 bg-purple-600/95 text-white border-0 font-bold gap-1 shadow-md">
                        {isPodcast ? <Mic2 className="w-3 h-3" /> : <Video className="w-3 h-3" />}
                        {isPodcast ? 'Podcast' : 'Video Shorts'}
                      </span>
                    </div>

                    <div className="card-body p-5 flex-1 flex flex-col gap-3">
                      <h3 className="font-black text-white text-base leading-snug line-clamp-2 group-hover:text-purple-300 transition">
                        {ep.judul}
                      </h3>

                      <div className="space-y-1.5 text-xs text-slate-400">
                        {ep.host && (
                          <p className="flex items-center gap-1.5">
                            <Mic2 className="w-3.5 h-3.5 text-purple-400 flex-shrink-0" />
                            <span>Host: <strong className="text-slate-200">{ep.host}</strong></span>
                          </p>
                        )}
                        {ep.narasumber && (
                          <p className="flex items-center gap-1.5">
                            <UserCheck className="w-3.5 h-3.5 text-[#dec684] flex-shrink-0" />
                            <span>Narasumber: <strong className="text-slate-200">{ep.narasumber}</strong></span>
                          </p>
                        )}
                      </div>

                      {ep.deskripsi && (
                        <p className="text-xs text-slate-400/90 line-clamp-2 leading-relaxed">
                          {ep.deskripsi}
                        </p>
                      )}

                      <div className="mt-auto pt-3 border-t border-white/10 flex items-center justify-between text-xs font-bold text-purple-300">
                        <span>Tersedia Streaming</span>
                        <span className="group-hover:translate-x-1 transition-transform">Putar Episode →</span>
                      </div>
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

export default PodcastPage;
