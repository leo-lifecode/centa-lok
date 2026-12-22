/**
 * Alasan tombol Edit/Hapus pemesanan dinonaktifkan (untuk tooltip).
 * Mengembalikan undefined bila aksi diperbolehkan.
 */
export const getOrderLockReason = ({
  status,
  closed = false,
  hasPermission = true,
  action,
}: {
  status?: string | null;
  closed?: boolean;
  hasPermission?: boolean;
  action: 'diedit' | 'dihapus';
}): string | undefined => {
  const s = (status || '').toLowerCase();
  if (s.includes('approved')) {
    return `Tidak bisa ${action} karena pemesanan sudah selesai (approved)`;
  }
  if (s.includes('delivery')) {
    return `Tidak bisa ${action} karena pemesanan sudah masuk proses pengiriman (delivery order)`;
  }
  if (s && !s.includes('waiting')) {
    return `Tidak bisa ${action} karena status pemesanan sudah ${status}`;
  }
  if (closed) {
    return `Tidak bisa ${action} karena periode sudah ditutup (closing)`;
  }
  if (!hasPermission) {
    return `Anda tidak memiliki izin untuk ${action === 'diedit' ? 'mengedit' : 'menghapus'} data ini`;
  }
  return undefined;
};
