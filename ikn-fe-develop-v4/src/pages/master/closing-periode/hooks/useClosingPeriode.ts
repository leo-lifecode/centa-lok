import { useCallback, useEffect, useMemo, useState } from 'react';
import dayjs from 'dayjs';
import { showNotification } from '@/contexts/services/notificationService';
import { handleMessageError } from '@/utils/func/func';
import type { ClosingPeriodeType, CreateClosingPeriodePayload, StatusPeriode, UpdateClosingPeriodePayload } from '@pages/master/closing-periode/interface/ClosingPeriodeInterfaces';
import { fetchDataClosingPeriode, posClosingPeriode, updateClosingPeriode } from '@pages/master/closing-periode/service/ClosingPeriodeAxios';

export default function useClosingPeriode() {
  const thisYear = dayjs().year();
  const [tahun, setTahun] = useState(thisYear);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [data, setData] = useState<ClosingPeriodeType[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ClosingPeriodeType | null>(null);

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

  const openAdd = () => { setEditing(null); setModalOpen(true); };
  const openEdit = (row: ClosingPeriodeType) => { setEditing(row); setModalOpen(true); };
  const closeModal = () => setModalOpen(false);

  const addPeriod = async (payload: CreateClosingPeriodePayload) => {
    try {
      setSaving(true);
      await posClosingPeriode(payload);
      showNotification('success', 'Berhasil', 'Periode berhasil ditambahkan');
      setModalOpen(false);
      const targetYear = dayjs(payload.startDate).year();
      if (targetYear !== tahun) setTahun(targetYear);
      else await load(tahun);
    } catch (error) {
      showNotification('error', 'Gagal', handleMessageError(error, 'Gagal menambahkan periode'));
      throw error;
    } finally { setSaving(false); }
  };

  const editPeriod = async (id: string, payload: UpdateClosingPeriodePayload) => {
    try {
      setSaving(true);
      await updateClosingPeriode(id, payload);
      showNotification('success', 'Berhasil', 'Periode berhasil diubah');
      setModalOpen(false);
      await load(tahun);
    } catch (error) {
      showNotification('error', 'Gagal', handleMessageError(error, 'Gagal mengubah periode'));
      throw error;
    } finally { setSaving(false); }
  };

  const changeStatus = async (row: ClosingPeriodeType, status: StatusPeriode) => {
    try {
      await updateClosingPeriode(row.id, { status });
      showNotification('success', 'Berhasil', status === 'closed' ? 'Periode berhasil ditutup' : 'Periode berhasil dibuka kembali');
      await load(tahun);
    } catch (error) {
      showNotification('error', 'Gagal', handleMessageError(error, 'Gagal mengubah status periode'));
    }
  };

  return { tahun, setTahun, tahunOptions, loading, saving, data, modalOpen, editing,
    openAdd, openEdit, closeModal, addPeriod, editPeriod, changeStatus };
}
