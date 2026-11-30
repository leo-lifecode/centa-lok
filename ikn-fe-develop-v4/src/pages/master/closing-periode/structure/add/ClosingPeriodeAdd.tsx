import { useState } from 'react';
import { Button, Card, Col, DatePicker, Form, Input, Row, Select, Space, Typography } from 'antd';
import type { Dayjs } from 'dayjs';
import { useNavigate } from 'react-router';
import { ArrowLeftOutlined, SaveOutlined } from '@ant-design/icons';

import { showNotification } from '@/contexts/services/notificationService';
import { handleMessageError } from '@/utils/func/func';

import type { CreateClosingPeriodePayload } from '@pages/master/closing-periode/interface/ClosingPeriodeInterfaces';
import { posClosingPeriode } from '@pages/master/closing-periode/service/ClosingPeriodeAxios';

const { Text } = Typography;

const FORMAT_TAMPIL = 'DD-MM-YYYY';
const FORMAT_API = 'YYYY-MM-DD';

interface FormValues {
  periodName: string;
  rentang: [Dayjs, Dayjs];
  status: 'open' | 'closed';
}

export default function ClosingPeriodeAdd() {
  const navigate = useNavigate();
  const [form] = Form.useForm<FormValues>();
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (values: FormValues) => {
    const [start, end] = values.rentang;

    const payload: CreateClosingPeriodePayload = {
      periodName: values.periodName,
      startDate: start.format(FORMAT_API),
      endDate: end.format(FORMAT_API),
      status: values.status,
    };

    try {
      setSaving(true);

      await posClosingPeriode(payload);

      showNotification('success', 'Berhasil', 'Periode berhasil ditambahkan');

      navigate('/closing-periode', { replace: true });
    } catch (error) {
      showNotification('error', 'Gagal', handleMessageError(error, 'Gagal menambahkan periode'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ paddingBottom: 24 }}>
      <Card
        title={
          <Space direction="vertical" size={2}>
            <Text strong style={{ fontSize: 16 }}>
              Tambah Periode Tutup Buku
            </Text>
          </Space>
        }
        style={{
          boxShadow: '0px 2px 6px rgba(0, 0, 0, 0.08)',
          borderRadius: 8,
        }}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            status: 'open',
          }}
          requiredMark="optional"
        >
          {/* BARIS PERTAMA: NAMA PERIODE DAN STATUS */}
          <Row gutter={[20, 0]}>
            <Col xs={24} md={16}>
              <Form.Item
                label="Nama Periode"
                name="periodName"
                rules={[
                  {
                    required: true,
                    message: 'Nama periode wajib diisi',
                  },
                  {
                    max: 255,
                    message: 'Maksimal 255 karakter',
                  },
                ]}
              >
                <Input size="large" placeholder="Contoh: Periode November 2026" maxLength={255} />
              </Form.Item>
            </Col>

            <Col xs={24} md={8}>
              <Form.Item
                label="Status Awal"
                name="status"
                rules={[
                  {
                    required: true,
                    message: 'Status wajib dipilih',
                  },
                ]}
              >
                <Select
                  size="large"
                  placeholder="Pilih status"
                  options={[
                    { value: 'open', label: 'Terbuka' },
                    { value: 'closed', label: 'Ditutup' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>

          {/* BARIS KEDUA: RENTANG TANGGAL */}
          <Row gutter={[20, 0]}>
            <Col xs={24}>
              <Form.Item
                label="Tanggal Mulai - Tanggal Akhir"
                name="rentang"
                rules={[
                  {
                    required: true,
                    message: 'Tanggal mulai dan akhir wajib diisi',
                  },
                ]}
              >
                <DatePicker.RangePicker
                  size="large"
                  format={FORMAT_TAMPIL}
                  style={{ width: '100%' }}
                  placeholder={['Tanggal Mulai', 'Tanggal Akhir']}
                />
              </Form.Item>
            </Col>
          </Row>

          {/* TOMBOL AKSI */}
          <Row justify="start">
            <Col>
              <Space>
                <Button
                  size="large"
                  icon={<ArrowLeftOutlined />}
                  onClick={() => navigate('/closing-periode')}
                  disabled={saving}
                >
                  Kembali
                </Button>

                <Button
                  type="primary"
                  size="large"
                  icon={<SaveOutlined />}
                  htmlType="submit"
                  loading={saving}
                >
                  Simpan
                </Button>
              </Space>
            </Col>
          </Row>
        </Form>
      </Card>
    </div>
  );
}
