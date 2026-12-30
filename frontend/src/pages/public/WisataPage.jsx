import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Search,
  Compass,
  RotateCcw,
  LayoutGrid,
  Map as MapIcon,
  ShieldCheck,
  Clock,
  Ticket,
} from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import { ImgWithFallback } from '../../components/ui/ContentCard';
import DirectoryMap from '../../components/ui/DirectoryMap';
import { fetchDirectoryList } from '../../services/directoryService';
import useDocumentTitle from '../../hooks/useDocumentTitle';

const KATEGORI = ['Semua', 'Wisata Alam', 'Wisata Religi', 'Wisata Budaya', 'Wisata Keluarga'];
const KECAMATAN = [
  'Semua',
  'Limo',
  'Cilodong',
  'Sawangan',
  'Beji',
  'Sukmajaya',
  'Pancoran Mas',
  'Cinere',
  'Tapos',
  'Cimanggis',
  'Cipayung',
  'Bojongsari',
];

const WisataPage = () => {
  useDocumentTitle('Wisata Halal & Ramah Muslim — Halal Channel');

  const [keyword, setKeyword] = useState('');
  const [debouncedKeyword, setDebouncedKeyword] = useState('');
  const [kategori, setKategori] = useState('Semua');
  const [kecamatan, setKecamatan] = useState('Semua');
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
    fetchDirectoryList('wisata', {
      q: debouncedKeyword,
      kategori,
      kecamatan,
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
  }, [debouncedKeyword, kategori, kecamatan, page]);

  const handleReset = () => {
    setKeyword('');
    setDebouncedKeyword('');
    setKategori('Semua');
    setKecamatan('Semua');
    setPage(1);
  };

  const mapMarkers = allFiltered.map((w) => ({
    id: w.id,
    latitude: w.latitude,
    longitude: w.longitude,
    title: w.namaDestinasi,
    subtitle: w.lokasi,
    badge: w.kategoriWisata,
  }));

  return (
    <PublicLayout>
      {/* Hero Wisata: Nuansa Travel Explorer / Nature & Emerald Atmospheric */}
      <section className="catalog-page catalog-page--travel relative py-20 sm:py-24 px-4 text-center overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1519331379826-f10be5486c6f?w=1600&q=80"
          alt="Wisata Halal"
          className="absolute inset-0 w-full h-full object-cover scale-105"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(6,44,34,0.82) 0%, rgba(27,106,84,0.72) 50%, rgba(15,25,21,0.94) 100%)',
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-4xl mx-auto">
          <span className="badge bg-white/15 backdrop-blur-md text-[#f9f6ef] border-white/30 font-bold mb-4 px-4 py-3 gap-1.5">
            <Compass className="w-3.5 h-3.5 text-[#dec684]" /> Eksplorasi Destinasi Ramah Muslim
          </span>
          <h1 className="text-3xl sm:text-5xl font-black text-white mb-4 tracking-tight leading-tight">
            Liburan Nyaman &amp; <span className="text-[#dec684]">Ibadah Terjaga</span>
          </h1>
          <p className="text-white/85 mb-8 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            Kurasi taman kota, masjid ikonik, dan wisata keluarga di Depok yang dilengkapi fasilitas musholla bersih, tempat wudhu terpisah, serta akses kuliner halal.
          </p>

          {/* Search Bar Kapsul Travel */}
          <div className="bg-white/95 dark:bg-[#14231e]/95 backdrop-blur-md p-2.5 rounded-2xl shadow-2xl border border-white/30 max-w-3xl mx-auto grid grid-cols-1 sm:grid-cols-12 gap-2">
            <label className="input input-ghost sm:col-span-6 flex items-center gap-2 bg-transparent focus-within:bg-transparent">
              <Search className="w-4 h-4 text-[#1b6a54] dark:text-[#dec684]" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Cari masjid, taman, atau lokasi..."
                className="grow text-sm outline-none text-slate-900 dark:text-white"
              />
            </label>
            <select
              value={kecamatan}
              onChange={(e) => {
                setKecamatan(e.target.value);
                setPage(1);
              }}
              className="select select-bordered sm:col-span-3 rounded-xl bg-[#f9f6ef]/70 dark:bg-[#1a2d27] border-slate-200 dark:border-[#28443b] text-xs font-bold text-slate-800 dark:text-white"
            >
              {KECAMATAN.map((kec) => (
                <option key={kec} value={kec}>
                  {kec === 'Semua' ? 'Semua Wilayah' : kec}
                </option>
              ))}
            </select>
            <select
              value={kategori}
              onChange={(e) => {
                setKategori(e.target.value);
                setPage(1);
              }}
              className="select select-bordered sm:col-span-3 rounded-xl bg-[#1b6a54] text-white border-0 text-xs font-bold"
            >
              {KATEGORI.map((k) => (
                <option key={k} value={k}>
                  {k === 'Semua' ? 'Semua Jenis' : k}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Strip Kategori & Mode Tampilan */}
      <section className="catalog-content catalog-content--travel max-w-7xl mx-auto px-4 py-12">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap gap-2">
            {KATEGORI.map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setKategori(k);
                  setPage(1);
                }}
                className={`btn btn-sm rounded-full font-bold border transition ${
                  kategori === k
                    ? 'bg-[#1b6a54] border-[#1b6a54] text-white shadow-md'
                    : 'bg-white dark:bg-[#14231e] border-[#e8dfcf] dark:border-[#223831] text-slate-600 dark:text-slate-300'
                }`}
              >
                {k}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {(keyword || kategori !== 'Semua' || kecamatan !== 'Semua') && (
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
                    ? 'bg-[#1b6a54] text-white'
                    : 'bg-white dark:bg-[#14231e] text-slate-600 dark:text-slate-300'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" /> Galeri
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
                <MapIcon className="w-3.5 h-3.5" /> Peta
              </button>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="skeleton h-80 w-full rounded-3xl" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="card bg-white dark:bg-[#14231e] border border-[#e8dfcf] dark:border-[#223831] p-12 text-center rounded-3xl">
            <Compass className="w-10 h-10 text-[#1b6a54] mx-auto mb-3 opacity-60" />
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">Destinasi Tidak Ditemukan</h3>
            <p className="text-sm text-slate-500 mt-1 mb-4">Ubah kata kunci pencarian atau pilih kategori wisata lainnya.</p>
            <button
              type="button"
              onClick={handleReset}
              className="btn btn-sm bg-[#1b6a54] text-white border-0 rounded-xl mx-auto"
            >
              Reset Filter
            </button>
          </div>
        ) : viewMode === 'map' ? (
          <div className="card bg-white dark:bg-[#14231e] border border-[#e8dfcf] dark:border-[#223831] rounded-3xl p-4 shadow-md">
            <DirectoryMap markers={mapMarkers} height="h-[520px]" />
          </div>
        ) : (
          <>
            {/* Kartu Travel Full-Bleed Imersif */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {items.map((item) => (
                <Link
                  key={item.id}
                  to={`/direktori/wisata/${item.id}`}
                  className="group relative rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 bg-slate-900 flex flex-col justify-between h-96"
                >
                  <ImgWithFallback
                    src={item.foto || item.fotoDestinasi}
                    alt={item.namaDestinasi}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/25" />

                  {/* Badge Atas */}
                  <div className="relative z-10 p-5 flex items-center justify-between gap-2">
                    <span className="badge bg-[#1b6a54]/90 backdrop-blur-md text-white border-0 font-bold px-3 py-3">
                      {item.kategoriWisata}
                    </span>
                    <span className="badge bg-[#f9f6ef]/90 text-[#1b6a54] border-0 font-extrabold px-3 py-3 gap-1">
                      <Ticket className="w-3 h-3" /> {item.hargaTiket || 'Gratis'}
                    </span>
                  </div>

                  {/* Info Bawah Overlay */}
                  <div className="relative z-10 p-5 space-y-3">
                    <div>
                      <p className="text-xs font-semibold text-[#dec684] flex items-center gap-1 mb-1">
                        <MapPin className="w-3.5 h-3.5" /> {item.kecamatan || 'Kota Depok'}
                      </p>
                      <h3 className="text-xl font-black text-white leading-tight line-clamp-2">
                        {item.namaDestinasi}
                      </h3>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {(item.fasilitas || []).slice(0, 3).map((f) => (
                        <span
                          key={f}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-[11px] font-semibold text-white"
                        >
                          <ShieldCheck className="w-3 h-3 text-[#dec684]" /> {f}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-white/15 text-xs text-white/80">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#dec684]" /> {item.jamBuka || '08:00 - 17:00 WIB'}
                      </span>
                      <span className="font-bold text-[#dec684] group-hover:underline">
                        Jelajahi →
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

export default WisataPage;
