import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  MapPin,
  Award,
  Utensils,
  Compass,
  RotateCcw,
  Map as MapIcon,
  LayoutGrid,
  Clock,
  Star,
} from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import { ImgWithFallback, SkeletonCard } from '../../components/ui/ContentCard';
import DirectoryMap from '../../components/ui/DirectoryMap';
import { fetchDirectoryList } from '../../services/directoryService';
import useDocumentTitle from '../../hooks/useDocumentTitle';

const KECAMATAN_LIST = [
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

const KATEGORI_KULINER = [
  'Semua',
  'Restoran Korea Halal',
  'F&B Lokal Depok',
  'Cafe Ramah Muslim',
  'Fast Food Halal',
];

const KATEGORI_WISATA = [
  'Semua',
  'Wisata Alam',
  'Wisata Religi',
  'Wisata Budaya',
  'Wisata Keluarga',
];

const STATUS_SERTIFIKASI = [
  'Semua',
  'Terverifikasi BPJPH',
  'Self Declare',
  'Proses',
];

const getStatusBadgeClass = (status) => {
  if (status === 'Terverifikasi BPJPH') return 'badge-success text-white';
  if (status === 'Self Declare') return 'badge-info text-white';
  return 'badge-warning text-slate-900';
};

const DirektoriCatalog = ({ defaultTab = 'kuliner' }) => {
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [keyword, setKeyword] = useState('');
  const [debouncedKeyword, setDebouncedKeyword] = useState('');
  const [kategori, setKategori] = useState('Semua');
  const [kecamatan, setKecamatan] = useState('Semua');
  const [statusSertifikasi, setStatusSertifikasi] = useState('Semua');
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'map'

  const [items, setItems] = useState([]);
  const [allFiltered, setAllFiltered] = useState([]);
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1, totalItems: 0, limit: 8 });
  const [isLoading, setIsLoading] = useState(true);

  useDocumentTitle(
    activeTab === 'wisata'
      ? 'Direktori Wisata Halal — Halal Channel'
      : 'Direktori Kuliner Halal — Halal Channel'
  );

  // Sinkronkan tab jika rute berubah (/kuliner vs /wisata vs /direktori)
  useEffect(() => {
    setActiveTab(defaultTab);
    setKategori('Semua');
    setStatusSertifikasi('Semua');
    setPage(1);
  }, [defaultTab]);

  // Debounce pencarian 300ms
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedKeyword(keyword);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [keyword]);

  // Fetch data direktori (API + Dummy Fallback)
  useEffect(() => {
    let ignore = false;
    setIsLoading(true);

    fetchDirectoryList(activeTab, {
      q: debouncedKeyword,
      kategori,
      kecamatan,
      statusSertifikasi,
      page,
      limit: 8,
    })
      .then((res) => {
        if (!ignore) {
          setItems(res.data || []);
          setAllFiltered(res.allFiltered || res.data || []);
          setPagination(res.pagination || { currentPage: 1, totalPages: 1, totalItems: 0, limit: 8 });
        }
      })
      .finally(() => {
        if (!ignore) setIsLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [activeTab, debouncedKeyword, kategori, kecamatan, statusSertifikasi, page]);

  const handleTabSwitch = (tab) => {
    setActiveTab(tab);
    setKategori('Semua');
    setStatusSertifikasi('Semua');
    setPage(1);
  };

  const handleResetFilters = () => {
    setKeyword('');
    setDebouncedKeyword('');
    setKategori('Semua');
    setKecamatan('Semua');
    setStatusSertifikasi('Semua');
    setPage(1);
  };

  const kategoriOptions = activeTab === 'wisata' ? KATEGORI_WISATA : KATEGORI_KULINER;

  const mapMarkers = allFiltered.map((item) => ({
    id: item.id,
    latitude: item.latitude,
    longitude: item.longitude,
    title: activeTab === 'wisata' ? item.namaDestinasi : item.namaRestoran,
    subtitle: activeTab === 'wisata' ? item.lokasi : item.alamat,
    badge: activeTab === 'wisata' ? item.kategoriWisata : item.statusSertifikasi,
  }));

  return (
    <PublicLayout>
      {/* Hero Banner Direktori Terpadu dengan Background Gambar */}
      <section className="catalog-page catalog-page--directory relative py-16 sm:py-20 px-4 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?w=1600&q=80"
          alt="Direktori Halal"
          className="absolute inset-0 w-full h-full object-cover scale-105"
        />
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(135deg, rgba(15,25,21,0.92) 0%, rgba(27,106,84,0.85) 55%, rgba(15,25,21,0.9) 100%)' }}
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-5xl mx-auto text-center">
          <span className="badge badge-sm bg-[#dec684]/20 text-[#dec684] border-[#dec684]/40 font-bold mb-4 px-3.5 py-3 backdrop-blur-sm">
            Pusat Direktori Terpadu &amp; Geolokasi
          </span>
          <h1 className="text-3xl sm:text-5xl font-black text-[#f9f6ef] mb-4 tracking-tight">
            Jelajahi <span className="text-[#dec684]">Ekosistem Halal</span> Kota Depok
          </h1>
          <p className="text-[#f9f6ef]/85 text-sm sm:text-base max-w-2xl mx-auto mb-7 leading-relaxed">
            Satu pusat pencarian terintegrasi untuk memverifikasi kuliner bersertifikat BPJPH sekaligus menemukan destinasi wisata ramah Muslim dengan peta interaktif.
          </p>

          {/* Mini Highlight Pills */}
          <div className="flex flex-wrap justify-center gap-2.5 mb-7 text-xs font-semibold text-[#f9f6ef]">
            <span className="px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15">
              ✓ Terverifikasi BPJPH RI
            </span>
            <span className="px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15">
              ✓ Peta Sebaran Interaktif
            </span>
            <span className="px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15">
              ✓ Fasilitas Ramah Muslim
            </span>
          </div>

          {/* Tabs Mode Direktori (daisyUI tabs-box) */}
          <div className="inline-flex tabs tabs-box bg-[#0f1915]/75 backdrop-blur-md p-1.5 rounded-2xl border border-[#dec684]/30 shadow-xl">
            <button
              type="button"
              onClick={() => handleTabSwitch('kuliner')}
              className={`tab rounded-xl font-bold px-6 gap-2 transition ${
                activeTab === 'kuliner'
                  ? 'tab-active bg-[#dec684] text-[#0f1915]'
                  : 'text-[#f9f6ef]/85 hover:text-white'
              }`}
            >
              <Utensils className="w-4 h-4" /> Kuliner Halal
            </button>
            <button
              type="button"
              onClick={() => handleTabSwitch('wisata')}
              className={`tab rounded-xl font-bold px-6 gap-2 transition ${
                activeTab === 'wisata'
                  ? 'tab-active bg-[#dec684] text-[#0f1915]'
                  : 'text-[#f9f6ef]/85 hover:text-white'
              }`}
            >
              <Compass className="w-4 h-4" /> Wisata Halal
            </button>
          </div>
        </div>
      </section>

      {/* Panel Pencarian & Filter Multi-Kriteria */}
      <section className="catalog-content catalog-content--directory max-w-7xl mx-auto px-4 -mt-6 relative z-20">
        <div className="card bg-white dark:bg-[#14231e] shadow-xl border border-[#e8dfcf] dark:border-[#223831] rounded-2xl p-4 sm:p-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
            {/* Search input */}
            <div className={activeTab === 'kuliner' ? 'lg:col-span-4' : 'lg:col-span-6'}>
              <label className="input input-bordered w-full flex items-center gap-2 rounded-xl bg-[#f9f6ef]/50 dark:bg-[#1a2d27] border-slate-300 dark:border-[#28443b]">
                <Search className="w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder={
                    activeTab === 'wisata'
                      ? 'Cari destinasi wisata atau lokasi...'
                      : 'Cari nama restoran, menu, atau jalan...'
                  }
                  className="grow text-sm bg-transparent outline-none text-slate-900 dark:text-white"
                />
              </label>
            </div>

            {/* Kategori */}
            <div className="lg:col-span-3">
              <select
                value={kategori}
                onChange={(e) => {
                  setKategori(e.target.value);
                  setPage(1);
                }}
                className="select select-bordered w-full rounded-xl bg-[#f9f6ef]/50 dark:bg-[#1a2d27] border-slate-300 dark:border-[#28443b] text-sm font-semibold text-slate-800 dark:text-white"
              >
                {kategoriOptions.map((k) => (
                  <option key={k} value={k}>
                    {k === 'Semua' ? 'Semua Kategori' : k}
                  </option>
                ))}
              </select>
            </div>

            {/* Kecamatan */}
            <div className="lg:col-span-2">
              <select
                value={kecamatan}
                onChange={(e) => {
                  setKecamatan(e.target.value);
                  setPage(1);
                }}
                className="select select-bordered w-full rounded-xl bg-[#f9f6ef]/50 dark:bg-[#1a2d27] border-slate-300 dark:border-[#28443b] text-sm font-semibold text-slate-800 dark:text-white"
              >
                {KECAMATAN_LIST.map((kec) => (
                  <option key={kec} value={kec}>
                    {kec === 'Semua' ? 'Semua Wilayah' : kec}
                  </option>
                ))}
              </select>
            </div>

            {/* Status Sertifikasi BPJPH (khusus tab Kuliner) */}
            {activeTab === 'kuliner' && (
              <div className="lg:col-span-3">
                <select
                  value={statusSertifikasi}
                  onChange={(e) => {
                    setStatusSertifikasi(e.target.value);
                    setPage(1);
                  }}
                  className="select select-bordered w-full rounded-xl bg-[#f9f6ef]/50 dark:bg-[#1a2d27] border-slate-300 dark:border-[#28443b] text-sm font-semibold text-slate-800 dark:text-white"
                >
                  {STATUS_SERTIFIKASI.map((s) => (
                    <option key={s} value={s}>
                      {s === 'Semua' ? 'Semua Status Halal' : s}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Hasil & Toolbar */}
      <section className="catalog-content catalog-content--directory max-w-7xl mx-auto px-4 py-10">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <p className="text-sm text-slate-600 dark:text-slate-300 font-medium">
            Menampilkan{' '}
            <strong className="text-[#1b6a54] dark:text-[#dec684]">
              {isLoading ? '...' : pagination.totalItems}
            </strong>{' '}
            {activeTab === 'wisata' ? 'destinasi wisata halal' : 'tempat kuliner halal'}
          </p>

          <div className="flex items-center gap-2">
            {(keyword || kategori !== 'Semua' || kecamatan !== 'Semua' || statusSertifikasi !== 'Semua') && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="btn btn-sm btn-ghost text-slate-500 hover:text-[#1b6a54] rounded-xl gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset Filter
              </button>
            )}

            <div className="join border border-slate-200 dark:border-[#223831] rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`btn btn-sm join-item border-0 gap-1.5 ${
                  viewMode === 'grid'
                    ? 'bg-[#1b6a54] text-white'
                    : 'bg-white dark:bg-[#14231e] text-slate-600 dark:text-slate-300'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" /> Katalog
              </button>
              <button
                type="button"
                onClick={() => setViewMode('map')}
                className={`btn btn-sm join-item border-0 gap-1.5 ${
                  viewMode === 'map'
                    ? 'bg-[#1b6a54] text-white'
                    : 'bg-white dark:bg-[#14231e] text-slate-600 dark:text-slate-300'
                }`}
              >
                <MapIcon className="w-3.5 h-3.5" /> Peta Sebaran
              </button>
            </div>
          </div>
        </div>

        {/* Loading / Empty / Grid / Map */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <SkeletonCard count={8} />
          </div>
        ) : items.length === 0 ? (
          <div className="alert bg-white dark:bg-[#14231e] border border-[#e8dfcf] dark:border-[#223831] rounded-2xl p-8 flex flex-col items-center text-center gap-3 shadow-sm">
            <MapPin className="w-10 h-10 text-[#a08145] dark:text-[#dec684] opacity-70" />
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Data Direktori Tidak Ditemukan
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Coba ubah kata kunci pencarian atau atur ulang kombinasi filter kecamatan dan kategori.
              </p>
            </div>
            <button
              type="button"
              onClick={handleResetFilters}
              className="btn btn-sm bg-[#1b6a54] hover:bg-[#145241] text-white border-0 rounded-xl gap-1.5 mt-2"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Semua Filter
            </button>
          </div>
        ) : viewMode === 'map' ? (
          <div className="card bg-white dark:bg-[#14231e] border border-[#e8dfcf] dark:border-[#223831] rounded-2xl p-4 shadow-md">
            <DirectoryMap markers={mapMarkers} height="h-[520px]" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {items.map((item) => {
                const title = activeTab === 'wisata' ? item.namaDestinasi : item.namaRestoran;
                const imgSrc = activeTab === 'wisata' ? item.foto || item.fotoDestinasi : item.foto || item.fotoUtama;
                const badgeText = activeTab === 'wisata' ? item.kategoriWisata : item.statusSertifikasi;
                const badgeClass =
                  activeTab === 'wisata'
                    ? 'bg-[#1b6a54] text-white'
                    : getStatusBadgeClass(item.statusSertifikasi);

                return (
                  <Link
                    key={item.id}
                    to={`/direktori/${activeTab}/${item.id}`}
                    className="card bg-base-100 dark:bg-[#14231e] shadow-md hover:shadow-xl border border-[#e8dfcf] dark:border-[#223831] overflow-hidden group transition-all duration-200 hover:-translate-y-1 rounded-2xl"
                  >
                    <figure className="relative aspect-video overflow-hidden">
                      <ImgWithFallback
                        src={imgSrc}
                        alt={title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      {badgeText && (
                        <span className={`absolute top-3 left-3 badge badge-sm border-0 font-bold gap-1 ${badgeClass}`}>
                          <Award className="w-3 h-3" /> {badgeText}
                        </span>
                      )}
                    </figure>

                    <div className="card-body p-4 gap-2">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#a08145] dark:text-[#dec684] font-bold">
                        <span className="truncate">
                          {activeTab === 'wisata' ? item.kecamatan : item.kategoriKuliner}
                        </span>
                        {item.rataRataRating && (
                          <span className="flex items-center gap-1 text-amber-500 flex-shrink-0">
                            <Star className="w-3.5 h-3.5 fill-amber-400" /> {item.rataRataRating}
                          </span>
                        )}
                      </div>

                      <h3 className="font-bold text-slate-900 dark:text-white text-base leading-snug line-clamp-2">
                        {title}
                      </h3>

                      <p className="text-xs text-slate-500 dark:text-slate-400 flex items-start gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#1b6a54] dark:text-[#dec684] mt-0.5 flex-shrink-0" />
                        <span className="line-clamp-2">
                          {activeTab === 'wisata' ? item.lokasi : item.alamat}
                        </span>
                      </p>

                      <div className="mt-auto pt-2 border-t border-slate-100 dark:border-emerald-900/30 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {activeTab === 'wisata' ? item.jamBuka : item.jamOperasional}
                        </span>
                        <span className="font-bold text-[#1b6a54] dark:text-[#dec684]">
                          {activeTab === 'wisata' ? item.hargaTiket : item.kisaranHarga}
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>

            {/* Pagination (daisyUI join) */}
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
                            ? 'bg-[#1b6a54] text-white border-[#1b6a54]'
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

export default DirektoriCatalog;
