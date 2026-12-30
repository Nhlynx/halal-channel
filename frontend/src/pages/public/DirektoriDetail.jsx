import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Clock,
  Wallet,
  Award,
  Navigation,
  CheckCircle2,
  FileCheck2,
  Ticket,
  Compass,
  Utensils,
  X,
  ShieldCheck,
  ZoomIn,
} from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import { ImgWithFallback } from '../../components/ui/ContentCard';
import RichTextDisplay from '../../components/admin/RichTextDisplay';
import DirectoryMap from '../../components/ui/DirectoryMap';
import FavoritButton from '../../components/engagement/FavoritButton';
import UlasanSection from '../../components/engagement/UlasanSection';
import { fetchDirectoryDetail } from '../../services/directoryService';
import { DetailSkeleton, DetailNotFound, DetailBreadcrumb, formatTanggalID } from './DetailCommon';

const API_ORIGIN = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');
const resolveAssetUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http') || url.startsWith('data:') || url.startsWith('/assets/')) return url;
  return `${API_ORIGIN}${url}`;
};

const DirektoriDetail = () => {
  const { tipe: paramTipe, id } = useParams();
  const [resolvedTipe, setResolvedTipe] = useState(paramTipe === 'wisata' ? 'wisata' : 'kuliner');
  const [item, setItem] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [certModalOpen, setCertModalOpen] = useState(false);
  const [certZoomed, setCertZoomed] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    let ignore = false;
    setIsLoading(true);

    const load = async () => {
      if (paramTipe === 'kuliner' || paramTipe === 'wisata') {
        const res = await fetchDirectoryDetail(paramTipe, id);
        if (!ignore) {
          setResolvedTipe(paramTipe);
          setItem(res.data);
          setIsLoading(false);
        }
        return;
      }

      // Jika rute /direktori/:id tanpa :tipe, coba kuliner lalu wisata
      const kulRes = await fetchDirectoryDetail('kuliner', id);
      if (kulRes.data) {
        if (!ignore) {
          setResolvedTipe('kuliner');
          setItem(kulRes.data);
          setIsLoading(false);
        }
        return;
      }

      const wisRes = await fetchDirectoryDetail('wisata', id);
      if (!ignore) {
        setResolvedTipe('wisata');
        setItem(wisRes.data);
        setIsLoading(false);
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, [paramTipe, id]);

  useEffect(() => {
    if (!item) return;
    const title = resolvedTipe === 'wisata' ? item.namaDestinasi : item.namaRestoran;
    if (title) document.title = `${title} — Direktori Halal`;
  }, [item, resolvedTipe]);

  if (isLoading) return <DetailSkeleton />;
  if (!item) {
    return (
      <DetailNotFound
        message="Lokasi direktori yang Anda cari tidak ditemukan."
        backTo="/direktori"
        backLabel="Kembali ke Direktori"
      />
    );
  }

  const isWisata = resolvedTipe === 'wisata';
  const title = isWisata ? item.namaDestinasi : item.namaRestoran;
  const imgSrc = isWisata ? item.foto || item.fotoDestinasi : item.foto || item.fotoUtama;
  const address = isWisata ? item.lokasi : item.alamat;
  const lat = Number(item.latitude) || -6.4025;
  const lng = Number(item.longitude) || 106.7942;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

  const fasilitasList =
    Array.isArray(item.fasilitasDetail) && item.fasilitasDetail.length > 0
      ? item.fasilitasDetail
      : Array.isArray(item.fasilitas)
      ? item.fasilitas.map((f, idx) => ({ id: idx, jenisFasilitas: f, jarakMeter: null, keterangan: 'Tersedia' }))
      : [];

  return (
    <PublicLayout>
      <section className={`public-detail public-detail--direktori public-detail--${resolvedTipe} bg-[#f9f6ef]/50 dark:bg-[#0b1410] py-8 sm:py-12`}>
        <div className="public-detail-container max-w-7xl mx-auto px-4">
          <DetailBreadcrumb
            parentTo={isWisata ? '/wisata' : '/kuliner'}
            parentLabel={isWisata ? 'Direktori Wisata Halal' : 'Direktori Kuliner Halal'}
            currentLabel={title}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Kolom Utama (Kiri) */}
            <div className="lg:col-span-7 space-y-6">
              {/* Galeri Foto */}
              <div className="rounded-2xl overflow-hidden shadow-lg border border-[#e8dfcf] dark:border-[#223831] bg-white dark:bg-[#14231e]">
                <div className="relative h-72 sm:h-96 overflow-hidden">
                  <ImgWithFallback src={imgSrc} alt={title} className="w-full h-full object-cover" />
                  <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                    <span className="badge bg-[#1b6a54] text-white border-0 font-bold px-3 py-3 gap-1">
                      {isWisata ? <Compass className="w-3.5 h-3.5" /> : <Utensils className="w-3.5 h-3.5" />}
                      {isWisata ? item.kategoriWisata : item.kategoriKuliner}
                    </span>
                  </div>
                </div>
              </div>

              {/* Judul & Deskripsi / Sertifikat */}
              <div className="card bg-white dark:bg-[#14231e] shadow-sm border border-[#e8dfcf] dark:border-[#223831] p-6 sm:p-8 rounded-2xl space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white leading-tight">
                      {title}
                    </h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-2">
                      <MapPin className="w-4 h-4 text-[#1b6a54] dark:text-[#dec684] flex-shrink-0" />
                      <span>{address} ({item.kecamatan})</span>
                    </p>
                  </div>

                  <FavoritButton
                    tipeEntitas={isWisata ? 'Wisata' : 'Restoran'}
                    entitasId={item.id}
                    detail={{
                      judul: title,
                      subjudul: isWisata ? item.kategoriWisata : item.kategoriKuliner,
                      foto: imgSrc,
                      linkTo: `/direktori/${resolvedTipe}/${item.id}`,
                    }}
                  />
                </div>

                {!isWisata ? (
                  <div className="p-4 sm:p-5 rounded-xl bg-emerald-50 dark:bg-emerald-900/25 border border-emerald-200 dark:border-emerald-800/50 space-y-3">
                    <div className="flex items-start gap-3">
                      <FileCheck2 className="w-5 h-5 text-[#1b6a54] dark:text-[#dec684] mt-0.5 flex-shrink-0" />
                      <div className="space-y-1">
                        <p className="text-xs font-bold uppercase tracking-wider text-[#1b6a54] dark:text-[#dec684]">
                          Status Sertifikasi Halal: {item.statusSertifikasi || 'Terverifikasi BPJPH'}
                        </p>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">
                          No. Sertifikat: {item.nomorSertifikatHalal || 'Terdaftar / Self Declare'}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          Lembaga Penerbit: <span className="font-semibold">{item.lembagaPenerbit || 'BPJPH RI'}</span>
                        </p>
                        {item.tanggalTerbitSertifikat && (
                          <p className="text-xs text-slate-600 dark:text-slate-300">
                            Tanggal Terbit: <span className="font-semibold">{formatTanggalID(item.tanggalTerbitSertifikat)}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    {item.fotoSertifikat && (
                      <button
                        type="button"
                        onClick={() => {
                          setCertZoomed(false);
                          setCertModalOpen(true);
                        }}
                        className="btn btn-outline btn-sm border-[#1b6a54] text-[#1b6a54] dark:border-[#dec684] dark:text-[#dec684] hover:bg-[#1b6a54] hover:text-white rounded-xl gap-1.5"
                      >
                        <ShieldCheck className="w-4 h-4" /> Lihat Bukti Sertifikat Resmi
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3 text-slate-700 dark:text-slate-200 leading-relaxed">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">Tentang Destinasi</h2>
                    {item.deskripsi ? (
                      <RichTextDisplay content={item.deskripsi} />
                    ) : (
                      <p>Destinasi ramah Muslim terkurasi.</p>
                    )}
                  </div>
                )}
              </div>

              {/* FasilitasHalal (khusus Wisata atau jika tersedia) */}
              {fasilitasList.length > 0 && (
                <div className="card bg-white dark:bg-[#14231e] shadow-sm border border-[#e8dfcf] dark:border-[#223831] p-6 sm:p-8 rounded-2xl">
                  <h2 className="text-lg font-black text-slate-900 dark:text-white mb-4">
                    Fasilitas Ramah Muslim (FasilitasHalal)
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {fasilitasList.map((f, idx) => (
                      <div
                        key={f.id || idx}
                        className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-900/20 border border-emerald-200/70 dark:border-emerald-800/40 flex items-start justify-between gap-2"
                      >
                        <div className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-[#1b6a54] dark:text-[#dec684] mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="font-bold text-sm text-slate-800 dark:text-slate-100">{f.jenisFasilitas}</p>
                            {f.keterangan && (
                              <p className="text-xs text-slate-500 dark:text-slate-400">{f.keterangan}</p>
                            )}
                          </div>
                        </div>
                        {typeof f.jarakMeter === 'number' && (
                          <span
                            className={`badge badge-xs font-bold flex-shrink-0 ${
                              f.jarakMeter <= 100 ? 'badge-success text-white' : 'badge-ghost'
                            }`}
                          >
                            {f.jarakMeter} m
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Ulasan & Rating Pengunjung (khusus Restoran) */}
              {!isWisata && <UlasanSection restoranId={item.id} />}

              <div>
                <Link
                  to="/direktori"
                  className="btn btn-outline border-[#1b6a54] text-[#1b6a54] dark:border-[#dec684] dark:text-[#dec684] hover:bg-[#1b6a54] hover:text-white rounded-xl gap-2"
                >
                  <ArrowLeft className="w-4 h-4" /> Kembali ke Katalog Direktori
                </Link>
              </div>
            </div>

            {/* Sidebar Detail + Peta Leaflet (Kanan) */}
            <aside className="lg:col-span-5 space-y-6">
              <div className="card bg-white dark:bg-[#14231e] shadow-md border border-[#e8dfcf] dark:border-[#223831] p-6 rounded-2xl space-y-5 lg:sticky lg:top-24">
                <h2 className="text-lg font-black text-slate-900 dark:text-white border-b border-slate-100 dark:border-emerald-900/40 pb-3">
                  Informasi &amp; Peta Lokasi
                </h2>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-start gap-2.5">
                    <Clock className="w-4 h-4 text-[#1b6a54] dark:text-[#dec684] mt-1 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-slate-400 font-semibold">Jam Operasional</p>
                      <p className="font-bold text-slate-800 dark:text-white">
                        {isWisata ? item.jamBuka : item.jamOperasional}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    {isWisata ? (
                      <Ticket className="w-4 h-4 text-[#1b6a54] dark:text-[#dec684] mt-1 flex-shrink-0" />
                    ) : (
                      <Wallet className="w-4 h-4 text-[#1b6a54] dark:text-[#dec684] mt-1 flex-shrink-0" />
                    )}
                    <div>
                      <p className="text-xs text-slate-400 font-semibold">
                        {isWisata ? 'Harga Tiket' : 'Kisaran Harga'}
                      </p>
                      <p className="font-bold text-slate-800 dark:text-white">
                        {isWisata ? item.hargaTiket : item.kisaranHarga}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Peta Interaktif React-Leaflet */}
                <DirectoryMap
                  latitude={item.latitude}
                  longitude={item.longitude}
                  title={title}
                  subtitle={address}
                  badge={isWisata ? item.kategoriWisata : item.statusSertifikasi}
                  height="h-72"
                />

                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn w-full bg-[#1b6a54] hover:bg-[#155442] text-white border-0 rounded-xl gap-2 font-bold"
                >
                  <Navigation className="w-4 h-4" /> Petunjuk Arah di Google Maps
                </a>

                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 pt-1">
                  <Award className="w-4 h-4 text-[#a08145] dark:text-[#dec684] flex-shrink-0" />
                  <span>Koordinat: {lat.toFixed(6)}, {lng.toFixed(6)}</span>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Modal Pratinjau Bukti Sertifikat Halal Resmi (daisyUI dialog modal) */}
      {item.fotoSertifikat && (
        <dialog className={`modal ${certModalOpen ? 'modal-open' : ''}`}>
          <div className="modal-box w-11/12 max-w-4xl bg-white dark:bg-[#14231e] rounded-3xl border border-[#e8dfcf] dark:border-[#223831] p-6 sm:p-8 relative">
            <button
              type="button"
              onClick={() => setCertModalOpen(false)}
              className="btn btn-sm btn-circle btn-ghost absolute right-4 top-4"
              aria-label="Tutup modal sertifikat"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pr-8">
              <div>
                <span className="badge badge-success badge-sm text-white font-bold mb-1">
                  Dokumen Resmi BPJPH RI
                </span>
                <h3 className="text-xl font-black text-slate-900 dark:text-white">
                  Bukti Sertifikat Halal — {title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCertZoomed((z) => !z)}
                className="btn btn-xs btn-outline rounded-lg gap-1"
              >
                <ZoomIn className="w-3.5 h-3.5" /> {certZoomed ? 'Ukuran Normal' : 'Perbesar'}
              </button>
            </div>

            <div className="max-h-[65vh] overflow-auto rounded-2xl border border-slate-200 dark:border-[#223831] bg-slate-100 dark:bg-[#0b1410] p-3 flex justify-center">
              <img
                src={resolveAssetUrl(item.fotoSertifikat)}
                alt={`Sertifikat Halal ${title}`}
                className={`rounded-xl object-contain transition-all duration-200 ${
                  certZoomed ? 'w-[140%] max-w-none' : 'max-h-[60vh] w-auto'
                }`}
              />
            </div>

            <div className="mt-4 p-4 rounded-2xl bg-[#f9f6ef] dark:bg-[#0f1915] border border-[#e8dfcf] dark:border-[#223831] text-xs sm:text-sm space-y-1">
              <p className="font-bold text-slate-900 dark:text-white">
                Nomor Sertifikat: {item.nomorSertifikatHalal || '-'}
              </p>
              <p className="text-slate-600 dark:text-slate-300">
                Lembaga Penerbit: {item.lembagaPenerbit || 'BPJPH RI'}
                {item.tanggalTerbitSertifikat ? ` • Terbit: ${formatTanggalID(item.tanggalTerbitSertifikat)}` : ''}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                Dokumen ini ditandatangani secara elektronik (BSrE / QR Code) sesuai regulasi Badan Penyelenggara Jaminan Produk Halal Republik Indonesia.
              </p>
            </div>
          </div>
          <div className="modal-backdrop bg-black/70" onClick={() => setCertModalOpen(false)} />
        </dialog>
      )}
    </PublicLayout>
  );
};

export default DirektoriDetail;
