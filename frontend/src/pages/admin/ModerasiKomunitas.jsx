import { useState, useEffect, useCallback } from 'react';
import { ShieldAlert, Search, Trash2, Loader2, Star, MessageCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { fetchModerasiList, deleteUlasan, deleteKomentar } from '../../services/engagementService';

const ModerasiKomunitas = () => {
  useDocumentTitle('Moderasi Komunitas');

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tipe, setTipe] = useState('all');
  const [q, setQ] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchModerasiList({ tipe, q });
      if (res?.success) {
        setItems(res.data || []);
      }
    } catch {
      toast.error('Gagal memuat daftar moderasi komunitas.');
    } finally {
      setLoading(false);
    }
  }, [tipe, q]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleDelete = async (item) => {
    const label = item.jenis === 'ulasan' ? 'ulasan' : 'komentar';
    if (!window.confirm(`Yakin ingin menghapus paksa ${label} dari '${item.user?.namaLengkap || 'Pengguna'}'? Tindakan ini akan dicatat di Audit Log.`)) {
      return;
    }

    try {
      if (item.jenis === 'ulasan') {
        await deleteUlasan(item.id);
      } else {
        await deleteKomentar(item.id);
      }
      toast.success(`Moderasi berhasil: ${label} dihapus dan dicatat di Audit Log.`);
      setItems((prev) => prev.filter((x) => x.id !== item.id));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menghapus konten.');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-extrabold text-slate-900 dark:text-[#f9f6ef] tracking-tight flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-[#1b6a54]/10 dark:bg-[#1b6a54]/30 text-[#1b6a54] dark:text-[#dec684]">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <span>Moderasi Ulasan &amp; Komentar Komunitas</span>
        </h2>
        <p className="text-base text-slate-600 dark:text-[#dec684]/80 mt-1.5 font-medium">
          Pantau ulasan restoran dan diskusi artikel/resep. Setiap penghapusan oleh Admin otomatis tercatat ke Audit Log.
        </p>
      </div>

      {/* Filter & Search */}
      <div className="card card-bordered bg-white dark:bg-[#14231e] rounded-3xl border-[#e8dfcf] dark:border-[#223831] p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <label className="input input-bordered flex items-center gap-2 h-auto px-4 py-2.5 rounded-2xl bg-white dark:bg-[#1a2d27] border-slate-300 dark:border-[#28443b] flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari isi ulasan/komentar atau nama pengguna..."
              className="grow text-sm bg-transparent outline-none text-slate-800 dark:text-slate-200"
            />
          </label>

          <div className="flex flex-wrap gap-2">
            {[
              { key: 'all', label: 'Semua' },
              { key: 'ulasan', label: 'Ulasan Restoran' },
              { key: 'komentar', label: 'Komentar Artikel/Resep' },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTipe(t.key)}
                className={`btn btn-xs rounded-xl font-bold px-3 py-2 h-auto border ${
                  tipe === t.key
                    ? 'bg-[#1b6a54] text-[#f9f6ef] border-[#1b6a54]'
                    : 'bg-transparent text-slate-600 dark:text-slate-300 border-slate-300 dark:border-[#28443b]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card card-bordered bg-white dark:bg-[#14231e] rounded-3xl border-[#e8dfcf] dark:border-[#223831] overflow-hidden">
        {loading ? (
          <div className="py-20 text-center">
            <Loader2 className="w-10 h-10 animate-spin mx-auto text-[#1b6a54] dark:text-[#dec684]" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table table-zebra w-full text-left">
              <thead>
                <tr className="bg-[#f9f6ef]/80 dark:bg-[#162722] border-b border-[#e8dfcf] dark:border-[#223831] text-xs font-extrabold text-[#a08145] dark:text-[#dec684] uppercase">
                  <th className="py-4 px-5">Jenis</th>
                  <th className="py-4 px-5">Pengguna</th>
                  <th className="py-4 px-5">Target Konten</th>
                  <th className="py-4 px-5">Isi Ulasan / Komentar</th>
                  <th className="py-4 px-5 text-right">Moderasi</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {items.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-16 text-center text-slate-400">
                      Belum ada ulasan atau komentar komunitas untuk dimoderasi.
                    </td>
                  </tr>
                ) : (
                  items.map((item) => (
                    <tr key={`${item.jenis}-${item.id}`} className="hover:bg-[#f9f6ef]/40 dark:hover:bg-[#1a2d27]/70">
                      <td className="py-4 px-5">
                        {item.jenis === 'ulasan' ? (
                          <span className="badge badge-warning badge-sm font-bold gap-1">
                            <Star className="w-3 h-3 fill-current" /> Ulasan ({item.rating}★)
                          </span>
                        ) : (
                          <span className="badge badge-info badge-sm text-white font-bold gap-1">
                            <MessageCircle className="w-3 h-3" /> Komentar
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-5">
                        <p className="font-bold text-slate-900 dark:text-white">{item.user?.namaLengkap || 'Pengguna'}</p>
                        <p className="text-xs text-slate-400">{item.user?.email}</p>
                      </td>
                      <td className="py-4 px-5 font-medium text-slate-700 dark:text-slate-300">
                        {item.targetLabel}
                      </td>
                      <td className="py-4 px-5 max-w-md text-slate-700 dark:text-slate-200">
                        <p className="line-clamp-2">{item.konten}</p>
                      </td>
                      <td className="py-4 px-5 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          className="btn btn-sm btn-ghost text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/50 rounded-xl gap-1.5"
                        >
                          <Trash2 className="w-4 h-4" /> Hapus
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ModerasiKomunitas;
