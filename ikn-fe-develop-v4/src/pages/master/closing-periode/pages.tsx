import { useEffect, useMemo, useState } from 'react';
import { Alert, Button, Card, DatePicker, Input, Modal, Select, Space, Table, Tag } from 'antd';
import type { TableColumnsType } from 'antd';
import { EditOutlined, LockOutlined, UnlockOutlined } from '@ant-design/icons';
import dayjs, { type Dayjs } from 'dayjs';
import { showNotification } from '@/contexts/services/notificationService';
import { invalidateClosingPeriode } from '@/hooks/useClosingPeriode';
import * as ClosingPeriodeInterfaces from '@pages/master/closing-periode/interface/ClosingPeriodeInterfaces';
import {
  cekSyaratTutup,
  fetchDataClosingPeriode,
  updateClosingPeriode,
} from '@pages/master/closing-periode/service/ClosingPeriodeAxios';

const { NAMA_BULAN } = ClosingPeriodeInterfaces;
const FORMAT_TAMPIL = 'DD-MM-YYYY';

// TODO: ganti dengan nama user login (dari context auth) saat backend tersedia.
const CURRENT_USER = 'Administrator';

interface StatusModalState {
  row: ClosingPeriodeInterfaces.ClosingPeriodeType;
  target: ClosingPeriodeInterfaces.StatusPeriode;
}

