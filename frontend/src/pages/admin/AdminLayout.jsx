import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import ThemeToggle from '../../components/ThemeToggle';
import {
  LayoutDashboard,
  BookOpen,
  UtensilsCrossed,
  Store,
  Compass,
  Users,
  ShieldAlert,
  FileText,
  LogOut,
  Menu,
  ExternalLink,
} from 'lucide-react';
import logoHalalChannelClean from '../../assets/Logo Halal Channel (Clean).png';

const NAV_GROUPS = [
  {
    label: 'Ringkasan',
    items: [
      { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    ],
  },
  {
    label: 'Konten Editorial',
    items: [
      { name: 'Artikel Edukasi', path: '/admin/edukasi', icon: BookOpen },
      { name: 'Resep Halal', path: '/admin/resep', icon: UtensilsCrossed },
    ],
  },
  {
    label: 'Direktori Kota Depok',
    items: [
      { name: 'Kuliner & Restoran', path: '/admin/kuliner', icon: Store },
      { name: 'Wisata Halal', path: '/admin/wisata', icon: Compass },
    ],
  },
  {
    label: 'Administrasi',
    items: [
      { name: 'Kelola Pengguna', path: '/admin/users', icon: Users },
      { name: 'Moderasi Komunitas', path: '/admin/moderasi', icon: ShieldAlert },
      { name: 'Audit Log', path: '/admin/logs', icon: FileText },
    ],
  },
];

const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const currentNav = ALL_NAV_ITEMS.find((item) => location.pathname.startsWith(item.path));
  const closeDrawer = () => setDrawerOpen(false);

  return (
    <div className="admin-shell min-h-screen">
      <div className="drawer lg:drawer-open min-h-screen">
        <input
          id="admin-sidebar-drawer"
          type="checkbox"
          className="drawer-toggle"
          checked={drawerOpen}
          onChange={(e) => setDrawerOpen(e.target.checked)}
        />

        <div className="drawer-content flex flex-col min-w-0 min-h-screen">
          <header className="sticky top-0 z-30 h-16 bg-[var(--admin-surface)] border-b border-[var(--admin-line)] px-4 lg:px-8 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <label
                htmlFor="admin-sidebar-drawer"
                className="btn btn-ghost btn-sm btn-square lg:hidden"
                aria-label="Buka menu navigasi"
              >
                <Menu className="w-5 h-5" />
              </label>
              <div className="flex items-center gap-2 text-xs font-medium text-[var(--admin-muted)] truncate">
                <span>Panel Admin</span>
                <span className="opacity-40">/</span>
                <span className="font-semibold text-[var(--admin-ink)] truncate">
                  {currentNav?.name || 'Dashboard'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <ThemeToggle showLabel={false} />
              <a
                href="/"
                target="_blank"
                rel="noreferrer"
                className="hidden md:inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--admin-muted)] hover:text-[var(--admin-accent)] transition px-3 py-2 border border-[var(--admin-line)] rounded-[6px]"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Lihat Situs Publik
              </a>
              <div className="h-5 w-px bg-[var(--admin-line)] hidden md:block" />
              <div className="flex items-center gap-2.5">
                <div className="text-right hidden sm:block leading-tight">
                  <p className="text-xs font-bold text-[var(--admin-ink)]">
                    {user?.namaLengkap || 'Administrator'}
                  </p>
                  <p className="text-[11px] text-[var(--admin-muted)]">{user?.role?.namaRole || 'Admin'}</p>
                </div>
                <div className="w-8 h-8 rounded-[6px] bg-[var(--admin-accent-soft)] text-[var(--admin-accent)] flex items-center justify-center font-bold text-xs">
                  {user?.namaLengkap ? user.namaLengkap.charAt(0).toUpperCase() : 'A'}
                </div>
                <button
                  type="button"
                  onClick={logout}
                  title="Keluar"
                  className="btn btn-ghost btn-sm btn-square text-[var(--admin-muted)] hover:text-[var(--admin-danger)]"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </header>

          <main className="flex-1 w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-10 py-7 lg:py-9">
            <Outlet />
          </main>
        </div>

        <div className="drawer-side z-50">
          <label htmlFor="admin-sidebar-drawer" aria-label="Tutup menu" className="drawer-overlay" />
          <aside className="w-64 min-h-full bg-[var(--admin-surface)] border-r border-[var(--admin-line)] flex flex-col">
            <button
              type="button"
              onClick={() => {
                navigate('/admin/dashboard');
                closeDrawer();
              }}
              className="h-16 px-5 flex items-center gap-3 border-b border-[var(--admin-line)] text-left w-full"
            >
              <img src={logoHalalChannelClean} alt="Halal Channel" className="h-9 w-auto object-contain" />
              <div className="leading-tight">
                <p className="font-bold text-sm text-[var(--admin-ink)]">Halal Channel</p>
                <p className="text-[10px] uppercase tracking-[0.12em] text-[var(--admin-muted)] font-semibold">
                  Content Studio
                </p>
              </div>
            </button>

            <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
              {NAV_GROUPS.map((group) => (
                <div key={group.label}>
                  <p className="px-2.5 mb-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--admin-muted)]">
                    {group.label}
                  </p>
                  <ul className="space-y-0.5">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      return (
                        <li key={item.path}>
                          <NavLink
                            to={item.path}
                            onClick={closeDrawer}
                            className={({ isActive }) =>
                              `relative flex items-center gap-2.5 px-2.5 py-2 rounded-[6px] text-[13px] font-semibold transition ${
                                isActive
                                  ? 'bg-[var(--admin-accent-soft)] text-[var(--admin-accent)]'
                                  : 'text-[var(--admin-muted)] hover:bg-[var(--admin-surface-alt)] hover:text-[var(--admin-ink)]'
                              }`
                            }
                          >
                            {({ isActive }) => (
                              <>
                                {isActive && (
                                  <span className="absolute left-0 top-1.5 bottom-1.5 w-[2px] bg-[var(--admin-accent)] rounded-full" />
                                )}
                                <Icon className="w-4 h-4 flex-shrink-0" />
                                <span>{item.name}</span>
                              </>
                            )}
                          </NavLink>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </nav>

            <div className="p-4 border-t border-[var(--admin-line)]">
              <div className="flex items-center gap-2.5 px-2.5 py-2">
                <div className="w-8 h-8 rounded-[6px] bg-[var(--admin-accent)] text-white flex items-center justify-center font-bold text-xs flex-shrink-0">
                  {user?.namaLengkap ? user.namaLengkap.charAt(0).toUpperCase() : 'A'}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-[var(--admin-ink)] truncate">
                    {user?.namaLengkap || 'Administrator'}
                  </p>
                  <p className="text-[11px] text-[var(--admin-muted)] truncate">{user?.email}</p>
                </div>
                <button
                  type="button"
                  onClick={logout}
                  title="Keluar dari sesi"
                  className="text-[var(--admin-muted)] hover:text-[var(--admin-danger)] transition"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;
