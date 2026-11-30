import { useCallback, useEffect, useState } from 'react';
import { invalidateClosingPeriode } from '@/hooks/useClosingPeriode';
import { showNotification } from '@/contexts/services/notificationService';
import { handleMessageError } from '@/utils/func/func';
import type { ClosingPeriodeType, StatusPeriode } from '@pages/master/closing-periode/interface/ClosingPeriodeInterfaces';
import { fetchDataClosingPeriode, updateClosingPeriode } from '@pages/master/closing-periode/service/ClosingPeriodeAxios';

export default function useClosingPeriode() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<ClosingPeriodeType[]>([]);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setData(await fetchDataClosingPeriode());
    } catch (error) {
      showNotification('error', 'Gagal', handleMessageError(error, 'Gagal memuat data periode tutup buku'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const changeStatus = async (row: ClosingPeriodeType, status: StatusPeriode) => {
    try {
      await updateClosingPeriode(row.id, { status });
      invalidateClosingPeriode();
      showNotification('success', 'Berhasil', status === 'closed' ? 'Periode berhasil ditutup' : 'Periode berhasil dibuka kembali');
      await load();
    } catch (error) {
      showNotification('error', 'Gagal', handleMessageError(error, 'Gagal mengubah status periode'));
    }
  };

  return { loading, data, changeStatus };
}
