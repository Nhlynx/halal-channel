import { Routes, Route, Navigate } from 'react-router-dom';
import PageTitleUpdater from '../components/PageTitleUpdater';
import LoginForm from '../pages/LoginForm';
import RegisterForm from '../pages/RegisterForm';
import ForgotPasswordForm from '../pages/ForgotPasswordForm';
import ResetPasswordForm from '../pages/ResetPasswordForm';

// Halaman Utama & Publik
import Home from '../pages/Home';
import ResepPage from '../pages/public/ResepPage';
import ArtikelPage from '../pages/public/ArtikelPage';
import KulinerPage from '../pages/public/KulinerPage';
import WisataPage from '../pages/public/WisataPage';
import WisataDetailPage from '../pages/public/WisataDetailPage';
import KulinerDetailPage from '../pages/public/KulinerDetailPage';
import ResepDetailPage from '../pages/public/ResepDetailPage';
import ArtikelDetailPage from '../pages/public/ArtikelDetailPage';
import DirektoriCatalog from '../pages/public/DirektoriCatalog';
import DirektoriDetail from '../pages/public/DirektoriDetail';
import FavoritSaya from '../pages/public/FavoritSaya';

// Admin
import ProtectedAdminRoute from '../pages/admin/ProtectedAdminRoute';
import AdminLayout from '../pages/admin/AdminLayout';
import AdminDashboard from '../pages/admin/AdminDashboard';
import AdminKuliner from '../pages/admin/AdminKuliner';
import AdminEdukasi from '../pages/admin/AdminEdukasi';
import AdminResep from '../pages/admin/AdminResep';
import AdminWisata from '../pages/admin/AdminWisata';
import AdminUsers from '../pages/admin/AdminUsers';
import AdminLogs from '../pages/admin/AdminLogs';
import ModerasiKomunitas from '../pages/admin/ModerasiKomunitas';

const AppRoutes = () => {
  return (
    <>
      <PageTitleUpdater />
      <Routes>
        {/* ── Rute Publik ── */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<LoginForm />} />
        <Route path="/direktori" element={<DirektoriCatalog defaultTab="kuliner" />} />
        <Route path="/direktori/:tipe/:id" element={<DirektoriDetail />} />
        <Route path="/direktori/:id" element={<DirektoriDetail />} />
        <Route path="/wisata" element={<WisataPage />} />
        <Route path="/wisata/:id" element={<WisataDetailPage />} />
        <Route path="/kuliner" element={<KulinerPage />} />
        <Route path="/kuliner/:id" element={<KulinerDetailPage />} />
        <Route path="/resep" element={<ResepPage />} />
        <Route path="/resep/:id" element={<ResepDetailPage />} />
        <Route path="/artikel" element={<ArtikelPage />} />
        <Route path="/artikel/:id" element={<ArtikelDetailPage />} />
        <Route path="/favorit" element={<FavoritSaya />} />

        {/* Lupa Password, Reset Password & Registrasi */}
        <Route path="/forgot-password" element={<ForgotPasswordForm />} />
        <Route path="/reset-password" element={<ResetPasswordForm />} />
        <Route path="/register" element={<RegisterForm />} />

        {/* ── Rute Terproteksi Admin ── */}
        <Route
          path="/admin"
          element={
            <ProtectedAdminRoute>
              <AdminLayout />
            </ProtectedAdminRoute>
          }
        >
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="edukasi" element={<AdminEdukasi />} />
          <Route path="resep" element={<AdminResep />} />
          <Route path="kuliner" element={<AdminKuliner />} />
          <Route path="wisata" element={<AdminWisata />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="moderasi" element={<ModerasiKomunitas />} />
          <Route path="logs" element={<AdminLogs />} />
        </Route>

        {/* Fallback 404 */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
};

export default AppRoutes;
