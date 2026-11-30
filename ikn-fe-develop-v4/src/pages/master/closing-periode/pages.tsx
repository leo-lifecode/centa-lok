import { Button, Card, Popconfirm, Space, Table, Tag } from 'antd';
import type { TableColumnsType } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router';

import type { ClosingPeriodeType } from '@pages/master/closing-periode/interface/ClosingPeriodeInterfaces';
import useClosingPeriode from '@pages/master/closing-periode/hooks/useClosingPeriode';
import 'dayjs/locale/id';

const FORMAT_TAMPIL = 'DD MMMM YYYY';

const tgl = (value: string) => dayjs(value.slice(0, 10)).locale('id').format(FORMAT_TAMPIL);

export default function ClosingPeriodePage() {
  const navigate = useNavigate();

  const { loading, data, removeClosingPeriode } = useClosingPeriode();

  const columns: TableColumnsType<ClosingPeriodeType> = [
    {
      title: 'Nama Periode',
      dataIndex: 'periodName',
      width: 220,
    },
    {
      title: 'Tanggal Mulai',
      dataIndex: 'startDate',
      width: 180,
      align: 'center',
      render: (value: string) => tgl(value),
    },
    {
      title: 'Tanggal Akhir',
      dataIndex: 'endDate',
      width: 180,
      align: 'center',
      render: (value: string) => tgl(value),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      width: 120,
      align: 'center',
      render: (status: string) =>
        status === 'open' ? <Tag color="success">Aktif</Tag> : <Tag color="error">Closed</Tag>,
    },
    {
      title: 'Action',
      key: 'aksi',
      width: 220,
      align: 'center',
      render: (_: unknown, row) => (
        <Space>
          {/* BUTTON EDIT */}
          <Button
            type="primary"
            style={{
              backgroundColor: '#328E6E',
              borderColor: '#328E6E',
              color: '#fff',
            }}
            icon={<EditOutlined />}
            disabled={row.status === 'closed'}
            title={
              row.status === 'closed' ? 'Periode yang sudah ditutup tidak dapat diubah' : undefined
            }
            onClick={() =>
              navigate('/closing-periode/edit/' + row.id, {
                state: { record: row },
              })
            }
          >
            Edit
          </Button>

          {/* BUTTON DELETE */}
          <Popconfirm
            title="Hapus periode tutup buku?"
            description={`Periode "${row.periodName}" akan dihapus.`}
            okText="Ya, Hapus"
            cancelText="Batal"
            okButtonProps={{ danger: true }}
            onConfirm={() => removeClosingPeriode(row.id)}
          >
            <Button danger type="primary" icon={<DeleteOutlined />}>
              Delete
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Card
      title="Master Periode Tutup Buku"
      extra={
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => navigate('/closing-periode/add')}
        >
          Tambah
        </Button>
      }
      style={{
        boxShadow: '0px 2px 5px rgba(0, 0, 0, 0.1)',
      }}
    >
      <Table
        rowKey="id"
        loading={loading}
        columns={columns}
        dataSource={data}
        pagination={false}
        scroll={{ x: 'max-content' }}
        size="middle"
        locale={{
          emptyText: 'Belum ada data periode tutup buku.',
        }}
      />
    </Card>
  );
}
