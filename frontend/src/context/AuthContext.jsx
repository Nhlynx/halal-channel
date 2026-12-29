/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';

const AuthContext = createContext(null);

// Mode demo (pratinjau statis tanpa backend): lewati validasi sesi ke server
const isDemoMode = () => (import.meta.env.VITE_AUTH_MODE || 'api') === 'demo';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    try {
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Sinkronisasi token & verifikasi sesi saat pertama kali aplikasi dimuat
  useEffect(() => {
    const initAuth = async () => {
      if (isDemoMode()) {
        setLoading(false);
        return;
      }

      const storedToken = localStorage.getItem('token');
      if (storedToken) {
        // Pasang default Authorization header pada Axios
        api.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
        try {
          // Validasi token dan ambil profil user terbaru dari server
          const response = await api.get('/auth/me');
          if (response.data && response.data.success) {
            const userData = response.data.data;
            setUser(userData);
            localStorage.setItem('user', JSON.stringify(userData));
          }
        } catch (error) {
          console.warn('Sesi kedaluwarsa atau tidak valid, membersihkan status auth:', error);
          // Jika token tidak valid, bersihkan sesi
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          delete api.defaults.headers.common['Authorization'];
          setUser(null);
          setToken(null);
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  /**
   * Fungsi Logout
   * Menghapus kredensial, token, dan sesi aktif serta mengarahkan ke halaman login.
   */
  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete api.defaults.headers.common['Authorization'];

    setUser(null);
    setToken(null);

    // Alihkan ke rute login
    navigate('/login', { replace: true });
  }, [navigate]);

  // Axios response interceptor: tangkap 401 token kedaluwarsa -> logout otomatis & redirect /login
  useEffect(() => {
    const interceptorId = api.interceptors.response.use(
      (res) => res,
      (error) => {
        if (isDemoMode()) return Promise.reject(error);
        const status = error.response?.status;
        const url = error.config?.url || '';
        const isAuthEndpoint =
          url.includes('/auth/login') ||
          url.includes('/auth/register') ||
          url.includes('/auth/forgot-password') ||
          url.includes('/auth/reset-password');
        if (status === 401 && !isAuthEndpoint && localStorage.getItem('token')) {
          toast.error('Sesi Anda telah berakhir. Silakan login kembali.');
          logout();
        }
        return Promise.reject(error);
      }
    );
    return () => api.interceptors.response.eject(interceptorId);
  }, [logout]);

  /**
   * Fungsi Login
   * Menyimpan token & user ke state & localStorage, menyetel Authorization header Axios,
   * dan mengarahkan ke rute yang sesuai berdasarkan role pengguna.
   */
  const login = (userData, authToken, redirectTo = null, rememberMe = false) => {
    setToken(authToken);
    setUser(userData);

    // Simpan ke localStorage
    localStorage.setItem('token', authToken);
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('rememberMe', rememberMe ? '1' : '0');

    // Pasang header Authorization pada Axios
    api.defaults.headers.common['Authorization'] = `Bearer ${authToken}`;

    // Redirect & notifikasi berdasarkan role atau query redirect
    const roleName = userData?.role?.namaRole || '';
    if (redirectTo && redirectTo.startsWith('/')) {
      toast.success('Login berhasil!');
      navigate(redirectTo, { replace: true });
    } else if (roleName.toLowerCase() === 'admin') {
      toast.success('Selamat datang Admin!');
      navigate('/admin/dashboard', { replace: true });
    } else {
      toast.success('Login berhasil!');
      navigate('/', { replace: true });
    }
  };

  const value = {
    user,
    token,
    loading,
    isAuthenticated: Boolean(token && user),
    isAdmin: Boolean(user?.role?.namaRole?.toLowerCase() === 'admin'),
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom Hook untuk mempermudah konsumsi AuthContext di seluruh komponen
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
