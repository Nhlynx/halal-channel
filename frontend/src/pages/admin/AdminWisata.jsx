import { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import ContentEditorModal from '../../components/admin/ContentEditorModal';
import {
  Plus,
  Compass,
  MapPin,
  Clock,
  Edit2,
  Trash2,
  X,
  Loader2,
  Search,
} from 'lucide-react';

const KATEGORI = [
  'Wisata Alam',
  'Wisata Religi',
  'Wisata Budaya',
  'Wisata Keluarga',
  'Wisata Sejarah & Warisan Islam',
];

const KEAMATAN = ['Sawangan', 'Beji', 'Pancoran Mas', 'Cimanggis', 'Sukmajaya', 'Cinere'];

const FACILITIES = [
  'Musholla Bersih',
  'Tempat Wudhu Terpisah',
  'Kuliner Halal',
  'Toilet Ramah Muslim',
];

const INITIAL_FORM = {
  namaDestinasi: '',
  kategoriWisata: 'Wisata Alam',
  lokasi: '',
  kecamatan: 'Sawangan',
  latitude: '-6.4214',
  longitude: '106.7645',
  jamBuka: '08:00 - 17:00 WIB',
  hargaTiket: 'Gratis',
  deskripsi: '',
  statusVerifikasi: 'VERIFIED',
  fasilitas: ['Musholla Bersih', 'Tempat Wudhu Terpisah', 'Kuliner Halal'],
  foto: '',
};

const SECTIONS = [
  {
    id: 'identitas',
    label: 'Identitas & Lokasi',
    description: 'Nama destinasi, kategori, alamat, jam buka, dan harga tiket.',
    fields: [
      { name: 'namaDestinasi', label: 'Nama Destinasi Wisata', required: true, full: true, placeholder: 'Contoh: Situ Pengasinan Wisata Religi Depok' },
      {
        name: 'kategoriWisata', label: 'Kategori Wisata', type: 'select',
        options: KATEGORI.map((c) => ({ value: c, label: c })),
      },
      {
        name: 'kecamatan', label: 'Kecamatan Depok', type: 'select',
        options: KEAMATAN.map((k) => ({ value: k, label: k })),
      },
      { name: 'lokasi', label: 'Alamat / Lokasi Lengkap', type: 'textarea', rows: 2, full: true, placeholder: 'Jl. Pengasinan Raya, Sawangan, Kota Depok' },
      { name: 'jamBuka', label: 'Jam Operasional', placeholder: '07:00 - 17:30 WIB' },
      { name: 'hargaTiket', label: 'Harga Tiket Masuk', placeholder: 'Rp 5.000 / orang atau Gratis' },
    ],
  },
  {
    id: 'deskripsi',
    label: 'Deskripsi & Fasilitas',
    description: 'Ceritakan daya tarik destinasi dan pilih fasilitas ibadah yang tersedia.',
    fields: [
      {
        name: 'deskripsi', label: 'Deskripsi & Daya Tarik', type: 'richtext', full: true, minHeight: 260,
        placeholder: 'Informasi keindahan alam, kegiatan, dan kemudahan fasilitas ibadah...',
        hint: 'Mendukung teks tebal, ukuran huruf, judul, daftar, dan tautan.',
      },
      {
        name: 'fasilitas', label: 'Fasilitas Ibadah & Ramah Muslim', type: 'checkboxGroup', full: true,
        options: FACILITIES,
      },
    ],
  },
  {
    id: 'lokasi',
    label: 'Peta & Publikasi',
    description: 'Tentukan titik koordinat pada peta, status verifikasi, dan foto destinasi.',
    fields: [
      { name: 'latitude', label: 'Latitude', type: 'number', step: 'any', placeholder: '-6.4214' },
      { name: 'longitude', label: 'Longitude', type: 'number', step: 'any', placeholder: '106.7645' },
      {
        name: 'peta', label: 'Titik Lokasi pada Peta', type: 'map', full: true,
        titleKey: 'namaDestinasi', subtitleKey: 'lokasi',
        hint: 'Klik peta untuk mengisi koordinat secara otomatis.',
      },
      {
        name: 'statusVerifikasi', label: 'Status Verifikasi', type: 'select',
        options: [
          { value: 'VERIFIED', label: 'VERIFIED — Disetujui Publik' },
          { value: 'IN_REVIEW', label: 'IN_REVIEW — Menunggu Audit' },
          { value: 'DRAFT', label: 'DRAFT — Arsip Internal' },
        ],
      },
      {
        name: 'foto', label: 'Foto Destinasi Wisata', type: 'image', full: true,
        placeholder: 'https://images.unsplash.com/photo-...?w=800&q=80',
      },
    ],
  },
];

const AdminWisata = () => {
  useDocumentTitle('Wisata Halal');

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [kategoriFilter, setKategoriFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [formData, setFormData] = useState(INITIAL_FORM);

  const fetchData = useCallback(async () => {
    try {
      const res = await api.get('/admin/wisata');
      if (res.data?.success) setItems(res.data.data);
    } catch (err) {
      console.error('Error memuat data wisata:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    api.get('/admin/wisata')
      .then((res) => { if (!ignore && res.data?.success) setItems(res.data.data); })
      .catch((err) => console.error('Gagal mengambil wisata:', err))
      .finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, []);

  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormData(INITIAL_FORM);
    setFormError('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setFormData({
      namaDestinasi: item.namaDestinasi || '',
      kategoriWisata: item.kategoriWisata || 'Wisata Alam',
      lokasi: item.lokasi || '',
      kecamatan: item.kecamatan || 'Sawangan',
      latitude: item.latitude ? String(item.latitude) : '-6.4214',
      longitude: item.longitude ? String(item.longitude) : '106.7645',
      jamBuka: item.jamBuka || '08:00 - 17:00 WIB',
      hargaTiket: item.hargaTiket || 'Gratis',
      deskripsi: item.deskripsi || '',
      statusVerifikasi: item.statusVerifikasi || 'VERIFIED',
      fasilitas: Array.isArray(item.fasilitas) ? item.fasilitas : [],
      foto: item.foto || item.fotoDestinasi || '',
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Yakin ingin menghapus destinasi '${title}'?`)) return;
    try {
      await api.delete(`/admin/wisata/${id}`);
      fetchData();
    } catch {
      alert('Gagal menghapus destinasi wisata.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.namaDestinasi.trim()) {
      setFormError('Nama destinasi wisata halal wajib diisi.');
      return;
    }
    setSubmitting(true);
    setFormError('');
    try {
      const payload = { ...formData };
      delete payload.peta;
      if (editingItem) {
        await api.put(`/admin/wisata/${editingItem.id}`, payload);
      } else {
        await api.post('/admin/wisata', payload);
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Gagal menyimpan destinasi wisata.');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredItems = items.filter((item) => {
    const matchKategori = kategoriFilter === 'ALL' ? true : item.kategoriWisata === kategoriFilter;
    const matchSearch = searchQuery.trim() === ''
      ? true
      : item.namaDestinasi?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.lokasi?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.kecamatan?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchKategori && matchSearch;
  });

  return (
    <div>
      <AdminPageHeader
        eyebrow="Direktori Kota Depok"
        title="Wisata Halal"
        description="Katalog objek wisata ramah Muslim dan verifikasi ketersediaan fasilitas ibadah di Kota Depok."
        actions={
          <button
            type="button"
            onClick={handleOpenAdd}
            className="btn gap-2 bg-[var(--admin-accent)] hover:bg-[var(--admin-accent-hover)] text-white border-none"
          >
            <Plus className="w-4 h-4" /> Tambah Destinasi
          </button>
        }
      />

      <div className="admin-panel p-3.5 mb-4 flex flex-col sm:flex-row sm:items-center gap-3">
        <label className="input input-bordered flex items-center gap-2 flex-1 h-auto px-3 py-2 rounded-[6px] bg-[var(--admin-surface)] border-[var(--admin-line-strong)]">
          <Search className="w-4 h-4 text-[var(--admin-muted)]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari destinasi, lokasi, atau kecamatan..."
            className="grow text-sm bg-transparent outline-none"
          />
          {searchQuery && (
            <button type="button" onClick={() => setSearchQuery('')} className="text-[var(--admin-muted)]">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </label>
        <select
          value={kategoriFilter}
          onChange={(e) => setKategoriFilter(e.target.value)}
          className="select select-bordered px-3 py-2 h-auto rounded-[6px] text-sm bg-[var(--admin-surface)] border-[var(--admin-line-strong)] sm:min-w-[200px]"
        >
          <option value="ALL">Semua Kategori</option>
          {KATEGORI.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        {(searchQuery || kategoriFilter !== 'ALL') && (
          <span className="text-xs font-semibold text-[var(--admin-muted)] whitespace-nowrap">
            {filteredItems.length} hasil
          </span>
        )}
      </div>

      <div className="admin-panel overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-[var(--admin-muted)]">
            <Loader2 className="w-6 h-6 animate-spin mx-auto text-[var(--admin-accent)] mb-2" />
            <p className="text-sm">Memuat katalog wisata...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table w-full">
              <thead>
                <tr>
                  <th>Destinasi & Kategori</th>
                  <th>Lokasi</th>
                  <th>Fasilitas Ibadah</th>
                  <th>Tiket & Jam</th>
                  <th>Status</th>
                  <th className="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.length > 0 ? (
                  filteredItems.map((item) => (
                    <tr key={item.id}>
                      <td className="max-w-xs">
                        <div className="font-bold text-[var(--admin-ink)] leading-snug">{item.namaDestinasi}</div>
                        <div className="text-[11px] font-semibold text-[var(--admin-accent)] mt-1">{item.kategoriWisata}</div>
                      </td>
                      <td className="max-w-[220px]">
                        <div className="flex items-start gap-1.5 text-[var(--admin-muted)]">
                          <MapPin className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                          <span className="truncate">{item.lokasi} ({item.kecamatan})</span>
                        </div>
                      </td>
                      <td className="max-w-[240px]">
                        <div className="flex flex-wrap gap-1">
                          {Array.isArray(item.fasilitas) && item.fasilitas.map((f, idx) => (
                            <span key={idx} className="badge text-[10px] font-semibold px-2 py-0.5">{f}</span>
                          ))}
                        </div>
                      </td>
                      <td className="whitespace-nowrap">
                        <div className="font-bold text-[var(--admin-ink)]">{item.hargaTiket}</div>
                        <div className="text-[11px] text-[var(--admin-muted)] flex items-center gap-1 mt-0.5">
                          <Clock className="w-3 h-3" /> {item.jamBuka}
                        </div>
                      </td>
                      <td>
                        <span className={`admin-pill ${
                          item.statusVerifikasi === 'VERIFIED' ? 'admin-pill--verified'
                            : item.statusVerifikasi === 'IN_REVIEW' ? 'admin-pill--review'
                            : 'admin-pill--draft'
                        }`}>
                          {item.statusVerifikasi}
                        </span>
                      </td>
                      <td className="text-right">
                        <div className="inline-flex items-center gap-0.5">
                          <button type="button" onClick={() => handleOpenEdit(item)} className="admin-action-button admin-action-button--edit" title="Edit wisata" aria-label="Edit wisata">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button type="button" onClick={() => handleDelete(item.id, item.namaDestinasi)} className="admin-action-button admin-action-button--delete" title="Hapus wisata" aria-label="Hapus wisata">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="py-16 text-center text-[var(--admin-muted)]">
                      <Compass className="w-8 h-8 mx-auto mb-2 opacity-30" />
                      {searchQuery || kategoriFilter !== 'ALL'
                        ? 'Tidak ada destinasi wisata yang cocok dengan filter.'
                        : 'Belum ada objek wisata ramah Muslim yang terdaftar.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ContentEditorModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        eyebrow="Editor Direktori"
        title={editingItem ? 'Edit Destinasi Wisata Halal' : 'Tambah Destinasi Wisata'}
        subtitle="Susun deskripsi daya tarik, fasilitas ibadah, dan titik lokasi destinasi."
        sections={SECTIONS}
        formData={formData}
        setFormData={setFormData}
        onSubmit={handleSubmit}
        submitting={submitting}
        error={formError}
        submitLabel={editingItem ? 'Simpan Perubahan' : 'Tambah Wisata'}
      />
    </div>
  );
};

export default AdminWisata;