export default function ClosingPeriodePage() {
  const thisYear = dayjs().year();
  const [tahun, setTahun] = useState<number>(thisYear);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<ClosingPeriodeInterfaces.ClosingPeriodeType[]>([]);

  // Ubah tanggal tutup buku
  const [editing, setEditing] = useState<ClosingPeriodeInterfaces.ClosingPeriodeType | null>(null);
  const [tanggalBaru, setTanggalBaru] = useState<Dayjs | null>(null);

  // Tutup / buka kembali periode
  const [statusModal, setStatusModal] = useState<StatusModalState | null>(null);
  const [catatan, setCatatan] = useState('');
  const [draftJurnal, setDraftJurnal] = useState(0);
  const [saving, setSaving] = useState(false);

  const tahunOptions = useMemo(
    () => Array.from({ length: 7 }, (_, i) => thisYear - 3 + i).map((y) => ({ value: y, label: String(y) })),
    [thisYear]
  );

  const load = async (year: number) => {
    try {
      setLoading(true);
      setData(await fetchDataClosingPeriode(year));
    } catch (e) {
      showNotification('error', 'Gagal', 'Gagal memuat data closing periode');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(tahun);
  }, [tahun]);

  const openStatusModal = async (
    row: ClosingPeriodeInterfaces.ClosingPeriodeType,
    target: ClosingPeriodeInterfaces.StatusPeriode
  ) => {
    setCatatan('');
    setDraftJurnal(0);
    setStatusModal({ row, target });
    if (target === 'CLOSED') {
      try {
        const result = await cekSyaratTutup(row.tahun, row.bulan);
        setDraftJurnal(result.draftJurnal);
      } catch (e) {
        // pengecekan hanya pemberitahuan; gagal tidak menghalangi penutupan
      }
    }
  };

  const handleSaveStatus = async () => {
    if (!statusModal) return;
    if (!catatan.trim()) {
      showNotification('warning', 'Peringatan', 'Catatan wajib diisi');
      return;
    }
    try {
      setSaving(true);
      const updated = await updateClosingPeriode(
        tahun,
        statusModal.row.id,
        { status: statusModal.target, catatan: catatan.trim() },
        CURRENT_USER
      );
      setData((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      invalidateClosingPeriode(); // semua DatePicker ikut memakai status terbaru
      showNotification(
        'success',
        'Berhasil',
        statusModal.target === 'CLOSED' ? 'Periode berhasil ditutup' : 'Periode berhasil dibuka kembali'
      );
      setStatusModal(null);
    } catch (e) {
      showNotification('error', 'Gagal', 'Gagal mengubah status periode');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveTanggal = async () => {
    if (!editing || !tanggalBaru) return;
    try {
      const updated = await updateClosingPeriode(
        tahun,
        editing.id,
        { tanggalTutupBuku: tanggalBaru.format('YYYY-MM-DD') },
        CURRENT_USER
      );
      setData((prev) => prev.map((item) => (item.id === editing.id ? updated : item)));
      showNotification('success', 'Berhasil', 'Tanggal tutup buku berhasil diubah');
      setEditing(null);
    } catch (e) {
      showNotification('error', 'Gagal', 'Gagal mengubah tanggal tutup buku');
    }
  };

  const columns: TableColumnsType<ClosingPeriodeInterfaces.ClosingPeriodeType> = [
    { title: 'Tahun', dataIndex: 'tahun', width: 90, align: 'center' },
    {
      title: 'Periode',
      dataIndex: 'bulan',
      width: 130,
      render: (bulan: number) => NAMA_BULAN[bulan - 1],
    },
    {
      title: 'Tanggal Awal',
      dataIndex: 'tanggalAwal',
      width: 130,
      align: 'center',
      render: (value: string) => dayjs(value).format(FORMAT_TAMPIL),
    },
    {
      title: 'Tanggal Akhir',
      dataIndex: 'tanggalAkhir',
      width: 130,
      align: 'center',
      render: (value: string) => dayjs(value).format(FORMAT_TAMPIL),
    },
    {
      title: 'Tanggal Tutup Buku',
      dataIndex: 'tanggalTutupBuku',
      width: 170,
      align: 'center',
      render: (value: string) => dayjs(value).format(FORMAT_TAMPIL),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      width: 110,
      align: 'center',
      render: (status: ClosingPeriodeInterfaces.StatusPeriode) =>
        status === 'CLOSED' ? <Tag color="red">Ditutup</Tag> : <Tag color="green">Terbuka</Tag>,
    },
    {
      title: 'Catatan',
      dataIndex: 'catatan',
      width: 220,
      render: (value: string | null) => value ?? '-',
    },
    {
      title: 'Diubah Oleh',
      dataIndex: 'diubahOleh',
      width: 140,
      render: (value: string | null) => value ?? '-',
    },
    {
      title: 'Waktu Perubahan',
      dataIndex: 'waktuPerubahan',
      width: 170,
      align: 'center',
      render: (value: string | null) => (value ? dayjs(value).format('DD-MM-YYYY HH:mm') : '-'),
    },
    {
      title: 'Aksi',
      key: 'aksi',
      width: 260,
      align: 'center',
      render: (_: unknown, row) => (
        <Space>
          <Button
            icon={<EditOutlined />}
            onClick={() => {
              setEditing(row);
              setTanggalBaru(dayjs(row.tanggalTutupBuku));
            }}
          >
            Ubah Tanggal
          </Button>
          {row.status === 'OPEN' ? (
            <Button type="primary" danger icon={<LockOutlined />} onClick={() => openStatusModal(row, 'CLOSED')}>
              Tutup
            </Button>
          ) : (
            <Button icon={<UnlockOutlined />} onClick={() => openStatusModal(row, 'OPEN')}>
              Buka Kembali
            </Button>
          )}
        </Space>
      ),
    },
  ];

  const statusTitle = statusModal
    ? `${statusModal.target === 'CLOSED' ? 'Tutup' : 'Buka Kembali'} Periode ${NAMA_BULAN[statusModal.row.bulan - 1]} ${statusModal.row.tahun}`
    : '';

  return (
    <>
      <Card
        title="Master Closing Periode"
        extra={
          <Space>
            <span>Tahun pembukuan</span>
            <Select value={tahun} options={tahunOptions} onChange={setTahun} style={{ width: 110 }} />
          </Space>
        }
        style={{ boxShadow: '0px 2px 5px rgba(0, 0, 0, 0.1)' }}
      >
        <Alert
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
          message="Hanya user dengan akses administrator yang boleh mengatur closing periode. Periode berstatus Ditutup atau yang belum dibuat tidak bisa dipakai untuk input, edit, maupun hapus data bertanggal. Tampilan ini masih memakai data contoh sampai API backend tersedia."
        />
        <Table
          rowKey="id"
          loading={loading}
          columns={columns}
          dataSource={data}
          pagination={false}
          scroll={{ x: 'max-content' }}
          size="middle"
        />
      </Card>

      <Modal
        open={!!editing}
        title={editing ? `Ubah Tanggal Tutup Buku - ${NAMA_BULAN[editing.bulan - 1]} ${editing.tahun}` : ''}
        okText="Simpan"
        cancelText="Batal"
        okButtonProps={{ disabled: !tanggalBaru }}
        onOk={handleSaveTanggal}
        onCancel={() => setEditing(null)}
        destroyOnClose
      >
        <p style={{ marginBottom: 8 }}>
          Periode:{' '}
          {editing
            ? `${dayjs(editing.tanggalAwal).format(FORMAT_TAMPIL)} s/d ${dayjs(editing.tanggalAkhir).format(FORMAT_TAMPIL)}`
            : '-'}
        </p>
        <DatePicker
          value={tanggalBaru}
          onChange={setTanggalBaru}
          format={FORMAT_TAMPIL}
          style={{ width: '100%' }}
          // Tanggal tutup buku tidak boleh sebelum awal periode.
          disabledDate={(current) => !!editing && current.isBefore(dayjs(editing.tanggalAwal), 'day')}
        />
      </Modal>

      <Modal
        open={!!statusModal}
        title={statusTitle}
        okText={statusModal?.target === 'CLOSED' ? 'Tutup Periode' : 'Buka Kembali'}
        okButtonProps={{ danger: statusModal?.target === 'CLOSED', loading: saving }}
        cancelText="Batal"
        onOk={handleSaveStatus}
        onCancel={() => setStatusModal(null)}
        destroyOnClose
      >
        {statusModal?.target === 'CLOSED' && draftJurnal > 0 && (
          <Alert
            type="warning"
            showIcon
            style={{ marginBottom: 12 }}
            message={`Masih ada ${draftJurnal} jurnal draft yang belum diposting pada periode ini (data contoh). Periode tetap bisa ditutup, tapi sebaiknya jurnal diposting dulu.`}
          />
        )}
        <p style={{ marginBottom: 8 }}>
          {statusModal?.target === 'CLOSED'
            ? 'Setelah ditutup, input, edit, dan hapus data bertanggal pada periode ini akan ditolak.'
            : 'Input, edit, dan hapus data bertanggal pada periode ini akan diizinkan kembali.'}
        </p>
        <Input.TextArea
          rows={3}
          value={catatan}
          maxLength={255}
          showCount
          placeholder="Catatan (wajib diisi)"
          onChange={(e) => setCatatan(e.target.value)}
        />
      </Modal>
    </>
  );
}
