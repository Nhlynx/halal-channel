import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Clock,
  Ticket,
  CheckCircle2,
  Navigation,
  ShieldCheck,
  Compass,
} from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import { ImgWithFallback, WisataCard } from '../../components/ui/ContentCard';
import DirectoryMap from '../../components/ui/DirectoryMap';
import FavoritButton from '../../components/engagement/FavoritButton';
import usePublicData from '../../hooks/usePublicData';
import RichTextDisplay from '../../components/admin/RichTextDisplay';
import {
  useDetailFetch,
  DetailSkeleton,
  DetailNotFound,
  DetailBreadcrumb,
} from './DetailCommon';

const WisataDetailPage = () => {
  const { id } = useParams();
  const { item, isLoading, error } = useDetailFetch(`/public/wisata/${id}`);
  const { data: allWisata } = usePublicData('/public/wisata');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (item?.namaDestinasi) {
      document.title = `${item.namaDestinasi} — Wisata Halal`;
    }
  }, [id, item]);

  if (isLoading) return <DetailSkeleton />;
  if (error || !item) {
    return (
      <DetailNotFound
        message={error || 'Destinasi wisata halal tidak ditemukan.'}
        backTo="/wisata"
        backLabel="Kembali ke Direktori Wisata"
      />
    );
  }

  const related = allWisata.filter((w) => w.id !== item.id).slice(0, 3);
  const mapsUrl =
    item.latitude && item.longitude
      ? `https://www.google.com/maps/search/?api=1&query=${item.latitude},${item.longitude}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${item.namaDestinasi} ${item.lokasi || item.kecamatan}`)}`;

  return (
    <PublicLayout>
      {/* Hero Banner Full-Bleed */}
      <section className="public-detail public-detail--wisata relative h-72 sm:h-[420px] overflow-hidden bg-slate-900">
        <ImgWithFallback
          src={item.foto || item.fotoDestinasi}
          alt={item.namaDestinasi}
          className="w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/20" />

        <div className="absolute inset-0 flex flex-col justify-between max-w-7xl mx-auto px-4 py-6 sm:py-10">
          <DetailBreadcrumb
            parentTo="/wisata"
            parentLabel="Wisata Halal"
            currentLabel={item.namaDestinasi}
            dark
          />

          <div className="space-y-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              {item.kategoriWisata && (
                <span className="badge bg-[#1b6a54] text-white border-0 font-bold px-3 py-3">
                  {item.kategoriWisata}
                </span>
              )}
              <span className="badge bg-white/90 text-[#1b6a54] border-0 font-bold gap-1 px-3 py-3">
                <ShieldCheck className="w-3.5 h-3.5" /> Ramah Muslim
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white leading-tight">
              {item.namaDestinasi}
            </h1>

            <p className="text-sm sm:text-base text-slate-200 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#dec684] flex-shrink-0" />
              <span>{item.lokasi || item.kecamatan}</span>
            </p>
          </div>
        </div>
      </section>

      {/* Body 2 Kolom */}
      <section className="public-detail public-detail--wisata public-detail-body max-w-7xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Kolom Kiri: Deskripsi & Fasilitas Halal */}
          <div className="lg:col-span-2 space-y-8">
            <div className="card bg-white dark:bg-[#14231e] shadow-sm border border-slate-200 dark:border-emerald-900/40 p-6 sm:p-8 rounded-2xl">
              <h2 className="text-xl font-black text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                <Compass className="w-5 h-5 text-[#1b6a54] dark:text-[#dec684]" />
                Tentang Destinasi
              </h2>
              <div className="text-slate-700 dark:text-slate-200 leading-relaxed text-base">
                {item.deskripsi ? (
                  <RichTextDisplay content={item.deskripsi} />
                ) : (
                  'Belum ada deskripsi mendetail untuk destinasi ini.'
                )}
              </div>
            </div>

            {/* Fasilitas Ramah Muslim */}
            <div className="card bg-white dark:bg-[#14231e] shadow-sm border border-slate-200 dark:border-emerald-900/40 p-6 sm:p-8 rounded-2xl">
              <h2 className="text-xl font-black text-slate-900 dark:text-white mb-4">
                Fasilitas Ramah Muslim Tersedia
              </h2>
              {Array.isArray(item.fasilitas) && item.fasilitas.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {item.fasilitas.map((f, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-3 p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-900/20 border border-emerald-200/70 dark:border-emerald-800/40"
                    >
                      <CheckCircle2 className="w-5 h-5 text-[#1b6a54] dark:text-[#dec684] flex-shrink-0" />
                      <span className="font-semibold text-sm text-slate-800 dark:text-slate-100">{f}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">Informasi fasilitas belum dilengkapi.</p>
              )}
            </div>

            <div>
              <Link
                to="/wisata"
                className="btn btn-outline border-[#1b6a54] text-[#1b6a54] dark:border-[#dec684] dark:text-[#dec684] hover:bg-[#1b6a54] hover:text-white rounded-xl gap-2"
              >
                <ArrowLeft className="w-4 h-4" /> Semua Destinasi Wisata
              </Link>
            </div>
          </div>

          {/* Kolom Kanan: Kartu Info Praktis */}
          <aside className="space-y-5">
            <div className="card bg-white dark:bg-[#14231e] shadow-md border border-slate-200 dark:border-emerald-900/40 p-6 rounded-2xl lg:sticky lg:top-24 space-y-5">
              <h3 className="text-lg font-black text-slate-900 dark:text-white border-b border-slate-100 dark:border-emerald-900/40 pb-3">
                Informasi Kunjungan
              </h3>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <Ticket className="w-5 h-5 text-[#1b6a54] dark:text-[#dec684] mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-slate-400 font-semibold uppercase">Harga Tiket</p>
                    <p className="font-bold text-slate-800 dark:text-white">{item.hargaTiket || 'Gratis'}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-[#1b6a54] dark:text-[#dec684] mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-slate-400 font-semibold uppercase">Jam Operasional</p>
                    <p className="font-bold text-slate-800 dark:text-white">{item.jamBuka || '08:00 - 17:00 WIB'}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#1b6a54] dark:text-[#dec684] mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-slate-400 font-semibold uppercase">Kecamatan &amp; Lokasi</p>
                    <p className="font-bold text-slate-800 dark:text-white">{item.kecamatan || '-'}</p>
                    <p className="text-slate-600 dark:text-slate-300 mt-0.5">{item.lokasi}</p>
                  </div>
                </div>
              </div>

              <DirectoryMap
                latitude={item.latitude}
                longitude={item.longitude}
                title={item.namaDestinasi}
                subtitle={item.lokasi}
                badge={item.kategoriWisata}
                height="h-56"
              />

              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn w-full bg-[#1b6a54] hover:bg-[#155442] text-white border-0 rounded-xl gap-2 font-bold"
              >
                <Navigation className="w-4 h-4" /> Buka di Google Maps
              </a>

              <FavoritButton tipeEntitas="Wisata" entitasId={item.id} className="w-full" />
            </div>
          </aside>
        </div>
      </section>

      {/* Destinasi Terkait */}
      {related.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-12 border-t border-slate-200 dark:border-emerald-900/30">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mb-6">
            Destinasi Wisata Halal Lainnya
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {related.map((w) => (
              <WisataCard key={w.id} item={w} />
            ))}
          </div>
        </section>
      )}
    </PublicLayout>
  );
};

export default WisataDetailPage;
