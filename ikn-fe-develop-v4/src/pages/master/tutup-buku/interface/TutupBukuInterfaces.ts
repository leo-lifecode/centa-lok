export type StatusPeriode = 'OPEN' | 'CLOSED';

export interface TutupBukuType {
  id: string;
  tahun: number; // Tahun pembukuan
  bulan: number; // 1 - 12
  tanggalAwal: string; // YYYY-MM-DD, awal periode
  tanggalAkhir: string; // YYYY-MM-DD, akhir periode
  tanggalTutupBuku: string; // YYYY-MM-DD
  status: StatusPeriode;
  diubahOleh: string | null; // user yang melakukan perubahan
  waktuPerubahan: string | null; // ISO datetime
}

export interface UpdateTutupBukuPayload {
  tanggalTutupBuku?: string;
  status?: StatusPeriode;
}
