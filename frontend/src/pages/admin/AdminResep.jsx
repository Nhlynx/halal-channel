import { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import ContentEditorModal from '../../components/admin/ContentEditorModal';
import { stripHtml } from '../../utils/richText';
import { Plus, UtensilsCrossed, Clock, Users, Edit2, Trash2, X, Loader2, Search } from 'lucide-react';

const CATEGORIES = [
  'Olahan Sehat',
  'Pangan Lokal / Koro Pedang',
  'Bebas Bahan Sintetis',
];

const INITIAL_FORM = {
  judulResep: '',
  kategoriResep: 'Olahan Sehat',
  porsi: 4,
  waktuMasakMenit: 30,
  tingkatKesulitan: 'Mudah',
  deskripsi: '',
  bahanBahan: '',
  instruksi: '',
  statusPublikasi: 'PUBLISHED',
  foto: '',
};

const SECTIONS = [
  {
    id: 'identitas',
    label: 'Identitas Resep',
    description: 'Nama sajian, kategori, porsi, durasi, dan tingkat kesulitan memasak.',
    fields: [
      { name: 'judulResep', label: 'Nama Resep Masakan', required: true, full: true, placeholder: 'Contoh: Bulgogi Daging Sapi Saus Apel Halal' },
      {
        name: 'kategoriResep', label: 'Kategori Resep', type: 'select',
        options: CATEGORIES.map((c) => ({ value: c, label: c })),
      },
      { name: 'tingkatKesulitan', label: 'Tingkat Kesulitan', type: 'select', options: [
        { value: 'Mudah', label: 'Mudah' },
        { value: 'Sedang', label: 'Sedang' },
        { value: 'Sulit', label: 'Sulit' },
      ] },
      { name: 'porsi', label: 'Porsi Saji (Orang)', type: 'number', min: 1, placeholder: '4' },
      { name: 'waktuMasakMenit', label: 'Durasi Memasak (Menit)', type: 'number', min: 1, placeholder: '30' },
      {
        name: 'deskripsi', label: 'Deskripsi & Catatan Kehalalan', type: 'richtext', full: true, minHeight: 160,
        placeholder: 'Tuliskan catatan kehalalan bahan, cita rasa, dan manfaat gizi...',
        hint: 'Mendukung teks tebal, ukuran huruf, daftar, dan tautan.',
      },
    ],
  },
  {
    id: 'bahan',
    label: 'Bahan-Bahan',
    description: 'Satu bahan per baris; daftar ini tampil interaktif di halaman resep publik.',
    fields: [
      {
        name: 'bahanBahan', label: 'Daftar Bahan', type: 'lineList', full: true,
        addLabel: 'Tambah Bahan', rowPlaceholder: 'Contoh: 500g daging sapi halal, iris tipis',
        hint: 'Satu item per baris. Contoh: 2 sdm kecap asin halal.',
      },
    ],
  },
  {
    id: 'langkah',
    label: 'Langkah Memasak',
    description: 'Setiap langkah dapat diformat dengan tebal, ukuran huruf, atau daftar.',
    fields: [
      {
        name: 'instruksi', label: 'Langkah-Langkah Pembuatan', type: 'richLineList', full: true,
        rowPlaceholder: 'Contoh: Marinasi daging dengan bumbu halal selama 30 menit...',
        addLabel: 'Tambah Langkah',
      },
    ],
  },
  {
    id: 'publikasi',
    label: 'Publikasi & Foto',
    description: 'Atur status tayang dan unggah foto sajian utama.',
    fields: [
      {
        name: 'statusPublikasi', label: 'Status Publikasi', type: 'select',
        options: [
          { value: 'PUBLISHED', label: 'PUBLISHED — Tayang di situs publik' },
          { value: 'DRAFT', label: 'DRAFT — Simpan sebagai konsep' },
        ],
      },
      {
        name: 'foto', label: 'Foto Sajian', type: 'image', full: true,
        placeholder: 'https://images.unsplash.com/photo-...?w=800&q=80',
      },
    ],
  },
];

const AdminResep = () => {
  useDocumentTitle('Resep Halal');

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
      const res = await api.get('/admin/resep');
      if (res.data?.success) setItems(res.data.data);
    } catch (err) {
      console.error('Error memuat data resep:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    api.get('/admin/resep')
      .then((res) => { if (!ignore && res.data?.success) setItems(res.data.data); })
      .catch((err) => console.error('Gagal mengambil resep:', err))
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
      judulResep: item.judulResep || '',
      kategoriResep: item.kategoriResep || 'Olahan Sehat',
      porsi: item.porsi || 4,
      waktuMasakMenit: item.waktuMasakMenit || 30,
      tingkatKesulitan: item.tingkatKesulitan || 'Mudah',
      deskripsi: item.deskripsi || '',
      bahanBahan: item.bahanBahan || '',
      instruksi: item.instruksi || '',
      statusPublikasi: item.statusPublikasi || 'PUBLISHED',
      foto: item.foto || item.fotoResep || '',
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Yakin ingin menghapus resep '${title}'?`)) return;
    try {
      await api.delete(`/admin/resep/${id}`);
      fetchData();
    } catch {
      alert('Gagal menghapus resep.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.judulResep.trim()) {
      setFormError('Nama resep masakan halal wajib diisi.');
      return;
    }
    setSubmitting(true);
    setFormError('');
    try {
      if (editingItem) {
        await api.put(`/admin/resep/${editingItem.id}`, formData);
      } else {
        await api.post('/admin/resep', formData);
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Gagal menyimpan data resep.');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredItems = items.filter((item) => {
    const matchKategori = kategoriFilter === 'ALL' ? true : item.kategoriResep === kategoriFilter;
    const matchSearch = searchQuery.trim() === ''
      ? true
      : item.judulResep?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        stripHtml(item.deskripsi).toLowerCase().includes(searchQuery.toLowerCase());
    return matchKategori && matchSearch;
  });

  return (
    <div>
      <AdminPageHeader
        eyebrow="Konten Editorial"
        title="Resep Halal"
        description="Katalog resep makanan halal sehat, substitusi bahan non-halal, dan inovasi olahan kacang koro pedang Depok."
        actions={
          <button
            type="button"
            onClick={handleOpenAdd}
            className="btn gap-2 bg-[var(--admin-accent)] hover:bg-[var(--admin-accent-hover)] text-white border-none"
          >
            <Plus className="w-4 h-4" /> Tambah Resep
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
            placeholder="Cari nama resep atau deskripsi..."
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
          className="select select-bordered px-3 py-2 h-auto rounded-[6px] text-sm bg-[var(--admin-surface)] border-[var(--admin-line-strong)] sm:min-w-[210px]"
        >
          <option value="ALL">Semua Kategori</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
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
            <p className="text-sm">Memuat katalog resep...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table w-full">
              <thead>
                <tr>
                  <th>Nama Resep & Kategori</th>
                  <th>Porsi & Durasi</th>
                  <th>Kesulitan</th>
                  <th>Status</th>
                  <th className="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.length > 0 ? (
                  filteredItems.map((item) => (
                    <tr key={item.id}>
                      <td className="max-w-md">
                        <div className="font-bold text-[var(--admin-ink)] leading-snug">{item.judulResep}</div>
                        <span className="inline-block text-[11px] font-semibold text-[var(--admin-accent)] mt-1">
                          {item.kategoriResep}
                        </span>
                      </td>
                      <td>
                        <div className="flex items-center gap-3 text-[var(--admin-muted)] whitespace-nowrap">
                          <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {item.waktuMasakMenit} mnt</span>
                          <span className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5" /> {item.porsi} porsi</span>
                        </div>
                      </td>
                      <td>
                        <span className={`admin-pill ${
                          item.tingkatKesulitan === 'Mudah' ? 'admin-pill--published'
                            : item.tingkatKesulitan === 'Sedang' ? 'admin-pill--review'
                            : 'admin-pill--danger'
                        }`}>
                          {item.tingkatKesulitan}
                        </span>
                      </td>
                      <td>
                        <span className={`admin-pill ${item.statusPublikasi === 'PUBLISHED' ? 'admin-pill--published' : 'admin-pill--draft'}`}>
                          {item.statusPublikasi}
                        </span>
                      </td>
                      <td className="text-right">
                        <div className="inline-flex items-center gap-0.5">
                          <button type="button" onClick={() => handleOpenEdit(item)} className="admin-action-button admin-action-button--edit" title="Edit resep" aria-label="Edit resep">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button type="button" onClick={() => handleDelete(item.id, item.judulResep)} className="admin-action-button admin-action-button--delete" title="Hapus resep" aria-label="Hapus resep">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="py-16 text-center text-[var(--admin-muted)]">
                      <UtensilsCrossed className="w-8 h-8 mx-auto mb-2 opacity-30" />
                      {searchQuery || kategoriFilter !== 'ALL'
                        ? 'Tidak ada resep yang cocok dengan filter.'
                        : 'Belum ada katalog resep halal yang terdaftar.'}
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
        eyebrow="Editor Resep"
        title={editingItem ? 'Edit Resep Halal' : 'Tambah Resep Baru'}
        subtitle="Susun deskripsi, bahan, dan langkah memasak dengan rapi."
        sections={SECTIONS}
        formData={formData}
        setFormData={setFormData}
        onSubmit={handleSubmit}
        submitting={submitting}
        error={formError}
        submitLabel={editingItem ? 'Simpan Perubahan' : 'Tambah Resep'}
      />
    </div>
  );
};

export default AdminResep;
