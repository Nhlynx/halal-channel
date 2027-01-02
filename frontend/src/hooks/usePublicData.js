/**
 * usePublicData.js
 * Custom hook untuk fetch data dari endpoint publik API Halal Channel.
 */
import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';

/**
 * @param {string} endpoint  - path relatif dari baseURL, misal '/public/wisata'
 * @param {object} [params]  - query params tambahan
 */
const usePublicData = (endpoint, params = {}) => {
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const paramsKey = JSON.stringify(params || {});

  useEffect(() => {
    let active = true;
    const parsedParams = JSON.parse(paramsKey);

    const fetchData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const { data: res } = await api.get(endpoint, { params: parsedParams });
        if (!active) return;
        if (res?.success) {
          setData(Array.isArray(res.data) ? res.data : []);
          setPagination(res.pagination || null);
        } else {
          setData([]);
          setPagination(null);
          setError(res?.message || 'Gagal memuat data.');
        }
      } catch {
        if (!active) return;
        setData([]);
        setPagination(null);
        setError('Tidak dapat terhubung ke server. Pastikan backend aktif.');
      } finally {
        if (active) setIsLoading(false);
      }
    };

    fetchData();
    return () => {
      active = false;
    };
  }, [endpoint, paramsKey, reloadKey]);

  const refetch = useCallback(() => setReloadKey((k) => k + 1), []);

  return { data, pagination, isLoading, error, refetch };
};

export default usePublicData;
