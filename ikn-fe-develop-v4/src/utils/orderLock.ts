/**
 * Alasan tombol Edit/Hapus pemesanan dinonaktifkan (untuk tooltip).
 * Pemesanan terkunci hanya bila sudah punya pengiriman aktif (hasDelivery);
 * status dipakai untuk memilih teks tooltip.
 * Mengembalikan undefined bila aksi diperbolehkan.
 */
export const getOrderLockReason = ({
  status,
  hasDelivery = false,
  hasPermission = true,
  action,
}: {
  status?: string | null;
  hasDelivery?: boolean;
  hasPermission?: boolean;
  action: 'diedit' | 'dihapus';
}): string | undefined => {
  if (hasDelivery) {
    if ((status || '').toLowerCase().includes('approved')) {
      return `Tidak bisa ${action} karena pemesanan sudah selesai (approved)`;
    }
    return `Tidak bisa ${action} karena pemesanan sudah masuk proses pengiriman (delivery order)`;
  }
  if (!hasPermission) {
    return `Anda tidak memiliki izin untuk ${action === 'diedit' ? 'mengedit' : 'menghapus'} data ini`;
  }
  return undefined;
};
