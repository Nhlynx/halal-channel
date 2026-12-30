import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  MapPin,
  Award,
  Clock,
  ShieldCheck,
  Utensils,
  RotateCcw,
  LayoutGrid,
  Map as MapIcon,
  FileCheck2,
  ChevronRight,
  Star,
} from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import { ImgWithFallback } from '../../components/ui/ContentCard';
import DirectoryMap from '../../components/ui/DirectoryMap';
import { fetchDirectoryList } from '../../services/directoryService';
import useDocumentTitle from '../../hooks/useDocumentTitle';

const KATEGORI = [
  'Semua',
  'Restoran Korea Halal',
  'F&B Lokal Depok',
  'Cafe Ramah Muslim',
  'Fast Food Halal',
];

const KECAMATAN = [
  'Semua',
  'Beji',
  'Sukmajaya',
  'Pancoran Mas',
  'Cilodong',
  'Cinere',
  'Limo',
  'Sawangan',
  'Tapos',
  'Cimanggis',
  'Cipayung',
  'Bojongsari',
];

const STATUS = ['Semua', 'Terverifikasi BPJPH', 'Self Declare', 'Proses'];

const getStatusStyle = (status) => {
  if (status === 'Terverifikasi BPJPH') {
    return 'bg-[#1b6a54] text-[#f9f6ef]';
  }
  if (status === 'Self Declare') {
    return 'bg-[#a08145] text-[#f9f6ef]';
  }
  return 'bg-amber-500 text-slate-950';
};

