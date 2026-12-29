import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import {
  BookOpen,
  UtensilsCrossed,
  Store,
  Compass,
  ArrowUpRight,
  Plus,
  Loader2,
  CheckCircle2,
  FileClock,
} from 'lucide-react';

const AdminDashboard = () => {
  useDocumentTitle('Dashboard Admin');

  const [stats, setStats] = useState({
    totalArtikel: 0,
    totalResep: 0,
    totalKuliner: 0,
    totalWisata: 0,
    statusVerifikasi: { draft: 0, inReview: 0, verified: 0 },
  });
  const [recentLogs, setRecentLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    Promise.all([
      api.get('/admin/dashboard/stats').catch(() => ({ data: { data: null } })),
      api.get('/admin/logs').catch(() => ({ data: { data: [] } })),
    ])
      .then(([statsRes, logsRes]) => {
        if (!ignore) {
          if (statsRes.data?.success) setStats(statsRes.data.data);
          if (logsRes.data?.success) setRecentLogs((logsRes.data.data || []).slice(0, 6));
        }
      })
      .catch((err) => console.error('Error memuat data dashboard:', err))
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => { ignore = true; };
  }, []);

  const metrics = [
    { label: 'Artikel Edukasi', value: stats.totalArtikel || 0, to: '/admin/edukasi', icon: BookOpen },
    { label: 'Resep Halal', value: stats.totalResep || 0, to: '/admin/resep', icon: UtensilsCrossed },
    { label: 'Kuliner & Restoran', value: stats.totalKuliner || 0, to: '/admin/kuliner', icon: Store },
    { label: 'Wisata Halal', value: stats.totalWisata || 0, to: '/admin/wisata', icon: Compass },
  ];

  const verifikasi = stats.statusVerifikasi || { draft: 0, inReview: 0, verified: 0 };
  const totalVerifikasi = verifikasi.verified + verifikasi.inReview + verifikasi.draft;
  const pct = (n) => Math.round((n / Math.max(1, totalVerifikasi)) * 100);

  if (loading) {
    return (
      <div className="py-28 flex flex-col items-center justify-center text-[var(--admin-muted)]">
        <Loader2 className="w-7 h-7 animate-spin text-[var(--admin-accent)] mb-3" />
        <p className="text-sm font-medium">Memuat ringkasan konten...</p>
      </div>
    );
  }

  return (
    <div>
      <AdminPageHeader
        eyebrow="Ringkasan Sistem"
        title="Dashboard"
        description="Kondisi katalog konten dan aktivitas terbaru di Halal Channel."
        actions={
          <Link
            to="/admin/edukasi"
            className="btn gap-2 bg-[var(--admin-accent)] hover:bg-[var(--admin-accent-hover)] text-white border-none"
          >
            <Plus className="w-4 h-4" /> Tulis Artikel
          </Link>
        }
      />

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {metrics.map(({ label, value, to, icon: Icon }) => (
          <Link key={label} to={to} className="admin-kpi group">
            <div className="flex items-start justify-between">
              <span className="admin-kpi-label">{label}</span>
              <Icon className="w-4 h-4 text-[var(--admin-muted)] group-hover:text-[var(--admin-accent)] transition" />
            </div>
            <span className="admin-kpi-value">{value}</span>
            <span className="admin-kpi-foot flex items-center gap-1">
              Kelola konten <ArrowUpRight className="w-3 h-3 opacity-60 group-hover:opacity-100" />
            </span>
          </Link>
        ))}
      </div>

      {/* Status Verifikasi */}
      <div className="admin-panel mt-4 px-5 py-4 flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-8">
        <div className="flex items-center gap-2.5 flex-shrink-0">
          <CheckCircle2 className="w-4 h-4 text-[var(--admin-accent)]" />
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--admin-ink)]">
            Status Verifikasi Restoran
          </span>
        </div>
        <div className="flex-1 h-2 rounded-full bg-[var(--admin-surface-alt)] border border-[var(--admin-line)] overflow-hidden flex">
          <div className="bg-[var(--admin-accent)] h-full" style={{ width: `${pct(verifikasi.verified)}%` }} />
          <div className="bg-[var(--admin-gold)] h-full" style={{ width: `${pct(verifikasi.inReview)}%` }} />
          <div className="bg-[var(--admin-line-strong)] h-full" style={{ width: `${pct(verifikasi.draft)}%` }} />
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[var(--admin-muted)]">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[var(--admin-accent)]" />
            <strong className="text-[var(--admin-ink)]">{verifikasi.verified}</strong> Terverifikasi
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[var(--admin-gold)]" />
            <strong className="text-[var(--admin-ink)]">{verifikasi.inReview}</strong> In Review
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[var(--admin-line-strong)]" />
            <strong className="text-[var(--admin-ink)]">{verifikasi.draft}</strong> Draft
          </span>
        </div>
      </div>

      {/* Aktivitas Terbaru */}
      <div className="mt-7">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <FileClock className="w-4 h-4 text-[var(--admin-accent)]" />
            <h3 className="text-sm font-bold text-[var(--admin-ink)]">Aktivitas Terbaru</h3>
          </div>
          <Link
            to="/admin/logs"
            className="text-xs font-semibold text-[var(--admin-accent)] hover:underline flex items-center gap-1"
          >
            Semua log <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="admin-panel overflow-hidden">
          <div className="overflow-x-auto">
            <table className="table w-full">
              <thead>
                <tr>
                  <th>Waktu</th>
                  <th>Admin</th>
                  <th>Aksi</th>
                  <th>Modul</th>
                  <th>Keterangan</th>
                </tr>
              </thead>
              <tbody>
                {recentLogs.length > 0 ? (
                  recentLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="whitespace-nowrap font-mono text-[11px] text-[var(--admin-muted)]">
                        {new Date(log.waktu).toLocaleString('id-ID', {
                          day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
                        })}
                      </td>
                      <td className="font-semibold whitespace-nowrap">{log.adminName}</td>
                      <td>
                        <span className={`admin-pill ${
                          log.aksi === 'CREATE' ? 'admin-pill--published'
                            : log.aksi === 'DELETE' ? 'admin-pill--danger'
                            : log.aksi === 'UPDATE' ? 'admin-pill--review'
                            : 'admin-pill--draft'
                        }`}>
                          {log.aksi}
                        </span>
                      </td>
                      <td className="font-mono text-[11px] text-[var(--admin-muted)]">{log.modulTarget}</td>
                      <td className="max-w-md truncate text-[var(--admin-muted)]">{log.deskripsi}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="py-12 text-center text-[var(--admin-muted)]">
                      Belum ada aktivitas tercatat.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Akses Cepat */}
      <div className="mt-7">
        <h3 className="text-sm font-bold text-[var(--admin-ink)] mb-3">Akses Cepat</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          {[
            { to: '/admin/edukasi', title: 'Tulis Artikel Edukasi', desc: 'Kajian sains pangan & syariat dengan editor teks kaya.' },
            { to: '/admin/resep', title: 'Tambah Resep Halal', desc: 'Susun bahan, langkah memasak, dan foto sajian.' },
            { to: '/admin/kuliner', title: 'Kelola Direktori Kuliner', desc: 'Verifikasi sertifikat BPJPH & titik lokasi restoran.' },
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="admin-panel p-4 flex items-start justify-between gap-3 hover:border-[var(--admin-accent)] transition"
            >
              <div>
                <p className="text-sm font-bold text-[var(--admin-ink)]">{item.title}</p>
                <p className="text-xs text-[var(--admin-muted)] mt-1 leading-relaxed">{item.desc}</p>
              </div>
              <ArrowUpRight className="w-4 h-4 text-[var(--admin-muted)] flex-shrink-0" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
