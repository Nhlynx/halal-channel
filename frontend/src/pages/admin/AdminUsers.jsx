import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import {
  UserPlus,
  Users,
  ShieldCheck,
  User,
  Mail,
  Calendar,
  X,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Search,
  Trash2,
} from 'lucide-react';

const AdminUsers = () => {
  useDocumentTitle('Kelola Pengguna');
  const { user: currentUser } = useAuth();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [deletingId, setDeletingId] = useState(null);

  // State Modal Tambah Pengguna Baru
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [formData, setFormData] = useState({
    namaLengkap: '',
    email: '',
    role: 'User',
    password: '',
    confirmPassword: '',
  });

  const fetchUsers = useCallback(async () => {
    try {
      const res = await api.get('/admin/users');
      if (res.data && res.data.success) {
        setUsers(res.data.data);
      }
    } catch (err) {
      console.error('Error memuat data admin:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    api.get('/admin/users')
      .then((res) => {
        if (!ignore && res.data?.success) {
          setUsers(res.data.data);
        }
      })
      .catch((err) => {
        console.error('Gagal mengambil daftar admin:', err);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  const handleOpenModal = () => {
    setFormData({
      namaLengkap: '',
      email: '',
      role: 'User',
      password: '',
      confirmPassword: '',
    });
    setFormError('');
    setSuccessMessage('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    // Validasi Client-Side sesuai Matriks SOT Bagian 6.1
    if (!formData.namaLengkap.trim() || formData.namaLengkap.trim().length < 3) {
      setFormError('Nama lengkap wajib diisi minimal 3 karakter.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim() || !emailRegex.test(formData.email.trim())) {
      setFormError('Masukkan format alamat email yang valid.');
      return;
    }

    if (!formData.password || formData.password.length < 6) {
      setFormError('Password wajib diisi minimal 6 karakter.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setFormError('Konfirmasi password tidak cocok dengan password yang dimasukkan.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/admin/users', {
        namaLengkap: formData.namaLengkap.trim(),
        email: formData.email.trim(),
        role: formData.role,
        password: formData.password,
      });

      if (res.data && res.data.success) {
        setSuccessMessage(`Akun ${formData.role} baru berhasil didaftarkan ke database.`);
        fetchUsers();
        setTimeout(() => {
          setIsModalOpen(false);
        }, 1200);
      }
    } catch (err) {
      setFormError(
        err.response?.data?.message || 'Gagal menambahkan akun pengguna. Periksa koneksi backend.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteUser = async (account) => {
    if (account.id === currentUser?.id) {
      toast.error('Tidak dapat menghapus akun Anda sendiri yang sedang aktif.');
      return;
    }

    const confirmed = window.confirm(
      `Yakin ingin menghapus pengguna '${account.namaLengkap}' (${account.email})? Data akun akan dihapus permanen dari database.`
    );
    if (!confirmed) return;

    setDeletingId(account.id);
    try {
      const res = await api.delete(`/admin/users/${account.id}`);
      if (res.data?.success) {
        toast.success(res.data.message || 'Pengguna berhasil dihapus.');
        setUsers((prev) => prev.filter((u) => u.id !== account.id));
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menghapus pengguna.');
    } finally {
      setDeletingId(null);
    }
  };

  const filteredUsers = users.filter((account) => {
    const matchRole =
      roleFilter === 'ALL' ? true : (account.role || 'Admin').toLowerCase() === roleFilter.toLowerCase();
    if (!matchRole) return false;
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return (
      account.namaLengkap?.toLowerCase().includes(query) ||
      account.email?.toLowerCase().includes(query) ||
      account.role?.toLowerCase().includes(query)
    );
  });

  return (
    <div className="space-y-8">
      {/* Header Modul dengan daisyUI Button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-[#f9f6ef] tracking-tight flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-[#1b6a54]/10 dark:bg-[#1b6a54]/30 text-[#1b6a54] dark:text-[#dec684]">
              <Users className="w-7 h-7" />
            </div>
            <span>Manajemen Akun Pengguna</span>
          </h2>
          <p className="text-base text-slate-600 dark:text-[#dec684]/80 mt-1.5 font-medium">
            Pengelolaan akun pengguna internal portal Halal Channel.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenModal}
          className="btn bg-[#1b6a54] hover:bg-[#145241] text-[#f9f6ef] border-none text-sm font-bold h-auto py-3 px-5 rounded-2xl shadow-md hover:shadow-lg transition duration-150 gap-2"
        >
          <UserPlus className="w-5 h-5 text-[#dec684]" />
          <span>Tambah Pengguna Baru</span>
        </button>
      </div>

      {/* Banner Kebijakan Keamanan Internal dengan daisyUI Card */}
      <div className="card card-bordered bg-[#1b6a54]/10 dark:bg-[#14231e] border-[#1b6a54]/20 dark:border-[#223831] rounded-3xl p-5 shadow-xs">
        <div className="flex items-start gap-4 text-sm text-[#1b6a54] dark:text-[#dec684]">
          <div className="p-2 rounded-xl bg-[#1b6a54]/15 dark:bg-[#1b6a54]/30 flex-shrink-0 mt-0.5">
            <ShieldCheck className="w-6 h-6 text-[#1b6a54] dark:text-[#dec684]" />
          </div>
          <div className="leading-relaxed">
            <span className="font-extrabold text-[#1b6a54] dark:text-[#f9f6ef]">Kebijakan Akses Pengguna:</span> Akun dengan peran <span className="font-bold">Admin</span> memiliki akses penuh ke Dashboard Admin serta Halaman Utama. Akun dengan peran <span className="font-bold">User</span> hanya dapat mengakses Halaman Utama dan konten publik.
          </div>
        </div>
      </div>

      {/* Filter / Search Bar */}
      <div className="card card-bordered bg-white dark:bg-[#14231e] rounded-3xl border-[#e8dfcf] dark:border-[#223831] shadow-xs">
        <div className="card-body p-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <label className="input input-bordered flex items-center gap-2 h-auto px-4 py-2.5 rounded-2xl bg-white dark:bg-[#1a2d27] border-slate-300 dark:border-[#28443b] focus-within:border-[#1b6a54] flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 flex-shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama atau email pengguna..."
                className="grow text-sm text-slate-800 dark:text-slate-200 bg-transparent outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </label>

            <div className="flex flex-wrap items-center gap-2">
              {['ALL', 'Admin', 'User'].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRoleFilter(r)}
                  className={`btn btn-xs rounded-xl font-bold px-3 py-2 h-auto border ${
                    roleFilter === r
                      ? 'bg-[#1b6a54] text-[#f9f6ef] border-[#1b6a54]'
                      : 'bg-transparent text-slate-600 dark:text-slate-300 border-slate-300 dark:border-[#28443b]'
                  }`}
                >
                  {r === 'ALL' ? 'Semua Role' : r}
                </button>
              ))}
              <div className="badge bg-[#1b6a54]/10 dark:bg-[#1b6a54]/30 text-[#1b6a54] dark:text-[#dec684] border-none font-bold text-xs py-3 px-3.5 rounded-xl">
                Total: {filteredUsers.length} Pengguna
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabel Data Akun Admin dengan daisyUI Table & Card */}
      <div className="card card-bordered bg-white dark:bg-[#14231e] rounded-3xl border-[#e8dfcf] dark:border-[#223831] shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-slate-400">
            <Loader2 className="w-10 h-10 animate-spin mx-auto text-[#1b6a54] dark:text-[#dec684] mb-3" />
            <p className="text-sm font-semibold">Memuat daftar admin terdaftar...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table table-zebra w-full text-left">
              <thead>
                <tr className="bg-[#f9f6ef]/80 dark:bg-[#162722] border-b border-[#e8dfcf] dark:border-[#223831] text-xs font-extrabold text-[#a08145] dark:text-[#dec684] uppercase tracking-wider">
                  <th className="py-4 px-5">Nama Lengkap</th>
                  <th className="py-4 px-5">Email Terdaftar</th>
                  <th className="py-4 px-5">Peran (Role)</th>
                  <th className="py-4 px-5">Tanggal Pendaftaran</th>
                  <th className="py-4 px-5">Status Sesi</th>
                  <th className="py-4 px-5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="text-sm font-medium">
                {filteredUsers.length > 0 ? (
                  filteredUsers.map((admin) => (
                    <tr key={admin.id} className="hover:bg-[#f9f6ef]/40 dark:hover:bg-[#1a2d27]/70 transition">
                      <td className="py-4 px-5 font-bold text-slate-900 dark:text-[#f9f6ef]">
                        <div className="flex items-center gap-3">
                          <div className="avatar placeholder">
                            <div className="w-10 h-10 rounded-2xl bg-[#1b6a54] text-[#f9f6ef] font-black text-sm shadow-sm flex items-center justify-center">
                              {admin.namaLengkap ? admin.namaLengkap.charAt(0).toUpperCase() : 'A'}
                            </div>
                          </div>
                          <div>
                            <span className="text-base font-extrabold block">{admin.namaLengkap}</span>
                            <span className="text-xs text-slate-400 font-normal">ID: {admin.id.slice(0, 8)}...</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-5 text-slate-700 dark:text-slate-300">
                        <div className="flex items-center gap-2 font-semibold">
                          <Mail className="w-4 h-4 text-[#a08145] dark:text-[#dec684]" />
                          <span>{admin.email}</span>
                        </div>
                      </td>
                      <td className="py-4 px-5">
                        {String(admin.role).toLowerCase() === 'admin' ? (
                          <span className="badge font-extrabold text-xs uppercase px-3 py-2.5 rounded-full bg-[#1b6a54]/15 text-[#1b6a54] dark:text-[#dec684] border-[#1b6a54]/30 gap-1.5">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>Admin</span>
                          </span>
                        ) : (
                          <span className="badge font-extrabold text-xs uppercase px-3 py-2.5 rounded-full bg-[#a08145]/15 text-[#a08145] dark:text-[#dec684] border-[#a08145]/30 gap-1.5">
                            <User className="w-3.5 h-3.5" />
                            <span>User</span>
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-5 text-slate-500 dark:text-slate-400 font-mono text-xs">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-4 h-4 text-slate-400" />
                          <span>{new Date(admin.createdAt).toLocaleDateString('id-ID', { dateStyle: 'medium' })}</span>
                        </div>
                      </td>
                      <td className="py-4 px-5">
                        <span className="badge font-bold text-xs bg-[#1b6a54]/10 dark:bg-[#1b6a54]/30 text-[#1b6a54] dark:text-[#dec684] border-none px-3 py-2 rounded-xl">
                          Aktif & Terverifikasi
                        </span>
                      </td>
                      <td className="py-4 px-5 text-right">
                        {admin.id === currentUser?.id ? (
                          <span className="badge badge-ghost text-xs font-semibold text-slate-400">
                            Akun Aktif
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(admin)}
                            disabled={deletingId === admin.id}
                            title="Hapus Pengguna"
                            className="btn btn-sm btn-ghost text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/50 rounded-xl gap-1.5"
                          >
                            {deletingId === admin.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                            <span className="hidden sm:inline">Hapus</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="py-16 text-center font-medium">
                      <div className="flex flex-col items-center gap-3 text-slate-400 dark:text-slate-500">
                        <Users className="w-10 h-10 opacity-30" />
                        <span>
                          {searchQuery
                            ? 'Tidak ada akun admin yang cocok dengan pencarian.'
                            : 'Tidak ada akun admin yang ditemukan.'}
                        </span>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Formulir Tambah Admin Baru dengan daisyUI Modal */}
      {isModalOpen && (
        <div className="modal modal-open">
          <div className="modal-box w-full max-w-lg bg-white dark:bg-[#14231e] rounded-3xl border border-[#e8dfcf] dark:border-[#223831] shadow-2xl p-7 sm:p-9 relative text-slate-800 dark:text-[#f9f6ef]">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="btn btn-sm btn-ghost btn-circle absolute top-6 right-6 text-slate-400 hover:text-slate-700 dark:hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center mb-6">
              <div className="w-14 h-14 bg-[#1b6a54]/10 dark:bg-[#1b6a54]/30 text-[#1b6a54] dark:text-[#dec684] rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-inner">
                <UserPlus className="w-7 h-7" />
              </div>
              <h3 className="text-2xl font-black text-slate-900 dark:text-[#f9f6ef]">
                Tambah Pengguna Baru
              </h3>
              <p className="text-sm text-slate-500 dark:text-[#dec684]/80 mt-1 font-medium">
                Kredensial akun internal akan disimpan terenkripsi dengan aman di database.
              </p>
            </div>

            {formError && (
              <div className="alert alert-error mb-5 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-sm flex items-start gap-2.5">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                <span>{formError}</span>
              </div>
            )}

            {successMessage && (
              <div className="alert alert-success mb-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900/60 text-emerald-800 dark:text-emerald-300 text-sm flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-[#1b6a54] dark:text-[#dec684]" />
                <span className="font-semibold">{successMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-sm">
              <div>
                <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                  Nama Lengkap Pengguna *
                </label>
                <input
                  type="text"
                  required
                  value={formData.namaLengkap}
                  onChange={(e) => setFormData({ ...formData, namaLengkap: e.target.value })}
                  placeholder="Contoh: Ahmad Dzaki"
                  className="input input-bordered w-full px-4 py-3 h-auto rounded-2xl border-slate-300 dark:border-[#28443b] text-slate-900 dark:text-white bg-white dark:bg-[#1a2d27] focus:border-[#1b6a54]"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                  Alamat Email *
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="nama@domain.com"
                  className="input input-bordered w-full px-4 py-3 h-auto rounded-2xl border-slate-300 dark:border-[#28443b] text-slate-900 dark:text-white bg-white dark:bg-[#1a2d27] focus:border-[#1b6a54]"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                  Peran (Role) *
                </label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="select select-bordered w-full px-4 py-3 h-auto rounded-2xl border-slate-300 dark:border-[#28443b] text-slate-900 dark:text-white bg-white dark:bg-[#1a2d27] focus:border-[#1b6a54] font-semibold"
                >
                  <option value="User">User — Hanya dapat mengakses Halaman Utama</option>
                  <option value="Admin">Admin — Akses penuh Dashboard Admin & Halaman Utama</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                  Password Baru *
                </label>
                <input
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Minimal 6 karakter"
                  className="input input-bordered w-full px-4 py-3 h-auto rounded-2xl border-slate-300 dark:border-[#28443b] text-slate-900 dark:text-white bg-white dark:bg-[#1a2d27] focus:border-[#1b6a54]"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                  Konfirmasi Password *
                </label>
                <input
                  type="password"
                  required
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  placeholder="Ulangi password baru"
                  className="input input-bordered w-full px-4 py-3 h-auto rounded-2xl border-slate-300 dark:border-[#28443b] text-slate-900 dark:text-white bg-white dark:bg-[#1a2d27] focus:border-[#1b6a54]"
                />
              </div>

              <div className="modal-action pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn btn-ghost px-5 py-2.5 rounded-2xl text-slate-600 dark:text-slate-300 font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn bg-[#1b6a54] hover:bg-[#145241] text-[#f9f6ef] border-none font-bold px-6 py-3 rounded-2xl shadow-md gap-2"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Daftarkan Pengguna</span>
                </button>
              </div>
            </form>
          </div>
          <div className="modal-backdrop bg-slate-900/60" onClick={() => setIsModalOpen(false)}></div>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
