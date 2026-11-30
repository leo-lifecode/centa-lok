import { Button, Card, Popconfirm, Select, Space, Table, Tag } from 'antd';
import type { TableColumnsType } from 'antd';
import { EditOutlined, LockOutlined, PlusOutlined, UnlockOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import type { ClosingPeriodeType, StatusPeriode } from '@pages/master/closing-periode/interface/ClosingPeriodeInterfaces';
import ClosingPeriodeAdd from '@pages/master/closing-periode/structure/add/ClosingPeriodeAdd';
import ClosingPeriodeUpdate from '@pages/master/closing-periode/structure/update/ClosingPeriodeUpdate';
import useClosingPeriode from '@pages/master/closing-periode/hooks/useClosingPeriode';

const FORMAT_TAMPIL = 'DD-MM-YYYY';
const tgl = (value: string) => dayjs(value.slice(0, 10)).format(FORMAT_TAMPIL);

export default function ClosingPeriodePage() {
  const { tahun, setTahun, tahunOptions, loading, saving, data, modalOpen, editing,
    openAdd, openEdit, closeModal, addPeriod, editPeriod, changeStatus } = useClosingPeriode();

  const columns: TableColumnsType<ClosingPeriodeType> = [
    { title: 'Nama Periode', dataIndex: 'periodName', width: 220 },
    { title: 'Tanggal Mulai', dataIndex: 'startDate', width: 130, align: 'center', render: (value: string) => tgl(value) },
    { title: 'Tanggal Akhir', dataIndex: 'endDate', width: 130, align: 'center', render: (value: string) => tgl(value) },
    { title: 'Status', dataIndex: 'status', width: 110, align: 'center',
      render: (status: StatusPeriode) => status === 'closed' ? <Tag color="red">Ditutup</Tag> : <Tag color="green">Terbuka</Tag> },
    { title: 'Dibuat Oleh', dataIndex: ['User_ClosingPeriods_createdByToUser', 'name'], width: 150, render: (value?: string) => value ?? '-' },
    { title: 'Diubah Oleh', dataIndex: ['User_ClosingPeriods_updatedByToUser', 'name'], width: 150, render: (value?: string) => value ?? '-' },
    { title: 'Waktu Perubahan', dataIndex: 'updatedAt', width: 170, align: 'center', render: (value: string) => dayjs(value).format('DD-MM-YYYY HH:mm') },
    { title: 'Aksi', key: 'aksi', width: 260, align: 'center',
      render: (_: unknown, row) => (
        <Space>
          <Button icon={<EditOutlined />} disabled={row.status === 'closed'}
            title={row.status === 'closed' ? 'Buka kembali periode untuk mengubah' : undefined} onClick={() => openEdit(row)}>Ubah</Button>
          {row.status === 'open' ? (
            <Popconfirm title={`Tutup periode "${row.periodName}"?`}
              description="Setelah ditutup, input bertanggal pada periode ini akan ditolak."
              okText="Ya, Tutup" cancelText="Batal" onConfirm={() => changeStatus(row, 'closed')}>
              <Button type="primary" danger icon={<LockOutlined />}>Tutup</Button>
            </Popconfirm>
          ) : (
            <Popconfirm title={`Buka kembali periode "${row.periodName}"?`}
              description="Input bertanggal pada periode ini akan diizinkan lagi."
              okText="Ya, Buka" cancelText="Batal" onConfirm={() => changeStatus(row, 'open')}>
              <Button icon={<UnlockOutlined />}>Buka Kembali</Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  return (
    <>
      <Card title="Master Periode Tutup Buku" extra={<Space><span>Tahun</span>
        <Select value={tahun} options={tahunOptions} onChange={setTahun} style={{ width: 110 }} />
        <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>Tambah</Button>
      </Space>} style={{ boxShadow: '0px 2px 5px rgba(0, 0, 0, 0.1)' }}>
        <Table rowKey="id" loading={loading} columns={columns} dataSource={data} pagination={false}
          scroll={{ x: 'max-content' }} size="middle"
          locale={{ emptyText: `Belum ada periode untuk tahun ${tahun}. Klik "Tambah" untuk membuat periode baru.` }} />
      </Card>
      <ClosingPeriodeAdd open={modalOpen && !editing} saving={saving} onCancel={closeModal} onSubmit={addPeriod} />
      <ClosingPeriodeUpdate open={modalOpen && Boolean(editing)} saving={saving} record={editing}
        onCancel={closeModal} onSubmit={editPeriod} />
    </>
  );
}
