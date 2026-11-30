import { useEffect, useMemo, useState } from 'react';
import { Button, Card, DatePicker, Form, Input, Modal, Popconfirm, Select, Space, Table, Tag } from 'antd';
import type { TableColumnsType } from 'antd';
import { EditOutlined, LockOutlined, PlusOutlined, UnlockOutlined } from '@ant-design/icons';
import dayjs, { type Dayjs } from 'dayjs';
import { showNotification } from '@/contexts/services/notificationService';
import { handleMessageError } from '@/utils/func/func';
import * as ClosingPeriodeInterfaces from '@pages/master/closing-periode/interface/ClosingPeriodeInterfaces';
import {
  fetchDataClosingPeriode,
  posClosingPeriode,
  updateClosingPeriode,
} from '@pages/master/closing-periode/service/ClosingPeriodeAxios';

const FORMAT_TAMPIL = 'DD-MM-YYYY';
const FORMAT_API = 'YYYY-MM-DD';
// Tanggal dari DB bertipe DATE; ambil 10 karakter pertama agar tidak bergeser oleh zona waktu.
const tgl = (value: string) => dayjs(value.slice(0, 10)).format(FORMAT_TAMPIL);

interface FormValues {
  periodName: string;
  rentang: [Dayjs, Dayjs];
  status: ClosingPeriodeInterfaces.StatusPeriode;
}

