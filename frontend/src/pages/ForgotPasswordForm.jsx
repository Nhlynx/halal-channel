import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Loader2, AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react';
import api from '../services/api';
import useDocumentTitle from '../hooks/useDocumentTitle';
import ThemeToggle from '../components/ThemeToggle';
import logoHalalChannelClean from '../assets/Logo Halal Channel (Clean).png';

const isDemoMode = () => (import.meta.env.VITE_AUTH_MODE || 'api') === 'demo';

const ForgotPasswordForm = () => {
  useDocumentTitle('Lupa Password — Halal Channel');

  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');

    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Masukkan alamat email yang valid.');
      return;
    }

    setIsLoading(true);
    try {
      if (isDemoMode()) {
        setFeedback(
          'Mode Demo: Jika email terdaftar, tautan pengaturan ulang kata sandi telah disimulasikan terkirim ke kotak masuk Anda.'
        );
        return;
      }

      const res = await api.post('/auth/forgot-password', { email: cleanEmail });
      setFeedback(
        res.data?.message ||
          'Jika email terdaftar, tautan pengaturan ulang kata sandi telah dikirim ke kotak masuk Anda.'
      );
    } catch (err) {
      setError(
        err.response?.data?.message || 'Tidak dapat memproses permintaan saat ini. Silakan coba lagi.'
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
              Lupa Kata Sandi?
            </h1>
            <p className="text-sm text-slate-500 dark:text-[#dec684]/80 mt-2">
              Masukkan alamat email terdaftar untuk menerima tautan pengaturan ulang kata sandi.
            </p>
          </div>

          {error && (
            <div className="alert alert-error mb-4 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-sm flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {feedback && (
            <div className="alert alert-success mb-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300 text-sm flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span>{feedback}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="forgot-email" className="block text-sm font-bold mb-1.5">
                Alamat Email
              </label>
              <label className="input input-bordered w-full flex items-center gap-2 rounded-2xl bg-white dark:bg-[#1a2d27] border-slate-300 dark:border-[#28443b] focus-within:border-[#1b6a54]">
                <Mail className="w-4 h-4 text-slate-400" />
                <input
                  id="forgot-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="grow text-sm bg-transparent outline-none text-slate-900 dark:text-white"
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn btn-block bg-[#1b6a54] hover:bg-[#145241] text-[#f9f6ef] border-none font-bold h-auto py-3.5 rounded-2xl shadow-lg gap-2"
            >
              {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Kirim Tautan Reset</span>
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

export default ForgotPasswordForm;
