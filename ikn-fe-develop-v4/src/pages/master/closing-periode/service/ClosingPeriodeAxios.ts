import dayjs from 'dayjs';
import type {
  ClosingPeriodeType,
  UpdateClosingPeriodePayload,
} from '@pages/master/closing-periode/interface/ClosingPeriodeInterfaces';

/**
 * SERVICE SEMENTARA (FRONTEND SAJA).
 * Data disimpan di memori browser (hilang saat refresh) sampai API backend tersedia.
 * Saat backend siap, ganti isi fungsi di bawah dengan pemanggilan `api` (axiosInstance), mis.:
 *   GET   /api/v1/master/closing-periods?year=2026
 *   PATCH /api/v1/master/closing-periods/:id   { tanggalTutupBuku, status }
 * Bentuk data (ClosingPeriodeType) dan nama fungsi dibuat tetap agar halaman tidak perlu diubah.
 */

const store = new Map<number, ClosingPeriodeType[]>();
const delay = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms));

const buildYear = (tahun: number): ClosingPeriodeType[] =>
  Array.from({ length: 12 }, (_, i) => {
    const start = dayjs(`${tahun}-${String(i + 1).padStart(2, '0')}-01`);
    const end = start.endOf('month');
    // Contoh awal: bulan yang sudah lewat ditutup, sisanya terbuka.
    const closed = end.isBefore(dayjs(), 'day');
    return {
      id: `${tahun}-${i + 1}`,
      tahun,
      bulan: i + 1,
      tanggalAwal: start.format('YYYY-MM-DD'),
      tanggalAkhir: end.format('YYYY-MM-DD'),
      tanggalTutupBuku: end.format('YYYY-MM-DD'),
      status: closed ? 'CLOSED' : 'OPEN',
      diubahOleh: closed ? 'Administrator' : null,
      waktuPerubahan: closed ? end.add(1, 'day').toISOString() : null,
      catatan: closed ? 'Tutup buku bulanan' : null,
    } as ClosingPeriodeType;
  });

export const fetchDataClosingPeriode = async (tahun: number): Promise<ClosingPeriodeType[]> => {
  await delay();
  if (!store.has(tahun)) store.set(tahun, buildYear(tahun));
  return [...(store.get(tahun) as ClosingPeriodeType[])];
};

export const updateClosingPeriode = async (
  tahun: number,
  id: string,
  payload: UpdateClosingPeriodePayload,
  userName: string
): Promise<ClosingPeriodeType> => {
  await delay();
  const rows = store.get(tahun) ?? buildYear(tahun);
  const index = rows.findIndex((row) => row.id === id);
  if (index === -1) throw new Error('Periode tidak ditemukan');
  rows[index] = {
    ...rows[index],
    ...payload,
    diubahOleh: userName,
    waktuPerubahan: new Date().toISOString(),
  };
  store.set(tahun, rows);
  return rows[index];
};

/**
 * Daftar periode untuk DatePicker (`respectClosing`) dan pengecekan tombol Edit/Hapus.
 * Mock: tahun lalu, tahun ini, dan tahun depan. Tanggal di luar daftar dianggap "periode belum dibuat" (ditolak).
 * API nanti, mis.: GET /api/v1/master/closing-periods/lookup  -> daftar periode (awal, akhir, status)
 */
export const fetchPeriodsForPicker = async (): Promise<ClosingPeriodeType[]> => {
  const year = dayjs().year();
  const result = await Promise.all([year - 1, year, year + 1].map((y) => fetchDataClosingPeriode(y)));
  return result.flat();
};

/**
 * Syarat sebelum periode ditutup (hanya pemberitahuan, tidak memblokir).
 * Mock: bulan berjalan dianggap masih punya 2 jurnal draft sebagai contoh tampilan.
 * API nanti, mis.: GET /api/v1/master/closing-periods/:id/pre-check
 */
export const cekSyaratTutup = async (
  tahun: number,
  bulan: number
): Promise<{ draftJurnal: number }> => {
  await delay(150);
  const sekarang = dayjs();
  return { draftJurnal: tahun === sekarang.year() && bulan === sekarang.month() + 1 ? 2 : 0 };
};
