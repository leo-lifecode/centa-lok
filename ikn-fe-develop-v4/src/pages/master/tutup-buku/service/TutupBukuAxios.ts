import dayjs from 'dayjs';
import type {
  TutupBukuType,
  UpdateTutupBukuPayload,
} from '@pages/master/tutup-buku/interface/TutupBukuInterfaces';

/**
 * SERVICE SEMENTARA (FRONTEND SAJA).
 * Data disimpan di memori browser (hilang saat refresh) sampai API backend tersedia.
 * Saat backend siap, ganti isi fungsi di bawah dengan pemanggilan `api` (axiosInstance), mis.:
 *   GET   /api/v1/master/closing-periods?year=2026
 *   PATCH /api/v1/master/closing-periods/:id   { tanggalTutupBuku, status }
 * Bentuk data (TutupBukuType) dan nama fungsi dibuat tetap agar halaman tidak perlu diubah.
 */

const store = new Map<number, TutupBukuType[]>();
const delay = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms));

const buildYear = (tahun: number): TutupBukuType[] =>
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
    } as TutupBukuType;
  });

export const fetchDataTutupBuku = async (tahun: number): Promise<TutupBukuType[]> => {
  await delay();
  if (!store.has(tahun)) store.set(tahun, buildYear(tahun));
  return [...(store.get(tahun) as TutupBukuType[])];
};

export const updateTutupBuku = async (
  tahun: number,
  id: string,
  payload: UpdateTutupBukuPayload,
  userName: string
): Promise<TutupBukuType> => {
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
