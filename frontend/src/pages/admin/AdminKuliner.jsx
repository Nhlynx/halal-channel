import { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import ContentEditorModal from '../../components/admin/ContentEditorModal';
import {
  Plus,
  Search,
  Store,
  ShieldCheck,
  MapPin,
  Edit2,
  Trash2,
  X,
  Loader2,
} from 'lucide-react';

const KATEGORI = [
  'Restoran Korea Halal',
  'F&B Lokal Depok',
  'Cafe Ramah Muslim',
  'Fast Food Halal',
];

const KEAMATAN = [
  'Beji', 'Pancoran Mas', 'Sukmajaya', 'Cimanggis', 'Sawangan',
  'Cinere', 'Limo', 'Bojongsari', 'Cilodong', 'Tapos', 'Cipayung',
];

const INITIAL_FORM = {
  namaRestoran: '',
  kategoriKuliner: 'Restoran Korea Halal',
  statusSertifikasi: 'Terverifikasi BPJPH',
  nomorSertifikatHalal: '',
  fotoSertifikat: '',
  lembagaPenerbit: 'BPJPH RI',
  tanggalTerbitSertifikat: '',
  alamat: '',
  kecamatan: 'Beji',
  latitude: '-6.3688',
  longitude: '106.8332',
  kisaranHarga: '$$',
  jamOperasional: '10:00 - 22:00 WIB',
  statusVerifikasi: 'VERIFIED',
  foto: '',
};

const SECTIONS = [
  {
    id: 'identitas',
    label: 'Identitas & Alamat',
    description: 'Nama tempat makan, kategori, alamat lengkap, dan jam operasional.',
    fields: [
      { name: 'namaRestoran', label: 'Nama Tempat Makan / Restoran', required: true, full: true, placeholder: 'Contoh: Chuseok Korean BBQ Halal' },
      {
        name: 'kategoriKuliner', label: 'Kategori Kuliner', type: 'select',
        options: KATEGORI.map((c) => ({ value: c, label: c })),
      },
      {
        name: 'kecamatan', label: 'Kecamatan Depok', type: 'select',
        options: KEAMATAN.map((k) => ({ value: k, label: k })),
      },
      { name: 'alamat', label: 'Alamat Lengkap', type: 'textarea', rows: 2, full: true, placeholder: 'Jl. Margonda Raya No. 120, Beji, Kota Depok' },
      { name: 'jamOperasional', label: 'Jam Operasional', placeholder: '10:00 - 22:00 WIB' },
      {
        name: 'kisaranHarga', label: 'Kisaran Harga', type: 'select',
        options: [
          { value: '$', label: '$ — Terjangkau (< Rp 30rb)' },
          { value: '$$', label: '$$ — Menengah (Rp 30rb - 100rb)' },
          { value: '$$$', label: '$$$ — Premium (> Rp 100rb)' },
        ],
      },
    ],
  },
  {
    id: 'sertifikasi',
    label: 'Sertifikasi BPJPH',
    description: 'Data sertifikat halal resmi dan dokumen bukti pendukung.',
    fields: [
      {
        name: 'statusSertifikasi', label: 'Status Sertifikasi Halal', type: 'select',
        options: [
          { value: 'Terverifikasi BPJPH', label: 'Terverifikasi BPJPH' },
          { value: 'Self Declare', label: 'Self Declare Halal' },
          { value: 'Proses', label: 'Dalam Proses Uji LPH' },
        ],
      },
      { name: 'nomorSertifikatHalal', label: 'Nomor Sertifikat Halal', placeholder: 'Contoh: ID32110001234560124' },
      { name: 'lembagaPenerbit', label: 'Lembaga Penerbit', placeholder: 'BPJPH RI' },
      { name: 'tanggalTerbitSertifikat', label: 'Tanggal Terbit Sertifikat', type: 'date' },
      {
        name: 'fotoSertifikat', label: 'Foto / Scan Sertifikat Halal', type: 'image', full: true,
        hint: 'Unggah bukti sertifikat resmi atau masukkan URL gambar.',
      },
    ],
  },
  {
    id: 'lokasi',
    label: 'Peta & Publikasi',
    description: 'Tentukan titik lokasi pada peta, status verifikasi, dan foto tempat makan.',
    fields: [
      { name: 'latitude', label: 'Latitude', type: 'number', step: 'any', placeholder: '-6.3688' },
      { name: 'longitude', label: 'Longitude', type: 'number', step: 'any', placeholder: '106.8332' },
      {
        name: 'peta', label: 'Titik Lokasi pada Peta', type: 'map', full: true,
        titleKey: 'namaRestoran', subtitleKey: 'alamat',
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
        name: 'foto', label: 'Foto Restoran / Kuliner', type: 'image', full: true,
        placeholder: 'https://images.unsplash.com/photo-...?w=800&q=80',
      },
    ],
  },
];

const AdminKuliner = () => {
  useDocumentTitle('Kuliner & Resto Korea');

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [kategoriFilter, setKategoriFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [formData, setFormData] = useState(INITIAL_FORM);

  const fetchData = useCallback(async (params = {}) => {
    try {
      const res = await api.get('/admin/kuliner', {
        params: {
          search: params.search || search || undefined,
          kategori: params.kategori || kategoriFilter,
          status: params.status || statusFilter,
        },
      });
      if (res.data?.success) setItems(res.data.data);
    } catch (err) {
      console.error('Error saat mengambil data kuliner:', err);
    } finally {
      setLoading(false);
    }
  }, [search, kategoriFilter, statusFilter]);

  useEffect(() => {
    let ignore = false;
    api.get('/admin/kuliner', { params: { kategori: kategoriFilter, status: statusFilter } })
      .then((res) => { if (!ignore && res.data?.success) setItems(res.data.data); })
      .catch((err) => console.error('Gagal mengambil data:', err))
      .finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, [kategoriFilter, statusFilter]);

  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormData(INITIAL_FORM);
    setFormError('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setFormData({
      namaRestoran: item.namaRestoran || '',
      kategoriKuliner: item.kategoriKuliner || 'Restoran Korea Halal',
      statusSertifikasi: item.statusSertifikasi || 'Terverifikasi BPJPH',
      nomorSertifikatHalal: item.nomorSertifikatHalal || '',
      fotoSertifikat: item.fotoSertifikat || '',
      lembagaPenerbit: item.lembagaPenerbit || 'BPJPH RI',
      tanggalTerbitSertifikat: item.tanggalTerbitSertifikat
        ? String(item.tanggalTerbitSertifikat).slice(0, 10)
        : '',
      alamat: item.alamat || '',
      kecamatan: item.kecamatan || 'Beji',
      latitude: item.latitude ? String(item.latitude) : '-6.3688',
      longitude: item.longitude ? String(item.longitude) : '106.8332',
      kisaranHarga: item.kisaranHarga || '$$',
      jamOperasional: item.jamOperasional || '10:00 - 22:00 WIB',
      statusVerifikasi: item.statusVerifikasi || 'VERIFIED',
      foto: item.foto || item.fotoUtama || '',
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Yakin ingin menghapus tempat makan '${name}'?`)) return;
    try {
      await api.delete(`/admin/kuliner/${id}`);
      fetchData();
    } catch {
      alert('Gagal menghapus data kuliner.');
    }
  };

  const handleToggleStatus = async (item) => {
    const nextStatus = item.statusVerifikasi === 'VERIFIED' ? 'IN_REVIEW' : 'VERIFIED';
    try {
      await api.patch(`/admin/kuliner/${item.id}/status`, { status: nextStatus });
      fetchData();
    } catch {
      alert('Gagal memperbarui status verifikasi.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.namaRestoran.trim()) {
      setFormError('Nama tempat makan/restoran wajib diisi.');
      return;
    }
    setSubmitting(true);
    setFormError('');
    try {
      const payload = { ...formData };
      delete payload.peta;
      if (editingItem) {
        await api.put(`/admin/kuliner/${editingItem.id}`, payload);
      } else {
        await api.post('/admin/kuliner', payload);
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Terjadi kesalahan saat menyimpan data.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchData({ search });
  };

  return (
    <div>
      <AdminPageHeader
        eyebrow="Direktori Kota Depok"
        title="Kuliner & Restoran"
        description="Pengelolaan katalog tempat makan halal, resto Korea, F&B lokal Depok, dan verifikasi sertifikat BPJPH."
        actions={
          <button
            type="button"
            onClick={handleOpenAdd}
            className="btn gap-2 bg-[var(--admin-accent)] hover:bg-[var(--admin-accent-hover)] text-white border-none"
          >
            <Plus className="w-4 h-4" /> Tambah Tempat Makan
          </button>
        }
      />

      <form onSubmit={handleSearchSubmit} className="admin-panel p-3.5 mb-4 flex flex-col lg:flex-row lg:items-center gap-3">
        <label className="input input-bordered flex items-center gap-2 flex-1 h-auto px-3 py-2 rounded-[6px] bg-[var(--admin-surface)] border-[var(--admin-line-strong)]">
          <Search className="w-4 h-4 text-[var(--admin-muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari restoran atau lokasi..."
            className="grow text-sm bg-transparent outline-none"
          />
          {search && (
            <button
              type="button"
              onClick={() => { setSearch(''); fetchData({ search: '' }); }}
              className="text-[var(--admin-muted)]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </label>
        <select
          value={kategoriFilter}
          onChange={(e) => setKategoriFilter(e.target.value)}
          className="select select-bordered px-3 py-2 h-auto rounded-[6px] text-sm bg-[var(--admin-surface)] border-[var(--admin-line-strong)] lg:min-w-[200px]"
        >
          <option value="ALL">Semua Kategori</option>
          {KATEGORI.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="select select-bordered px-3 py-2 h-auto rounded-[6px] text-sm bg-[var(--admin-surface)] border-[var(--admin-line-strong)] lg:min-w-[160px]"
        >
          <option value="ALL">Semua Status</option>
          <option value="VERIFIED">Terverifikasi</option>
          <option value="IN_REVIEW">In Review</option>
          <option value="DRAFT">Draft</option>
        </select>
        <button type="submit" className="btn bg-[var(--admin-surface-alt)] border border-[var(--admin-line)] text-[var(--admin-ink)] text-xs">
          Cari
        </button>
      </form>

      <div className="admin-panel overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-[var(--admin-muted)]">
            <Loader2 className="w-6 h-6 animate-spin mx-auto text-[var(--admin-accent)] mb-2" />
            <p className="text-sm">Memuat katalog kuliner...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table w-full">
              <thead>
                <tr>
                  <th>Nama Tempat & Kategori</th>
                  <th>Sertifikasi BPJPH</th>
                  <th>Alamat</th>
                  <th>Harga & Jam</th>
                  <th>Status</th>
                  <th className="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {items.length > 0 ? (
                  items.map((item) => (
                    <tr key={item.id}>
                      <td className="max-w-xs">
                        <div className="font-bold text-[var(--admin-ink)] leading-snug">{item.namaRestoran}</div>
                        <div className="text-[11px] font-semibold text-[var(--admin-accent)] mt-1">{item.kategoriKuliner}</div>
                      </td>
                      <td>
                        <div className="flex items-center gap-1.5 font-semibold whitespace-nowrap">
                          <ShieldCheck className="w-3.5 h-3.5 text-[var(--admin-accent)]" />
                          <span>{item.statusSertifikasi}</span>
                        </div>
                        <div className="text-[11px] font-mono text-[var(--admin-muted)] mt-0.5">
                          {item.nomorSertifikatHalal || '-'}
                        </div>
                      </td>
                      <td className="max-w-[240px]">
                        <div className="flex items-start gap-1.5 text-[var(--admin-muted)]">
                          <MapPin className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                          <span className="truncate">{item.alamat} ({item.kecamatan})</span>
                        </div>
                      </td>
                      <td className="whitespace-nowrap">
                        <div className="font-bold text-[var(--admin-ink)]">{item.kisaranHarga}</div>
                        <div className="text-[11px] text-[var(--admin-muted)]">{item.jamOperasional}</div>
                      </td>
                      <td>
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(item)}
                          title="Klik untuk mengubah status verifikasi"
                          className={`admin-pill cursor-pointer ${
                            item.statusVerifikasi === 'VERIFIED' ? 'admin-pill--published'
                              : item.statusVerifikasi === 'IN_REVIEW' ? 'admin-pill--review'
                              : 'admin-pill--draft'
                          }`}
                        >
                          {item.statusVerifikasi}
                        </button>
                      </td>
                      <td className="text-right">
                        <div className="inline-flex items-center gap-0.5">
                          <button type="button" onClick={() => handleOpenEdit(item)} className="admin-action-button admin-action-button--edit" title="Edit kuliner" aria-label="Edit kuliner">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button type="button" onClick={() => handleDelete(item.id, item.namaRestoran)} className="admin-action-button admin-action-button--delete" title="Hapus kuliner" aria-label="Hapus kuliner">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="py-16 text-center text-[var(--admin-muted)]">
                      <Store className="w-8 h-8 mx-auto mb-2 opacity-30" />
                      {search || kategoriFilter !== 'ALL' || statusFilter !== 'ALL'
                        ? 'Tidak ada tempat makan yang sesuai kriteria pencarian.'
                        : 'Belum ada data tempat makan atau resto yang terdaftar.'}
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
        title={editingItem ? 'Edit Data Restoran / Kuliner' : 'Tambah Tempat Makan'}
        subtitle="Lengkapi identitas, bukti sertifikasi BPJPH, dan titik lokasi."
        sections={SECTIONS}
        formData={formData}
        setFormData={setFormData}
        onSubmit={handleSubmit}
        submitting={submitting}
        error={formError}
        submitLabel={editingItem ? 'Simpan Perubahan' : 'Tambah Kuliner'}
      />
    </div>
  );
};

export default AdminKuliner;
