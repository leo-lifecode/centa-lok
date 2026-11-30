export type StatusPeriode = 'OPEN' | 'CLOSED';

export interface ClosingPeriodeType {
  id: string;
  tahun: number; // Tahun pembukuan
  bulan: number; // 1 - 12
  tanggalAwal: string; // YYYY-MM-DD, awal periode
  tanggalAkhir: string; // YYYY-MM-DD, akhir periode
  tanggalTutupBuku: string; // YYYY-MM-DD
  status: StatusPeriode;
  diubahOleh: string | null; // user yang melakukan perubahan
  waktuPerubahan: string | null; // ISO datetime
  catatan: string | null; // catatan saat tutup / buka kembali
}

export interface UpdateClosingPeriodePayload {
  tanggalTutupBuku?: string;
  status?: StatusPeriode;
  catatan?: string;
}

export const NAMA_BULAN = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];
