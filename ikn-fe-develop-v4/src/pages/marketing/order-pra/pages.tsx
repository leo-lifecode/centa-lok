import TableDragDrop from '@/components/atoms/table/TableDragDrop';
import { Pagination, type TableColumnsType, InputRef, TableColumnType } from 'antd';
import { useMemo, useRef, useState } from 'react';
import { Space, Popconfirm, Tooltip } from 'antd';
import { DeleteOutlined } from '@ant-design/icons';

import { FilePdf, MagnifyingGlass } from '@phosphor-icons/react';
import type { FilterDropdownProps } from 'antd/es/table/interface';
import Highlighter from 'react-highlight-words';
import * as OrderPraAxios from '@pages/marketing/order-pra/service/OrderPraAxios';
import * as globalHooks from '@/hooks';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { currencyFormatter, hasAccessButton } from '@/utils/helper';
import 'photoviewer/dist/photoviewer.css';
import { ButtonDetailGroup, ButtonEditGroup } from '@/components/atoms/button/buttonTableGroups';
import * as OrderPraInterfaces from '@pages/marketing/order-pra/interface/OrderPraInterfaces';
import { showNotification } from '@/contexts/services/notificationService';
import RenderInput from './structure/Components/RenderInput';
import { useAccess } from '@/contexts/AccessContext';
import { getOrderLockReason } from '@/utils/orderLock';
import { handleMessageError } from '@/utils/func/func';
import { useAppNavigate } from '@/hooks/React/useAppNavigate';
import { useEffect } from '@/hooks/React/useEffect';
import { Button, Card } from '@/components/ui';
dayjs.extend(utc);
dayjs.extend(timezone);

type DataIndex = keyof OrderPraInterfaces.PurchaseOrderData;