const KulinerPage = () => {
  useDocumentTitle('Kuliner Halal & Resto Korea — Halal Channel');

  const [keyword, setKeyword] = useState('');
  const [debouncedKeyword, setDebouncedKeyword] = useState('');
  const [kategori, setKategori] = useState('Semua');
  const [kecamatan, setKecamatan] = useState('Semua');
  const [statusSertifikasi, setStatusSertifikasi] = useState('Semua');
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState('grid');

  const [items, setItems] = useState([]);
  const [allFiltered, setAllFiltered] = useState([]);
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1, totalItems: 0, limit: 6 });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedKeyword(keyword);
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [keyword]);

  useEffect(() => {
    let ignore = false;
    setIsLoading(true);
    fetchDirectoryList('kuliner', {
      q: debouncedKeyword,
      kategori,
      kecamatan,
      statusSertifikasi,
      page,
      limit: 6,
    })
      .then((res) => {
        if (!ignore) {
          setItems(res.data || []);
          setAllFiltered(res.allFiltered || res.data || []);
          setPagination(res.pagination || { currentPage: 1, totalPages: 1, totalItems: 0, limit: 6 });
        }
      })
      .finally(() => {
        if (!ignore) setIsLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [debouncedKeyword, kategori, kecamatan, statusSertifikasi, page]);

  const handleReset = () => {
    setKeyword('');
    setDebouncedKeyword('');
    setKategori('Semua');
    setKecamatan('Semua');
    setStatusSertifikasi('Semua');
    setPage(1);
  };

  const mapMarkers = allFiltered.map((k) => ({
    id: k.id,
    latitude: k.latitude,
    longitude: k.longitude,
    title: k.namaRestoran,
    subtitle: k.alamat,
    badge: k.statusSertifikasi,
  }));

  return (
    <PublicLayout>
      {/* Hero Kuliner: Nuansa Warm Gourmet / Amber Gold dengan Background Makanan */}
      <section className="catalog-page catalog-page--food relative py-16 sm:py-20 px-4 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1600&q=80"
          alt="Kuliner Halal"
          className="absolute inset-0 w-full h-full object-cover scale-105"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(120deg, rgba(28,19,11,0.93) 0%, rgba(113,72,22,0.82) 55%, rgba(15,25,21,0.9) 100%)',
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="badge bg-[#dec684] text-slate-950 border-0 font-black px-3.5 py-3 gap-1.5">
              <Utensils className="w-3.5 h-3.5" /> Kurasi Kuliner &amp; Resto Korea Halal
            </span>
            <h1 className="text-3xl sm:text-5xl font-black text-[#f9f6ef] leading-tight tracking-tight">
              Santap Tenang dengan <span className="text-[#dec684]">Jaminan Halal BPJPH</span>
            </h1>
            <p className="text-[#f9f6ef]/85 text-sm sm:text-base max-w-xl leading-relaxed">
              Jelajahi pilihan restoran Korea, kafe ramah Muslim, dan UMKM kuliner lokal Depok lengkap dengan bukti sertifikat halal resmi serta kisaran harga.
            </p>

            {/* Quick Filter Status Sertifikasi */}
            <div className="flex flex-wrap gap-2 pt-2">
              {STATUS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setStatusSertifikasi(s);
                    setPage(1);
                  }}
                  className={`btn btn-xs rounded-full border font-bold px-3.5 py-2 h-auto transition ${
                    statusSertifikasi === s
                      ? 'bg-[#dec684] border-[#dec684] text-slate-950'
                      : 'bg-white/10 border-white/25 text-[#f9f6ef] hover:bg-white/20 backdrop-blur-sm'
                  }`}
                >
                  {s === 'Semua' ? 'Semua Status' : s}
                </button>
              ))}
            </div>
          </div>

          {/* Search Card Mengambang di Sisi Kanan Hero */}
          <div className="lg:col-span-5">
            <div className="card bg-white/95 dark:bg-[#14231e]/95 backdrop-blur-md shadow-2xl border border-[#dec684]/40 rounded-3xl p-5 space-y-3">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#a08145] dark:text-[#dec684]">
                Cari Tempat Makan Halal
              </p>
              <label className="input input-bordered w-full flex items-center gap-2 rounded-xl bg-[#f9f6ef]/60 dark:bg-[#1a2d27] border-slate-300 dark:border-[#28443b]">
                <Search className="w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Nama resto, menu, atau jalan..."
                  className="grow text-sm bg-transparent outline-none text-slate-900 dark:text-white"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <select
                  value={kategori}
                  onChange={(e) => {
                    setKategori(e.target.value);
                    setPage(1);
                  }}
                  className="select select-bordered w-full rounded-xl bg-[#f9f6ef]/60 dark:bg-[#1a2d27] border-slate-300 dark:border-[#28443b] text-xs font-semibold text-slate-800 dark:text-white"
                >
                  {KATEGORI.map((k) => (
                    <option key={k} value={k}>
                      {k === 'Semua' ? 'Semua Kategori' : k}
                    </option>
                  ))}
                </select>

                <select
                  value={kecamatan}
                  onChange={(e) => {
                    setKecamatan(e.target.value);
                    setPage(1);
                  }}
                  className="select select-bordered w-full rounded-xl bg-[#f9f6ef]/60 dark:bg-[#1a2d27] border-slate-300 dark:border-[#28443b] text-xs font-semibold text-slate-800 dark:text-white"
                >
                  {KECAMATAN.map((kec) => (
                    <option key={kec} value={kec}>
                      {kec === 'Semua' ? 'Semua Wilayah' : kec}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Daftar Kuliner (Kartu Horizontal Editorial card-side) */}
      <section className="catalog-content catalog-content--food max-w-7xl mx-auto px-4 py-12">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-7">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
              Rekomendasi Restoran &amp; UMKM Kuliner
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Menampilkan <strong className="text-[#a08145] dark:text-[#dec684]">{isLoading ? '...' : pagination.totalItems}</strong> tempat makan halal
            </p>
          </div>

          <div className="flex items-center gap-2">
            {(keyword || kategori !== 'Semua' || kecamatan !== 'Semua' || statusSertifikasi !== 'Semua') && (
              <button
                type="button"
                onClick={handleReset}
                className="btn btn-sm btn-ghost text-slate-500 rounded-xl gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            )}
            <div className="join border border-[#e8dfcf] dark:border-[#223831] rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`btn btn-sm join-item border-0 gap-1.5 ${
                  viewMode === 'grid'
                    ? 'bg-[#a08145] text-white'
                    : 'bg-white dark:bg-[#14231e] text-slate-600 dark:text-slate-300'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" /> Daftar
              </button>
              <button
                type="button"
                onClick={() => setViewMode('map')}
                className={`btn btn-sm join-item border-0 gap-1.5 ${
                  viewMode === 'map'
                    ? 'bg-[#a08145] text-white'
                    : 'bg-white dark:bg-[#14231e] text-slate-600 dark:text-slate-300'
                }`}
              >
                <MapIcon className="w-3.5 h-3.5" /> Peta
              </button>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="card card-side bg-base-100 h-44 animate-pulse overflow-hidden rounded-2xl">
                <div className="skeleton w-44 h-full rounded-none" />
                <div className="card-body gap-3 p-5">
                  <div className="skeleton h-4 w-3/4 rounded" />
                  <div className="skeleton h-3 w-1/2 rounded" />
                  <div className="skeleton h-3 w-full rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="card bg-white dark:bg-[#14231e] border border-[#e8dfcf] dark:border-[#223831] p-12 text-center rounded-2xl">
            <Utensils className="w-10 h-10 text-[#a08145] mx-auto mb-3 opacity-60" />
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">Restoran Tidak Ditemukan</h3>
            <p className="text-sm text-slate-500 mt-1 mb-4">Coba ganti kata kunci atau reset filter yang aktif.</p>
            <button
              type="button"
              onClick={handleReset}
              className="btn btn-sm bg-[#a08145] text-white border-0 rounded-xl mx-auto"
            >
              Reset Filter
            </button>
          </div>
        ) : viewMode === 'map' ? (
          <div className="card bg-white dark:bg-[#14231e] border border-[#e8dfcf] dark:border-[#223831] rounded-2xl p-4 shadow-md">
            <DirectoryMap markers={mapMarkers} height="h-[520px]" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {items.map((item) => (
                <Link
                  key={item.id}
                  to={`/direktori/kuliner/${item.id}`}
                  className="card sm:card-side bg-white dark:bg-[#14231e] shadow-md hover:shadow-xl border border-[#e8dfcf] dark:border-[#223831] overflow-hidden group transition-all duration-200 hover:-translate-y-0.5 rounded-2xl"
                >
                  <div className="relative sm:w-52 h-48 sm:h-auto flex-shrink-0 overflow-hidden">
                    <figure className="w-full h-full">
                      <ImgWithFallback
                        src={item.foto || item.fotoUtama}
                        alt={item.namaRestoran}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    </figure>
                    <span
                      className={`absolute top-3 left-3 badge badge-sm h-auto py-1 px-2.5 border-0 font-bold gap-1 shadow-md ${getStatusStyle(
                        item.statusSertifikasi
                      )}`}
                    >
                      <Award className="w-3 h-3 flex-shrink-0" /> {item.statusSertifikasi}
                    </span>
                  </div>

                  <div className="card-body p-5 justify-between gap-3">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-[#a08145] dark:text-[#dec684]">
                          {item.kategoriKuliner}
                        </span>
                        {item.rataRataRating && (
                          <span className="flex items-center gap-1 font-bold text-amber-500">
                            <Star className="w-3.5 h-3.5 fill-amber-400" /> {item.rataRataRating}
                          </span>
                        )}
                      </div>

                      <h3 className="text-lg font-black text-slate-900 dark:text-white leading-snug line-clamp-2 group-hover:text-[#1b6a54] dark:group-hover:text-[#dec684] transition">
                        {item.namaRestoran}
                      </h3>

                      <p className="text-xs text-slate-500 dark:text-slate-400 flex items-start gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#a08145] dark:text-[#dec684] mt-0.5 flex-shrink-0" />
                        <span className="line-clamp-2">
                          {item.alamat} ({item.kecamatan})
                        </span>
                      </p>

                      {item.nomorSertifikatHalal && (
                        <p className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-900/25 text-[#1b6a54] dark:text-[#dec684]">
                          <FileCheck2 className="w-3.5 h-3.5" /> {item.nomorSertifikatHalal}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-emerald-900/30 text-xs">
                      <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {item.jamOperasional}
                        </span>
                        <span className="font-bold text-slate-800 dark:text-white">
                          {item.kisaranHarga}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 font-bold text-[#1b6a54] dark:text-[#dec684]">
                        {item.fotoSertifikat ? (
                          <>
                            <ShieldCheck className="w-3.5 h-3.5" /> Bukti Halal
                          </>
                        ) : (
                          <>
                            Detail <ChevronRight className="w-3.5 h-3.5" />
                          </>
                        )}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {pagination.totalPages > 1 && (
              <div className="flex justify-center mt-10">
                <div className="join shadow-sm">
                  <button
                    type="button"
                    disabled={pagination.currentPage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="btn join-item bg-white dark:bg-[#14231e] border-[#e8dfcf] dark:border-[#223831]"
                  >
                    «
                  </button>
                  {Array.from({ length: pagination.totalPages }).map((_, idx) => {
                    const pNum = idx + 1;
                    return (
                      <button
                        key={pNum}
                        type="button"
                        onClick={() => setPage(pNum)}
                        className={`btn join-item border-[#e8dfcf] dark:border-[#223831] ${
                          pagination.currentPage === pNum
                            ? 'bg-[#a08145] text-white border-[#a08145]'
                            : 'bg-white dark:bg-[#14231e] text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {pNum}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    disabled={pagination.currentPage >= pagination.totalPages}
                    onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                    className="btn join-item bg-white dark:bg-[#14231e] border-[#e8dfcf] dark:border-[#223831]"
                  >
                    »
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </PublicLayout>
  );
};

export default KulinerPage;