export default function ClosingPeriodePage() {
  const thisYear = dayjs().year();
  const [tahun, setTahun] = useState<number>(thisYear);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [data, setData] = useState<ClosingPeriodeInterfaces.ClosingPeriodeType[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ClosingPeriodeInterfaces.ClosingPeriodeType | null>(null);
  const [form] = Form.useForm<FormValues>();

  const tahunOptions = useMemo(
    () => Array.from({ length: 7 }, (_, i) => thisYear - 3 + i).map((y) => ({ value: y, label: String(y) })),
    [thisYear]
  );

  const load = async (year: number) => {
    try {
      setLoading(true);
      setData(await fetchDataClosingPeriode(year));
    } catch (e) {
      showNotification('error', 'Gagal', handleMessageError(e, 'Gagal memuat data periode tutup buku'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(tahun);
  }, [tahun]);

  const openAdd = () => {
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({ status: 'open' });
    setModalOpen(true);
  };

  const openEdit = (row: ClosingPeriodeInterfaces.ClosingPeriodeType) => {
    setEditing(row);
    form.setFieldsValue({
      periodName: row.periodName,
      rentang: [dayjs(row.startDate.slice(0, 10)), dayjs(row.endDate.slice(0, 10))],
      status: row.status,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (values: FormValues) => {
    const [start, end] = values.rentang;
    try {
      setSaving(true);
      if (editing) {
        await updateClosingPeriode(editing.id, {
          periodName: values.periodName,
          startDate: start.format(FORMAT_API),
          endDate: end.format(FORMAT_API),
        });
        showNotification('success', 'Berhasil', 'Periode berhasil diubah');
      } else {
        await posClosingPeriode({
          periodName: values.periodName,
          startDate: start.format(FORMAT_API),
          endDate: end.format(FORMAT_API),
          status: values.status,
        });
        showNotification('success', 'Berhasil', 'Periode berhasil ditambahkan');
      }
      setModalOpen(false);
      // Jika periode jatuh di tahun lain, pindah ke tahun tersebut agar langsung terlihat.
      if (!editing && start.year() !== tahun) setTahun(start.year());
      else await load(tahun);
    } catch (e) {
      showNotification(
        'error',
        'Gagal',
        handleMessageError(e, editing ? 'Gagal mengubah periode' : 'Gagal menambahkan periode')
      );
    } finally {
      setSaving(false);
    }
  };

  const handleStatus = async (
    row: ClosingPeriodeInterfaces.ClosingPeriodeType,
    status: ClosingPeriodeInterfaces.StatusPeriode
  ) => {
    try {
      await updateClosingPeriode(row.id, { status });
      showNotification(
        'success',
        'Berhasil',
        status === 'closed' ? 'Periode berhasil ditutup' : 'Periode berhasil dibuka kembali'
      );
      await load(tahun);
    } catch (e) {
      showNotification('error', 'Gagal', handleMessageError(e, 'Gagal mengubah status periode'));
    }
  };

  const columns: TableColumnsType<ClosingPeriodeInterfaces.ClosingPeriodeType> = [
    { title: 'Nama Periode', dataIndex: 'periodName', width: 220 },
    {
      title: 'Tanggal Mulai',
      dataIndex: 'startDate',
      width: 130,
      align: 'center',
      render: (value: string) => tgl(value),
    },
    {
      title: 'Tanggal Akhir',
      dataIndex: 'endDate',
      width: 130,
      align: 'center',
      render: (value: string) => tgl(value),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      width: 110,
      align: 'center',
      render: (status: ClosingPeriodeInterfaces.StatusPeriode) =>
        status === 'closed' ? <Tag color="red">Ditutup</Tag> : <Tag color="green">Terbuka</Tag>,
    },
    {
      title: 'Dibuat Oleh',
      dataIndex: ['User_ClosingPeriods_createdByToUser', 'name'],
      width: 150,
      render: (value?: string) => value ?? '-',
    },
    {
      title: 'Diubah Oleh',
      dataIndex: ['User_ClosingPeriods_updatedByToUser', 'name'],
      width: 150,
      render: (value?: string) => value ?? '-',
    },
    {
      title: 'Waktu Perubahan',
      dataIndex: 'updatedAt',
      width: 170,
      align: 'center',
      render: (value: string) => dayjs(value).format('DD-MM-YYYY HH:mm'),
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
            disabled={row.status === 'closed'}
            title={row.status === 'closed' ? 'Buka kembali periode untuk mengubah' : undefined}
            onClick={() => openEdit(row)}
          >
            Ubah
          </Button>
          {row.status === 'open' ? (
            <Popconfirm
              title={`Tutup periode "${row.periodName}"?`}
              description="Setelah ditutup, input bertanggal pada periode ini akan ditolak."
              okText="Ya, Tutup"
              cancelText="Batal"
              onConfirm={() => handleStatus(row, 'closed')}
            >
              <Button type="primary" danger icon={<LockOutlined />}>
                Tutup
              </Button>
            </Popconfirm>
          ) : (
            <Popconfirm
              title={`Buka kembali periode "${row.periodName}"?`}
              description="Input bertanggal pada periode ini akan diizinkan lagi."
              okText="Ya, Buka"
              cancelText="Batal"
              onConfirm={() => handleStatus(row, 'open')}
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
        title="Master Periode Tutup Buku"
        extra={
          <Space>
            <span>Tahun</span>
            <Select value={tahun} options={tahunOptions} onChange={setTahun} style={{ width: 110 }} />
            <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>
              Tambah
            </Button>
          </Space>
        }
        style={{ boxShadow: '0px 2px 5px rgba(0, 0, 0, 0.1)' }}
      >
        <Table
          rowKey="id"
          loading={loading}
          columns={columns}
          dataSource={data}
          pagination={false}
          scroll={{ x: 'max-content' }}
          size="middle"
          locale={{ emptyText: `Belum ada periode untuk tahun ${tahun}. Klik "Tambah" untuk membuat periode baru.` }}
        />
      </Card>

      <Modal
        open={modalOpen}
        title={editing ? 'Ubah Periode Tutup Buku' : 'Tambah Periode Tutup Buku'}
        okText="Simpan"
        cancelText="Batal"
        confirmLoading={saving}
        onOk={() => form.submit()}
        onCancel={() => setModalOpen(false)}
        destroyOnClose
        forceRender
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit} style={{ marginTop: 16 }}>
          <Form.Item
            label="Nama Periode"
            name="periodName"
            rules={[{ required: true, message: 'Nama periode wajib diisi' }, { max: 255, message: 'Maksimal 255 karakter' }]}
          >
            <Input placeholder="Contoh: Periode November 2026" />
          </Form.Item>
          <Form.Item
            label="Tanggal Mulai - Tanggal Akhir"
            name="rentang"
            rules={[{ required: true, message: 'Tanggal mulai dan akhir wajib diisi' }]}
          >
            <DatePicker.RangePicker format={FORMAT_TAMPIL} style={{ width: '100%' }} />
          </Form.Item>
          {!editing && (
            <Form.Item label="Status Awal" name="status" rules={[{ required: true }]}>
              <Select
                options={[
                  { value: 'open', label: 'Terbuka' },
                  { value: 'closed', label: 'Ditutup' },
                ]}
              />
            </Form.Item>
          )}
        </Form>
      </Modal>
    </>
  );
}
