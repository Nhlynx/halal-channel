import { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import ContentEditorModal from '../../components/admin/ContentEditorModal';
import { Plus, BookOpen, Edit2, Trash2, X, Loader2, Search } from 'lucide-react';

const CATEGORIES = ['Sains Pangan', 'Hukum Syariat', 'Uji Lab & Mitos', 'Survival Guide'];

const INITIAL_FORM = {
  judul: '',
  kategori: 'Sains Pangan',
  penulis: '',
  ringkasan: '',
  isiKonten: '',
  statusPublikasi: 'PUBLISHED',
  foto: '',
};

const SECTIONS = [
  {
    id: 'identitas',
    label: 'Identitas & Ringkasan',
    description: 'Judul, kategori, sumber, dan intisari yang tampil di kartu artikel.',
    fields: [
      { name: 'judul', label: 'Judul Artikel', required: true, full: true, placeholder: 'Contoh: Titik Kritis Bahan Baku Halal pada Makanan Olahan' },
      {
        name: 'kategori', label: 'Kategori Edukasi', type: 'select',
        options: CATEGORIES.map((c) => ({ value: c, label: c })),
      },
      { name: 'penulis', label: 'Penulis / Sumber', placeholder: 'Contoh: Tim Sains Pangan Halal Channel' },
      {
        name: 'ringkasan', label: 'Ringkasan / Excerpt', type: 'textarea', full: true, rows: 3, maxLength: 250,
        placeholder: 'Uraian ringkas intisari artikel yang tampil pada halaman daftar...',
        hint: 'Maksimal 250 karakter. Ditampilkan sebagai pembuka sebelum isi artikel.',
      },
    ],
  },
  {
    id: 'konten',
    label: 'Isi Artikel',
    description: 'Tulis naskah lengkap. Gunakan toolbar untuk tebal, ukuran huruf, judul, daftar, dan tautan.',
    fields: [
      {
         name: 'isiKonten', label: 'Naskah Utama', type: 'richtext', full: true, minHeight: 380, enableTable: true,
         placeholder: 'Mulai tulis artikel edukasi di sini...',
         hint: 'Gunakan tombol tabel di toolbar untuk membuat tabel yang dapat diatur baris, kolom, dan selnya.',
      },
    ],
  },
  {
    id: 'publikasi',
    label: 'Publikasi & Foto',
    description: 'Atur status tayang dan gambar utama artikel.',
    fields: [
      {
        name: 'statusPublikasi', label: 'Status Publikasi', type: 'select',
        options: [
          { value: 'PUBLISHED', label: 'PUBLISHED — Tayang di situs publik' },
          { value: 'DRAFT', label: 'DRAFT — Simpan sebagai konsep' },
        ],
      },
      {
        name: 'foto', label: 'Foto Thumbnail Artikel', type: 'image', full: true,
        placeholder: 'https://images.unsplash.com/photo-...?w=800&q=80',
      },
    ],
  },
];

const AdminEdukasi = () => {
  useDocumentTitle('Konten Artikel Edukasi');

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
      const res = await api.get('/admin/edukasi');
      if (res.data?.success) setItems(res.data.data);
    } catch (err) {
      console.error('Error memuat data edukasi:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    api.get('/admin/edukasi')
      .then((res) => { if (!ignore && res.data?.success) setItems(res.data.data); })
      .catch((err) => console.error('Gagal mengambil data edukasi:', err))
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
      judul: item.judul || '',
      kategori: item.kategori || 'Sains Pangan',
      penulis: item.penulis || '',
      ringkasan: item.ringkasan || '',
      isiKonten: item.isiKonten || '',
      statusPublikasi: item.statusPublikasi || 'PUBLISHED',
      foto: item.foto || '',
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Yakin ingin menghapus artikel '${title}'?`)) return;
    try {
      await api.delete(`/admin/edukasi/${id}`);
      fetchData();
    } catch {
      alert('Gagal menghapus artikel.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.judul.trim()) {
      setFormError('Judul artikel wajib diisi.');
      return;
    }
    setSubmitting(true);
    setFormError('');
    try {
      if (editingItem) {
        await api.put(`/admin/edukasi/${editingItem.id}`, formData);
      } else {
        await api.post('/admin/edukasi', formData);
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Terjadi kesalahan saat menyimpan data.');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredItems = items.filter((item) => {
    const matchKategori = kategoriFilter === 'ALL' ? true : item.kategori === kategoriFilter;
    const matchSearch = searchQuery.trim() === ''
      ? true
      : item.judul?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.sumber || item.penulis || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchKategori && matchSearch;
  });

  return (
    <div>
      <AdminPageHeader
        eyebrow="Konten Editorial"
        title="Artikel Edukasi"
        description="Kajian sains pangan, hukum syariat, hasil uji lab, dan panduan konsumsi thayyib."
        actions={
          <button
            type="button"
            onClick={handleOpenAdd}
            className="btn gap-2 bg-[var(--admin-accent)] hover:bg-[var(--admin-accent-hover)] text-white border-none"
          >
            <Plus className="w-4 h-4" /> Tulis Artikel
          </button>
        }
      />

      {/* Filter Bar */}
      <div className="admin-panel p-3.5 mb-4 flex flex-col sm:flex-row sm:items-center gap-3">
        <label className="input input-bordered flex items-center gap-2 flex-1 h-auto px-3 py-2 rounded-[6px] bg-[var(--admin-surface)] border-[var(--admin-line-strong)]">
          <Search className="w-4 h-4 text-[var(--admin-muted)]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari judul atau sumber..."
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
          className="select select-bordered px-3 py-2 h-auto rounded-[6px] text-sm bg-[var(--admin-surface)] border-[var(--admin-line-strong)] sm:min-w-[190px]"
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

      {/* Tabel */}
      <div className="admin-panel overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-[var(--admin-muted)]">
            <Loader2 className="w-6 h-6 animate-spin mx-auto text-[var(--admin-accent)] mb-2" />
            <p className="text-sm">Memuat daftar artikel...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table w-full">
              <thead>
                <tr>
                  <th>Judul Artikel</th>
                  <th>Kategori</th>
                  <th>Penulis / Sumber</th>
                  <th>Status</th>
                  <th className="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.length > 0 ? (
                  filteredItems.map((item) => (
                    <tr key={item.id}>
                      <td className="max-w-md">
                        <div className="font-bold text-[var(--admin-ink)] leading-snug">{item.judul}</div>
                        <div className="text-[11px] font-mono text-[var(--admin-muted)] mt-0.5 truncate">/{item.slug}</div>
                      </td>
                      <td className="text-xs font-semibold">{item.kategori}</td>
                      <td className="text-[var(--admin-muted)]">{item.sumber || item.penulis || '-'}</td>
                      <td>
                        <span className={`admin-pill ${item.statusPublikasi === 'PUBLISHED' ? 'admin-pill--published' : 'admin-pill--draft'}`}>
                          {item.statusPublikasi}
                        </span>
                      </td>
                      <td className="text-right">
                        <div className="inline-flex items-center gap-0.5">
                          <button type="button" onClick={() => handleOpenEdit(item)} className="admin-action-button admin-action-button--edit" title="Edit artikel" aria-label="Edit artikel">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button type="button" onClick={() => handleDelete(item.id, item.judul)} className="admin-action-button admin-action-button--delete" title="Hapus artikel" aria-label="Hapus artikel">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="py-16 text-center text-[var(--admin-muted)]">
                      <BookOpen className="w-8 h-8 mx-auto mb-2 opacity-30" />
                      {searchQuery || kategoriFilter !== 'ALL'
                        ? 'Tidak ada artikel yang cocok dengan filter.'
                        : 'Belum ada artikel edukasi yang terdaftar.'}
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
        eyebrow="Editor Artikel"
        title={editingItem ? 'Edit Artikel Edukasi' : 'Tulis Artikel Baru'}
        subtitle="Susun naskah dengan rapi menggunakan editor teks kaya."
        sections={SECTIONS}
        formData={formData}
        setFormData={setFormData}
        onSubmit={handleSubmit}
        submitting={submitting}
        error={formError}
        submitLabel={editingItem ? 'Simpan Perubahan' : 'Terbitkan Artikel'}
      />
    </div>
  );
};

export default AdminEdukasi;
