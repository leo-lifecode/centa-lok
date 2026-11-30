import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router';
import dayjs from 'dayjs';
import { showNotification } from '@/contexts/services/notificationService';
import { handleMessageError } from '@/utils/func/func';
import type { ClosingPeriodeType, StatusPeriode } from '@pages/master/closing-periode/interface/ClosingPeriodeInterfaces';
import { fetchDataClosingPeriode, updateClosingPeriode } from '@pages/master/closing-periode/service/ClosingPeriodeAxios';

export default function useClosingPeriode() {
  const thisYear = dayjs().year();
  const location = useLocation();
  const routeYear = (location.state as { year?: number } | null)?.year;
  const [tahun, setTahun] = useState(routeYear ?? thisYear);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<ClosingPeriodeType[]>([]);

  const tahunOptions = useMemo(
    () => Array.from({ length: 7 }, (_, i) => thisYear - 3 + i).map((y) => ({ value: y, label: String(y) })),
    [thisYear],
  );

  const load = useCallback(async (year: number) => {
    try {
      setLoading(true);
      setData(await fetchDataClosingPeriode(year));
    } catch (error) {
      showNotification('error', 'Gagal', handleMessageError(error, 'Gagal memuat data periode tutup buku'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(tahun); }, [load, tahun]);

  const changeStatus = async (row: ClosingPeriodeType, status: StatusPeriode) => {
    try {
      await updateClosingPeriode(row.id, { status });
      showNotification('success', 'Berhasil', status === 'closed' ? 'Periode berhasil ditutup' : 'Periode berhasil dibuka kembali');
      await load(tahun);
    } catch (error) {
      showNotification('error', 'Gagal', handleMessageError(error, 'Gagal mengubah status periode'));
    }
  };

  return { tahun, setTahun, tahunOptions, loading, data, changeStatus };
}
