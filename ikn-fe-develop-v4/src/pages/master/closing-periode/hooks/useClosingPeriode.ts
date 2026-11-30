import { useCallback, useEffect, useState } from 'react';

import { invalidateClosingPeriode } from '@/hooks/useClosingPeriode';
import { showNotification } from '@/contexts/services/notificationService';
import { handleMessageError } from '@/utils/func/func';

import type {
  ClosingPeriodeType,
  StatusPeriode,
} from '@pages/master/closing-periode/interface/ClosingPeriodeInterfaces';

import {
  fetchDataClosingPeriode,
  updateClosingPeriode,
  deleteClosingPeriode,
} from '@pages/master/closing-periode/service/ClosingPeriodeAxios';

export default function useClosingPeriode() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<ClosingPeriodeType[]>([]);

  // ==========================================
  // GET ALL CLOSING PERIODS
  // ==========================================
  const load = useCallback(async () => {
    try {
      setLoading(true);

      const result = await fetchDataClosingPeriode();
      setData(result);
    } catch (error) {
      showNotification(
        'error',
        'Gagal',
        handleMessageError(error, 'Gagal memuat data periode tutup buku')
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // ==========================================
  // REFRESH DATA AFTER ACTION
  // ==========================================
  const refreshData = async () => {
    const result = await fetchDataClosingPeriode();
    setData(result);
  };

  // ==========================================
  // INITIAL LOAD
  // ==========================================
  useEffect(() => {
    void load();
  }, [load]);

  // ==========================================
  // CHANGE CLOSING PERIOD STATUS
  // ==========================================
  const changeStatus = async (row: ClosingPeriodeType, status: StatusPeriode) => {
    try {
      setLoading(true);

      await updateClosingPeriode(row.id, { status });

      // Invalidate cache periode tutup buku
      invalidateClosingPeriode();

      showNotification(
        'success',
        'Berhasil',
        status === 'closed' ? 'Periode berhasil ditutup' : 'Periode berhasil dibuka kembali'
      );

      // Refresh tabel
      await refreshData();
    } catch (error) {
      showNotification(
        'error',
        'Gagal',
        handleMessageError(error, 'Gagal mengubah status periode')
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // DELETE CLOSING PERIOD (SOFT DELETE)
  // ==========================================
  const removeClosingPeriode = async (id: string) => {
    try {
      setLoading(true);

      await deleteClosingPeriode(id);

      // Invalidate cache periode tutup buku
      invalidateClosingPeriode();

      showNotification('success', 'Berhasil', 'Periode berhasil dihapus');

      // Refresh tabel
      await refreshData();
    } catch (error) {
      showNotification('error', 'Gagal', handleMessageError(error, 'Gagal menghapus periode'));
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    data,
    load,
    changeStatus,
    removeClosingPeriode,
  };
}