export default function OrderPraPage() {
  const navigate = useAppNavigate();
  const [searchText, setSearchText] = useState<string>('');
  const [idDelete, setIdDelete] = useState<string>('');
  const [searchedColumn, setSearchedColumn] = useState('');
  const searchInput = useRef<InputRef>(null);
  const [dataTable, setTable] = useState({
    data: [],
    page: 1,
    limit: 5,
    loading: false,
    date: null,
    total: 0,
    status: null,
    orderNumber: null,
    customerName: null,
    franco: null,
    description: null,
    subtotalAmount: null,
    typePo: 'RA',
  });
  const [unit, setUnit] = useState({
    data: [],
    page: 1,
    limit: 5,
    loading: false,
    nama: '',
  });
  const { access } = useAccess();

  useEffect(() => {
    const fetch = async () => {
      const res = await OrderPraAxios.fetchDataOrderPra(dataTable);
      setTable((prev) => ({
        ...prev,
        data: res?.data.data.data,
        loading: false,
        total: res?.data.data.totalData,
      }));
    };
    fetch();
  }, [
    dataTable.page,
    dataTable.date,
    dataTable.status,
    dataTable.orderNumber,
    dataTable.customerName,
    dataTable.franco,
    dataTable.description,
    dataTable.subtotalAmount,
  ]);

  const dataSource: OrderPraInterfaces.PurchaseOrderItemType[] = useMemo(
    () => dataTable.data,
    [dataTable.data]
  );

  globalHooks.useFetchOptions(unit, setUnit, OrderPraAxios.fetchDataUnit, [unit.nama]);

  useEffect(() => {
    const newDdata = dataTable.data.filter((item: any) => item.id != idDelete);
    setTable((prev) => ({
      ...prev,
      page: 1,
      data: newDdata,
      total: prev.total - 1,
    }));
  }, [idDelete]);

  const handleSearch = (
    selectedKeys: string[],
    confirm: FilterDropdownProps['confirm'],
    dataIndex: DataIndex
  ) => {
    confirm();
    setTable((prev) => ({ ...prev, page: 1, [dataIndex]: selectedKeys[0] }));
  };

  const handleReset = (
    clearFilters: () => void,
    confirm: FilterDropdownProps['confirm'],
    dataIndex: string
  ) => {
    clearFilters();
    setSearchText('');
    confirm();
    setTable((prev) => ({ ...prev, [dataIndex]: null }));
  };

  const getColumnSearchProps = (
    dataIndex: DataIndex
  ): TableColumnType<OrderPraInterfaces.PurchaseOrderData> => ({
    filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters, close }) => (
      <div
        style={{
          padding: 8,
          background: 'white',
          zIndex: 99999,
          position: 'relative',
        }}
        onKeyDown={(e) => e.stopPropagation()}
      >
        {RenderInput(dataIndex, setSelectedKeys, selectedKeys, handleSearch, searchInput)}
        <Space>
          <Button
            type="primary"
            onClick={() => handleSearch(selectedKeys as string[], confirm, dataIndex)}
            icon={<MagnifyingGlass />}
            size="small"
            style={{ width: 90 }}
          >
            Search
          </Button>
          <Button
            onClick={() => clearFilters && handleReset(clearFilters, confirm, dataIndex)}
            size="small"
            style={{ width: 90 }}
          >
            Reset
          </Button>
          <Button
            type="link"
            size="small"
            onClick={() => {
              confirm({ closeDropdown: false });
              setSearchText((selectedKeys as string[])[0]);
              setSearchedColumn(dataIndex);
            }}
          >
            Filter
          </Button>
          <Button
            type="link"
            size="small"
            onClick={() => {
              close();
            }}
          >
            close
          </Button>
        </Space>
      </div>
    ),
    filterIcon: (filtered: boolean) => (
      <MagnifyingGlass style={{ color: filtered ? '#1677ff' : undefined }} />
    ),
    filterDropdownProps: {
      onOpenChange(open) {
        if (open) {
          setTimeout(() => searchInput.current?.select(), 100);
        }
      },
    },
    render: (text) =>
      searchedColumn === dataIndex ? (
        <Highlighter
          highlightStyle={{ backgroundColor: '#ffc069', padding: 0 }}
          searchWords={[searchText]}
          autoEscape
          textToHighlight={text ? text.toString() : ''}
        />
      ) : (
        text
      ),
  });

  const handleEdit = (id: string) => {
    navigate(`/po-order-pra/edit/${id}`);
  };

  const handleDetail = (id: string) => {
    navigate(`/po-order-pra/detail/${id}`);
  };

  const handleOpenFile = async (url: string) => {
    try {
      const data = await OrderPraAxios.getFileOrderPra(url);
      if (data) {
        const link = document.createElement('a');
        link.href = data;
        link.target = '_blank';
        link.setAttribute('download', '');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (error) {
      showNotification('error', 'Gagal', 'Terjadi Kesalahan');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await OrderPraAxios.delOrderPra(id);
      setIdDelete(id);
      showNotification('success', 'Berhasil', 'Berhasil Hapus Data');
    } catch (e) {
      showNotification('error', 'Gagal', handleMessageError(e, 'Gagal Hapus Data'));
    }
  };

  const baseColumns = (acc: any): TableColumnsType<OrderPraInterfaces.PurchaseOrderData> => [
    {
      title: 'Nomor Pesanan',
      dataIndex: 'orderNumber',
      width: 200,
      align: 'center',
      ...getColumnSearchProps('orderNumber'),
    },

    {
      title: 'Nama Customer',
      dataIndex: 'customerName',
      width: 200,
      align: 'center',
      ...getColumnSearchProps('customerName'),
    },
    {
      title: 'Tanggal Pesanan',
      dataIndex: 'date',
      width: 200,
      align: 'center',
      ...getColumnSearchProps('date'),
      render: (date: Date) => <span>{dayjs(date).format('DD MMM YYYY')}</span>,
    },

    {
      title: 'Franco',
      dataIndex: 'franco',
      width: 200,
      align: 'center',
      ...getColumnSearchProps('franco'),
    },
    {
      title: 'Deskripsi',
      dataIndex: 'description',
      width: 200,
      align: 'center',
      ...getColumnSearchProps('description'),
    },
    {
      title: 'Harga Total',
      dataIndex: 'subtotalAmount',
      width: 200,
      align: 'center',
      ...getColumnSearchProps('subtotalAmount'),
      render: (subtotalAmount: number) => {
        return <p>Rp{currencyFormatter(subtotalAmount)}</p>;
      },
    },

    {
      title: 'Kontrak/Pesanan',
      dataIndex: 'fileUrl',
      width: 200,
      align: 'center',
      render: (_: any, record: any) => {
        return (
          <Button
            style={{
              backgroundColor: '#309898',
              borderColor: '#309898',
              color: 'white',
            }}
            icon={<FilePdf />}
            onClick={() => handleOpenFile(record.fileUrl)}
          >
            Pesanan
          </Button>
        );
      },
    },
    {
      title: 'Aksi',
      dataIndex: 'action',
      width: 200,
      fixed: 'right',
      align: 'center',
      render: (_: any, record: any) => (
        <Space>
          <ButtonDetailGroup
            disabled={!hasAccessButton(acc, '/po-order-pra', 'view')}
            onClick={() => handleDetail(record.id)}
          />
          {(() => {
            const editReason = getOrderLockReason({
              status: record?.status,
              hasDelivery: (record?._count?.DeliveryOrder ?? 0) > 0,
              hasPermission: hasAccessButton(acc, '/po-order-pra', 'edit'),
              action: 'diedit',
            });
            const deleteReason = getOrderLockReason({
              status: record?.status,
              hasDelivery: (record?._count?.DeliveryOrder ?? 0) > 0,
              hasPermission: hasAccessButton(acc, '/po-order-pra', 'delete'),
              action: 'dihapus',
            });
            return (
              <>
                <Tooltip title={editReason}>
                  <span>
                    <ButtonEditGroup
                      disabled={!!editReason}
                      onClick={() => handleEdit(record.id)}
                    />
                  </span>
                </Tooltip>
                <Tooltip title={deleteReason}>
                  <span>
                    <Popconfirm
                      title="Apakah Anda yakin ingin menghapus data ini?"
                      okText="Ya"
                      cancelText="Batal"
                      disabled={!!deleteReason}
                      onConfirm={() => handleDelete(record.id)} // Fungsi delete
                    >
                      <Button
                        disabled={!!deleteReason}
                        type="primary"
                        danger
                        icon={<DeleteOutlined />}
                      >
                        Hapus
                      </Button>
                    </Popconfirm>
                  </span>
                </Tooltip>
              </>
            );
          })()}
        </Space>
      ),
    },
  ];

  return (
    <>
      <TableDragDrop
        scroll={{ x: 'max-content' }} // Hindari overflow
        linkAdd={hasAccessButton(access, '/po-order-pra', 'add') ? '/po-order-pra/add' : ''}
        titleCard="Data Pesanan (PRA)"
        loading={dataTable.loading}
        baseColumns={baseColumns(access)}
        dataSource={dataSource}
        key={access as any}
      />
      <Card
        style={{
          backgroundColor: 'white',
          padding: 0,
          textAlign: 'center',
          marginTop: 10,
          boxShadow: '0px 2px 5px rgba(0, 0, 0, 0.1)',
        }}
      >
        <Pagination
          showLessItems
          key={dataTable.page}
          defaultCurrent={dataTable.page}
          total={dataTable.total}
          defaultPageSize={dataTable.limit}
          showSizeChanger={false}
          showQuickJumper
          onChange={(page) => {
            setTable((prev) => ({ ...prev, page: page }));
          }}
        />
      </Card>
    </>
  );
}
