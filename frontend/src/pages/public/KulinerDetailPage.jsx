import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Clock,
  Award,
  Wallet,
  Navigation,
  Utensils,
  FileCheck2,
} from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import { ImgWithFallback, HalalBadge, KulinerCard } from '../../components/ui/ContentCard';
import DirectoryMap from '../../components/ui/DirectoryMap';
import usePublicData from '../../hooks/usePublicData';
import {
  useDetailFetch,
  DetailSkeleton,
  DetailNotFound,
  DetailBreadcrumb,
} from './DetailCommon';

const KulinerDetailPage = () => {
  const { id } = useParams();
  const { item, isLoading, error } = useDetailFetch(`/public/kuliner/${id}`);
  const { data: allKuliner } = usePublicData('/public/kuliner');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (item?.namaRestoran) {
      document.title = `${item.namaRestoran} — Kuliner Halal`;
    }
  }, [id, item]);

  if (isLoading) return <DetailSkeleton />;
  if (error || !item) {
    return (
      <DetailNotFound
        message={error || 'Restoran atau tempat kuliner halal tidak ditemukan.'}
        backTo="/kuliner"
        backLabel="Kembali ke Direktori Kuliner"
      />
    );
  }

  const related = allKuliner.filter((k) => k.id !== item.id).slice(0, 3);
  const mapsUrl =
    item.latitude && item.longitude
      ? `https://www.google.com/maps/search/?api=1&query=${item.latitude},${item.longitude}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${item.namaRestoran} ${item.alamat || item.kecamatan}`)}`;

  return (
    <PublicLayout>
      <section className="bg-[#f9f6ef]/50 dark:bg-[#0b1410] py-8 sm:py-12">
        <div className="max-w-6xl mx-auto px-4">
          <DetailBreadcrumb
            parentTo="/kuliner"
            parentLabel="Kuliner & Resto Halal"
            currentLabel={item.namaRestoran}
          />

          {/* Kartu Profil Utama Split */}
          <div className="card lg:card-side bg-white dark:bg-[#14231e] shadow-lg border border-slate-200 dark:border-emerald-900/40 overflow-hidden rounded-2xl">
            <figure className="lg:w-1/2 h-72 sm:h-96 lg:h-auto overflow-hidden">
              <ImgWithFallback
                src={item.foto || item.fotoUtama}
                alt={item.namaRestoran}
                className="w-full h-full object-cover"
              />
            </figure>

            <div className="card-body lg:w-1/2 p-6 sm:p-8 justify-between gap-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <HalalBadge label={item.statusSertifikasi || 'Terverifikasi BPJPH'} size="md" />
                  <span className="badge bg-[#dec684]/30 text-[#a08145] dark:text-[#dec684] border-0 font-bold gap-1">
                    <Utensils className="w-3 h-3" /> {item.kategoriKuliner || 'Kuliner Halal'}
                  </span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white leading-tight">
                  {item.namaRestoran}
                </h1>

                {/* Box Nomor Sertifikat Halal */}
                <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-900/25 border border-emerald-200 dark:border-emerald-800/50 flex items-start gap-3">
                  <FileCheck2 className="w-5 h-5 text-[#1b6a54] dark:text-[#dec684] mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#1b6a54] dark:text-[#dec684]">
                      Status &amp; Nomor Sertifikat Halal
                    </p>
                    <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                      {item.nomorSertifikatHalal || 'Dalam Proses / Self Declare Terdaftar'}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Status Verifikasi Direktori: <span className="font-semibold">{item.statusVerifikasi || 'VERIFIED'}</span>
                    </p>
                  </div>
                </div>

                {/* Info Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-sm">
                  <div className="flex items-start gap-2.5">
                    <Clock className="w-4 h-4 text-[#1b6a54] dark:text-[#dec684] mt-1 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-slate-400 font-semibold">Jam Operasional</p>
                      <p className="font-semibold text-slate-800 dark:text-slate-100">{item.jamOperasional || '10:00 - 22:00 WIB'}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Wallet className="w-4 h-4 text-[#1b6a54] dark:text-[#dec684] mt-1 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-slate-400 font-semibold">Kisaran Harga</p>
                      <p className="font-semibold text-slate-800 dark:text-slate-100">{item.kisaranHarga || '$$'}</p>
                    </div>
                  </div>

                  <div className="sm:col-span-2 flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#1b6a54] dark:text-[#dec684] mt-1 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-slate-400 font-semibold">Alamat Lengkap ({item.kecamatan || 'Depok'})</p>
                      <p className="font-medium text-slate-700 dark:text-slate-200">{item.alamat || '-'}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2 border-t border-slate-100 dark:border-emerald-900/40">
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn flex-1 bg-[#1b6a54] hover:bg-[#155442] text-white border-0 rounded-xl gap-2 font-bold"
                >
                  <Navigation className="w-4 h-4" /> Petunjuk Arah (Maps)
                </a>
                <Link
                  to="/kuliner"
                  className="btn btn-outline border-slate-300 dark:border-slate-700 rounded-xl gap-2"
                >
                  <ArrowLeft className="w-4 h-4" /> Kembali
                </Link>
              </div>
            </div>
          </div>

          {/* Peta Lokasi Interaktif (Leaflet) */}
          <div className="mt-6 card bg-white dark:bg-[#14231e] shadow-sm border border-slate-200 dark:border-emerald-900/40 p-6 rounded-2xl space-y-3">
            <h2 className="text-lg font-black text-slate-900 dark:text-white">
              Peta Lokasi Interaktif
            </h2>
            <DirectoryMap
              latitude={item.latitude}
              longitude={item.longitude}
              title={item.namaRestoran}
              subtitle={item.alamat}
              badge={item.statusSertifikasi}
              height="h-72"
            />
          </div>

          {/* Catatan Kepatuhan */}
          <div className="mt-6 p-5 rounded-2xl bg-white dark:bg-[#14231e] border border-slate-200 dark:border-emerald-900/40 flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
            <Award className="w-5 h-5 text-[#a08145] dark:text-[#dec684] flex-shrink-0" />
            <span>
              Informasi restoran ini dikurasi oleh tim Halal Channel berdasarkan data sertifikasi halal resmi dan verifikasi lapangan.
            </span>
          </div>
        </div>
      </section>

      {/* Kuliner Terkait */}
      {related.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-12 border-t border-slate-200 dark:border-emerald-900/30">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mb-6">
            Rekomendasi Kuliner Halal Lainnya
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {related.map((k) => (
              <KulinerCard key={k.id} item={k} />
            ))}
          </div>
        </section>
      )}
    </PublicLayout>
  );
};

export default KulinerDetailPage;
