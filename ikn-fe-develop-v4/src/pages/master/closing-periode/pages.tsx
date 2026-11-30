import { useEffect, useMemo, useState } from 'react';
import { Alert, Button, Card, DatePicker, Modal, Popconfirm, Select, Space, Table, Tag } from 'antd';
import type { TableColumnsType } from 'antd';
import { EditOutlined, LockOutlined, UnlockOutlined } from '@ant-design/icons';
import dayjs, { type Dayjs } from 'dayjs';
import { showNotification } from '@/contexts/services/notificationService';
import * as ClosingPeriodeInterfaces from '@pages/master/closing-periode/interface/ClosingPeriodeInterfaces';
import { fetchDataClosingPeriode, updateClosingPeriode } from '@pages/master/closing-periode/service/ClosingPeriodeAxios';

const NAMA_BULAN = [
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
const FORMAT_TAMPIL = 'DD-MM-YYYY';

// TODO: ganti dengan nama user login (dari context auth) saat backend tersedia.
const CURRENT_USER = 'Administrator';

export default function ClosingPeriodePage() {
  const thisYear = dayjs().year();
  const [tahun, setTahun] = useState<number>(thisYear);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<ClosingPeriodeInterfaces.ClosingPeriodeType[]>([]);
  const [editing, setEditing] = useState<ClosingPeriodeInterfaces.ClosingPeriodeType | null>(null);
  const [tanggalBaru, setTanggalBaru] = useState<Dayjs | null>(null);

  const tahunOptions = useMemo(
    () => Array.from({ length: 7 }, (_, i) => thisYear - 3 + i).map((y) => ({ value: y, label: String(y) })),
    [thisYear]
  );

  const load = async (year: number) => {
    try {
      setLoading(true);
      setData(await fetchDataClosingPeriode(year));
    } catch (e) {
      showNotification('error', 'Gagal', 'Gagal memuat data tutup buku');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(tahun);
  }, [tahun]);

  const handleStatus = async (
    row: ClosingPeriodeInterfaces.ClosingPeriodeType,
    status: ClosingPeriodeInterfaces.StatusPeriode
  ) => {
    try {
      const updated = await updateClosingPeriode(tahun, row.id, { status }, CURRENT_USER);
      setData((prev) => prev.map((item) => (item.id === row.id ? updated : item)));
      showNotification(
        'success',
        'Berhasil',
        status === 'CLOSED' ? 'Periode berhasil ditutup' : 'Periode berhasil dibuka kembali'
      );
    } catch (e) {
      showNotification('error', 'Gagal', 'Gagal mengubah status periode');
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
            <Popconfirm
              title={`Tutup periode ${NAMA_BULAN[row.bulan - 1]} ${row.tahun}?`}
              description="Setelah ditutup, input bertanggal pada periode ini akan ditolak."
              okText="Ya, Tutup"
              cancelText="Batal"
              onConfirm={() => handleStatus(row, 'CLOSED')}
            >
              <Button type="primary" danger icon={<LockOutlined />}>
                Tutup
              </Button>
            </Popconfirm>
          ) : (
            <Popconfirm
              title={`Buka kembali periode ${NAMA_BULAN[row.bulan - 1]} ${row.tahun}?`}
              description="Input bertanggal pada periode ini akan diizinkan lagi."
              okText="Ya, Buka"
              cancelText="Batal"
              onConfirm={() => handleStatus(row, 'OPEN')}
            >
              <Button icon={<UnlockOutlined />}>Buka Kembali</Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  return (
    <>
      <Card
        title="Master Tanggal Tutup Buku"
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
          message="Hanya user dengan akses administrator yang boleh mengatur tanggal tutup buku. Tampilan ini masih memakai data contoh sampai API backend tersedia."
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
          Periode: {editing ? `${dayjs(editing.tanggalAwal).format(FORMAT_TAMPIL)} s/d ${dayjs(editing.tanggalAkhir).format(FORMAT_TAMPIL)}` : '-'}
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
    </>
  );
}
