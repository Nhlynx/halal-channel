import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Loader2, AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react';
import api from '../services/api';
import useDocumentTitle from '../hooks/useDocumentTitle';
import ThemeToggle from '../components/ThemeToggle';
import logoHalalChannelClean from '../assets/Logo Halal Channel (Clean).png';

const isDemoMode = () => (import.meta.env.VITE_AUTH_MODE || 'api') === 'demo';

const ResetPasswordForm = () => {
  useDocumentTitle('Atur Ulang Kata Sandi — Halal Channel');
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') || '';

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!token && !isDemoMode()) {
      setError('Tautan reset tidak valid atau sudah kedaluwarsa.');
      return;
    }
    if (newPassword.length < 8) {
      setError('Kata sandi minimal 8 karakter.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setIsLoading(true);
    try {
      if (isDemoMode()) {
        setSuccessMsg('Mode Demo: Kata sandi disimulasikan berhasil diperbarui.');
        setTimeout(() => navigate('/login'), 1600);
        return;
      }

      const res = await api.post('/auth/reset-password', {
        token,
        newPassword,
        confirmPassword,
      });

      if (res.data?.success) {
        setSuccessMsg(
          res.data.message || 'Kata sandi berhasil diperbarui. Silakan masuk menggunakan kata sandi baru.'
        );
        setTimeout(() => navigate('/login', { replace: true }), 1800);
      } else {
        setError(res.data?.message || 'Tautan reset tidak valid atau sudah kedaluwarsa.');
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Tautan reset tidak valid atau sudah kedaluwarsa.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen bg-[#f9f6ef] dark:bg-[#0f1915] text-slate-800 dark:text-[#f9f6ef] flex items-center justify-center py-12 px-4 relative transition-colors duration-200">
      <div className="absolute top-6 right-6 z-10">
        <ThemeToggle showLabel={true} />
      </div>

      <div className="card w-full max-w-md bg-white dark:bg-[#14231e] border border-[#e8dfcf] dark:border-[#223831] shadow-2xl rounded-3xl">
        <div className="card-body p-8 sm:p-10">
          <div className="text-center mb-6">
            <div className="flex justify-center mb-3">
              <img src={logoHalalChannelClean} alt="Halal Channel" className="h-20 w-auto object-contain" />
            </div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-[#f9f6ef]">
              Atur Ulang Kata Sandi
            </h1>
            <p className="text-sm text-slate-500 dark:text-[#dec684]/80 mt-2">
              Buat kata sandi baru minimal 8 karakter untuk akun Anda.
            </p>
          </div>

          {!token && !isDemoMode() && (
            <div className="alert alert-error mb-4 rounded-2xl text-sm flex items-start gap-2">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span>Token reset tidak ditemukan pada URL. Minta tautan baru di halaman Lupa Password.</span>
            </div>
          )}

          {error && (
            <div className="alert alert-error mb-4 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-sm flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="alert alert-success mb-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300 text-sm flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label className="block text-sm font-bold mb-1.5">Password Baru</label>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimal 8 karakter"
                  className="input input-bordered w-full pr-12 rounded-2xl bg-white dark:bg-[#1a2d27] border-slate-300 dark:border-[#28443b] focus:border-[#1b6a54]"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  className="btn btn-sm btn-ghost btn-circle absolute right-2 top-1/2 -translate-y-1/2 text-slate-400"
                >
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold mb-1.5">Konfirmasi Password Baru</label>
              <input
                type={showPwd ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi password baru"
                className="input input-bordered w-full rounded-2xl bg-white dark:bg-[#1a2d27] border-slate-300 dark:border-[#28443b] focus:border-[#1b6a54]"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading || (!token && !isDemoMode())}
              className="btn btn-block bg-[#1b6a54] hover:bg-[#145241] text-[#f9f6ef] border-none font-bold h-auto py-3.5 rounded-2xl shadow-lg gap-2"
            >
              {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Simpan Kata Sandi</span>
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1b6a54] dark:text-[#dec684] hover:underline"
            >
              <ArrowLeft className="w-4 h-4" /> Kembali ke halaman Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordForm;
