import { useCallback, useEffect, useState } from 'react';
import dayjs, { type Dayjs } from 'dayjs';
import {
  NAMA_BULAN,
  type ClosingPeriodeType,
} from '@pages/master/closing-periode/interface/ClosingPeriodeInterfaces';
import { fetchPeriodsForPicker } from '@pages/master/closing-periode/service/ClosingPeriodeAxios';

/**
 * Aturan periode (global) untuk form bertanggal.
 * - Daftar periode diambil sekali lalu disimpan (cache) dan dipakai bersama semua komponen.
 * - Panggil `invalidateClosingPeriode()` setelah periode ditutup / dibuka agar semua DatePicker ikut diperbarui.
 */
let cache: Promise<ClosingPeriodeType[]> | null = null;
const listeners = new Set<() => void>();

const load = () => {
  if (!cache) cache = fetchPeriodsForPicker();
  return cache;
};

export const invalidateClosingPeriode = () => {
  cache = null;
  listeners.forEach((listener) => listener());
};

type DateInput = Dayjs | string | Date | null | undefined;

export const useClosingPeriode = (enabled = true) => {
  const [periods, setPeriods] = useState<ClosingPeriodeType[] | null>(null);

  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    const run = () =>
      load()
        .then((result) => alive && setPeriods(result))
        .catch(() => alive && setPeriods([]));
    run();
    listeners.add(run);
    return () => {
      alive = false;
      listeners.delete(run);
    };
  }, [enabled]);

  /** Alasan tanggal ditolak karena periode (null = boleh). Belum dimuat = tidak memblokir. */
  const getClosedReason = useCallback(
    (date: DateInput): string | null => {
      if (!date || !periods) return null;
      const d = dayjs(date);
      const period = periods.find(
        (item) => !d.isBefore(item.tanggalAwal, 'day') && !d.isAfter(item.tanggalAkhir, 'day')
      );
      if (!period) return 'Periode untuk tanggal ini belum dibuat di Master Closing Periode.';
      if (period.status === 'CLOSED') {
        return `Periode ${NAMA_BULAN[period.bulan - 1]} ${period.tahun} sudah ditutup.`;
      }
      return null;
    },
    [periods]
  );

  /** Untuk input tanggal: periode + tidak boleh melewati hari ini. */
  const getInputReason = useCallback(
    (date: DateInput): string | null => {
      if (!date) return null;
      if (dayjs(date).isAfter(dayjs(), 'day')) return 'Tanggal tidak boleh melewati hari ini.';
      return getClosedReason(date);
    },
    [getClosedReason]
  );

  return {
    loading: enabled && periods === null,
    getClosedReason,
    getInputReason,
    /** Untuk tombol Edit / Hapus: data di periode tertutup tidak boleh diubah. */
    isDateClosed: (date: DateInput) => getClosedReason(date) !== null,
  };
};
