import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import useDocumentTitle from '../hooks/useDocumentTitle';
import ThemeToggle from '../components/ThemeToggle';
import logoHalalChannelClean from '../assets/Logo Halal Channel (Clean).png';

const isDemoMode = () => (import.meta.env.VITE_AUTH_MODE || 'api') === 'demo';

const getPasswordStrength = (pwd) => {
  if (!pwd) return { label: '', pct: 0, color: 'bg-slate-200' };
  let score = 0;
  if (pwd.length >= 8) score += 1;
  if (/[A-Z]/.test(pwd)) score += 1;
  if (/[0-9]/.test(pwd)) score += 1;
  if (/[^A-Za-z0-9]/.test(pwd)) score += 1;
  if (score <= 1) return { label: 'Lemah', pct: 25, color: 'bg-rose-500' };
  if (score === 2) return { label: 'Cukup', pct: 50, color: 'bg-amber-500' };
  if (score === 3) return { label: 'Kuat', pct: 75, color: 'bg-emerald-500' };
  return { label: 'Sangat Kuat', pct: 100, color: 'bg-[#1b6a54]' };
};

const RegisterForm = () => {
  useDocumentTitle('Daftar Akun — Halal Channel');
  const navigate = useNavigate();

  const [form, setForm] = useState({
    namaLengkap: '',
    email: '',
    password: '',
    confirmPassword: '',
    agreeTerms: false,
  });
  const [showPwd, setShowPwd] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const strength = getPasswordStrength(form.password);

  const validate = () => {
    const next = {};
    if (!form.namaLengkap.trim() || form.namaLengkap.trim().length < 3) {
      next.namaLengkap = 'Nama lengkap minimal 3 karakter.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Masukkan alamat email yang valid.';
    }
    if (!form.password || form.password.length < 8) {
      next.password = 'Kata sandi minimal 8 karakter.';
    }
    if (form.password !== form.confirmPassword) {
      next.confirmPassword = 'Konfirmasi kata sandi tidak cocok.';
    }
    if (!form.agreeTerms) {
      next.agreeTerms = 'Anda wajib menyetujui Syarat & Kebijakan Privasi.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setSuccessMsg('');
    if (!validate()) return;

    setIsLoading(true);
    try {
      if (isDemoMode()) {
        setSuccessMsg('Mode Demo: Pendaftaran disimulasikan berhasil. Silakan masuk menggunakan akun demo.');
        setTimeout(() => navigate('/login'), 1600);
        return;
      }

      const res = await api.post('/auth/register', {
        namaLengkap: form.namaLengkap.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        confirmPassword: form.confirmPassword,
      });

      if (res.data?.success) {
        setSuccessMsg(res.data.message || 'Pendaftaran berhasil. Silakan masuk ke akun Anda.');
        setTimeout(() => navigate('/login'), 1500);
      } else {
        setServerError(res.data?.message || 'Pendaftaran gagal.');
      }
    } catch (err) {
      setServerError(
        err.response?.data?.message || 'Tidak dapat terhubung ke server backend.'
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

      <div className="card w-full max-w-lg bg-white dark:bg-[#14231e] border border-[#e8dfcf] dark:border-[#223831] shadow-2xl rounded-3xl">
        <div className="card-body p-8 sm:p-10">
          <div className="text-center mb-6">
            <div className="flex justify-center mb-3">
              <img src={logoHalalChannelClean} alt="Halal Channel" className="h-24 w-auto object-contain" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-[#f9f6ef]">
              Daftar Akun Baru
            </h1>
            <p className="text-sm text-[#a08145] dark:text-[#dec684] mt-1 font-semibold">
              Bergabung dengan komunitas Halal Channel
            </p>
          </div>

          {serverError && (
            <div className="alert alert-error mb-4 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-sm flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span>{serverError}</span>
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
              <label className="block text-sm font-bold mb-1.5">Nama Lengkap</label>
              <input
                type="text"
                value={form.namaLengkap}
                onChange={(e) => setForm({ ...form, namaLengkap: e.target.value })}
                placeholder="Nama lengkap Anda"
                className="input input-bordered w-full rounded-2xl bg-white dark:bg-[#1a2d27] border-slate-300 dark:border-[#28443b] focus:border-[#1b6a54]"
              />
              {errors.namaLengkap && <p className="mt-1 text-xs text-rose-500 font-semibold">{errors.namaLengkap}</p>}
            </div>

            <div>
              <label className="block text-sm font-bold mb-1.5">Alamat Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="nama@email.com"
                className="input input-bordered w-full rounded-2xl bg-white dark:bg-[#1a2d27] border-slate-300 dark:border-[#28443b] focus:border-[#1b6a54]"
              />
              {errors.email && <p className="mt-1 text-xs text-rose-500 font-semibold">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-sm font-bold mb-1.5">Kata Sandi</label>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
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
              {form.password && (
                <div className="mt-2 space-y-1">
                  <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <div className={`h-full transition-all ${strength.color}`} style={{ width: `${strength.pct}%` }} />
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Kekuatan kata sandi: <strong>{strength.label}</strong>
                  </p>
                </div>
              )}
              {errors.password && <p className="mt-1 text-xs text-rose-500 font-semibold">{errors.password}</p>}
            </div>

            <div>
              <label className="block text-sm font-bold mb-1.5">Konfirmasi Kata Sandi</label>
              <input
                type={showPwd ? 'text' : 'password'}
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                placeholder="Ulangi kata sandi"
                className="input input-bordered w-full rounded-2xl bg-white dark:bg-[#1a2d27] border-slate-300 dark:border-[#28443b] focus:border-[#1b6a54]"
              />
              {errors.confirmPassword && <p className="mt-1 text-xs text-rose-500 font-semibold">{errors.confirmPassword}</p>}
            </div>

            <div>
              <label className="flex items-start gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={form.agreeTerms}
                  onChange={(e) => setForm({ ...form, agreeTerms: e.target.checked })}
                  className="checkbox checkbox-sm mt-0.5 text-[#1b6a54] border-slate-300 dark:border-[#28443b] checked:bg-[#1b6a54]"
                />
                <span className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  Saya menyetujui Syarat &amp; Ketentuan serta Kebijakan Privasi Halal Channel.
                </span>
              </label>
              {errors.agreeTerms && <p className="mt-1 text-xs text-rose-500 font-semibold">{errors.agreeTerms}</p>}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn btn-block bg-[#1b6a54] hover:bg-[#145241] text-[#f9f6ef] border-none font-extrabold text-base h-auto py-3.5 rounded-2xl shadow-lg mt-2 gap-2"
            >
              {isLoading && <Loader2 className="w-5 h-5 animate-spin" />}
              <span>Create Account</span>
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-6">
            Sudah punya akun?{' '}
            <Link to="/login" className="font-bold text-[#1b6a54] dark:text-[#dec684] hover:underline">
              Masuk di sini
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterForm;
