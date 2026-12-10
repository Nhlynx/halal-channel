import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Clock,
  Wallet,
  Award,
  Navigation,
  Heart,
  CheckCircle2,
  FileCheck2,
  Ticket,
  Compass,
  Utensils,
} from 'lucide-react';
import toast from 'react-hot-toast';
import PublicLayout from '../../layouts/PublicLayout';
import { ImgWithFallback } from '../../components/ui/ContentCard';
import DirectoryMap from '../../components/ui/DirectoryMap';
import { fetchDirectoryDetail } from '../../services/directoryService';
import { DetailSkeleton, DetailNotFound, DetailBreadcrumb } from './DetailCommon';

const FAVORITES_KEY = 'halal_channel_favorites';

const DirektoriDetail = () => {
  const { tipe: paramTipe, id } = useParams();
  const [resolvedTipe, setResolvedTipe] = useState(paramTipe === 'wisata' ? 'wisata' : 'kuliner');
  const [item, setItem] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);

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

    try {
      const saved = JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]');
      setIsFavorite(saved.some((f) => f.id === item.id && f.tipe === resolvedTipe));
    } catch {
      setIsFavorite(false);
    }
  }, [item, resolvedTipe]);

  const handleToggleFavorite = () => {
    if (!item) return;
    try {
      const saved = JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]');
      const exists = saved.some((f) => f.id === item.id && f.tipe === resolvedTipe);
      const next = exists
        ? saved.filter((f) => !(f.id === item.id && f.tipe === resolvedTipe))
        : [...saved, { id: item.id, tipe: resolvedTipe }];
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      setIsFavorite(!exists);
      toast.success(!exists ? 'Disimpan ke daftar Favorit!' : 'Dihapus dari Favorit.');
    } catch {
      toast.error('Gagal menyimpan favorit.');
    }
  };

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
      <section className="bg-[#f9f6ef]/50 dark:bg-[#0b1410] py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4">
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

                  <button
                    type="button"
                    onClick={handleToggleFavorite}
                    className={`btn btn-sm rounded-xl gap-1.5 ${
                      isFavorite
                        ? 'bg-rose-500 hover:bg-rose-600 text-white border-0'
                        : 'btn-outline border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isFavorite ? 'fill-white' : ''}`} />
                    {isFavorite ? 'Tersimpan' : 'Simpan Favorit'}
                  </button>
                </div>

                {!isWisata ? (
                  <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-900/25 border border-emerald-200 dark:border-emerald-800/50 flex items-start gap-3">
                    <FileCheck2 className="w-5 h-5 text-[#1b6a54] dark:text-[#dec684] mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#1b6a54] dark:text-[#dec684]">
                        Status Sertifikasi Halal: {item.statusSertifikasi || 'Terverifikasi BPJPH'}
                      </p>
                      <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                        No. Sertifikat: {item.nomorSertifikatHalal || 'Terdaftar / Self Declare'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3 text-slate-700 dark:text-slate-200 leading-relaxed">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">Tentang Destinasi</h2>
                    <p className="whitespace-pre-line">{item.deskripsi || 'Destinasi ramah Muslim terkurasi.'}</p>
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
    </PublicLayout>
  );
};

export default DirektoriDetail;
