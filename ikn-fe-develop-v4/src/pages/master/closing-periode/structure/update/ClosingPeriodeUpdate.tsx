
import { useEffect, useState } from 'react';
import {
  Button,
  Card,
  Col,
  DatePicker,
  Form,
  Input,
  Row,
  Select,
  Space,
} from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import { useLocation, useNavigate, useParams } from 'react-router';

import { showNotification } from '@/contexts/services/notificationService';
import { handleMessageError } from '@/utils/func/func';

import type {
  ClosingPeriodeType,
  UpdateClosingPeriodePayload,
  StatusPeriode,
} from '@pages/master/closing-periode/interface/ClosingPeriodeInterfaces';

import {
  fetchDataClosingPeriode,
  updateClosingPeriode,
} from '@pages/master/closing-periode/service/ClosingPeriodeAxios';

const FORMAT_TAMPIL = 'DD-MM-YYYY';
const FORMAT_API = 'YYYY-MM-DD';

interface FormValues {
  periodName: string;
  rentang: [Dayjs, Dayjs];
  status: StatusPeriode;
}

interface LocationState {
  record?: ClosingPeriodeType;
}

export default function ClosingPeriodeUpdate() {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams<{ id: string }>();

  const recordFromState = (location.state as LocationState | null)?.record;

  const [form] = Form.useForm<FormValues>();

  const [record, setRecord] = useState<ClosingPeriodeType | null>(
    recordFromState ?? null
  );

  const [loadingRecord, setLoadingRecord] = useState(!recordFromState);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (recordFromState) {
      setRecord(recordFromState);
      setLoadingRecord(false);
      return;
    }

    let active = true;

    fetchDataClosingPeriode()
      .then((allData) => {
        if (!active) return;

        const found = allData.find((item) => item.id === id) ?? null;

        setRecord(found);

        if (!found) {
          showNotification(
            'error',
            'Gagal',
            'Data periode tidak ditemukan'
          );
        }
      })
      .catch((error) => {
        if (active) {
          showNotification(
            'error',
            'Gagal',
            handleMessageError(error, 'Gagal memuat data periode')
          );
        }
      })
      .finally(() => {
        if (active) setLoadingRecord(false);
      });

    return () => {
      active = false;
    };
  }, [id, recordFromState]);

  useEffect(() => {
    if (record) {
      form.setFieldsValue({
        periodName: record.periodName,
        status: record.status,
        rentang: [
          dayjs(record.startDate.slice(0, 10)),
          dayjs(record.endDate.slice(0, 10)),
        ],
      });
    }
  }, [form, record]);

  const handleSubmit = async (values: FormValues) => {
    if (!record || !id) return;

    const [start, end] = values.rentang;

    const payload: UpdateClosingPeriodePayload = {
      periodName: values.periodName,
      status: values.status,
      startDate: start.format(FORMAT_API),
      endDate: end.format(FORMAT_API),
    };

    try {
      setSaving(true);

      await updateClosingPeriode(id, payload);

      showNotification(
        'success',
        'Berhasil',
        'Periode berhasil diubah'
      );

      navigate('/closing-periode', { replace: true });
    } catch (error) {
      showNotification(
        'error',
        'Gagal',
        handleMessageError(error, 'Gagal mengubah periode')
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card
      title="Ubah Periode Tutup Buku"
      loading={loadingRecord}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
      >
        <Row gutter={16}>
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
              <Input placeholder="Contoh: Periode November 2026" />
            </Form.Item>
          </Col>

          <Col xs={24} md={8}>
            <Form.Item
              label="Status"
              name="status"
              rules={[
                {
                  required: true,
                  message: 'Status wajib dipilih',
                },
              ]}
            >
              <Select
                placeholder="Pilih Status"
                options={[
                  { label: 'Open', value: 'open' },
                  { label: 'Closed', value: 'closed' },
                ]}
              />
            </Form.Item>
          </Col>
        </Row>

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
            format={FORMAT_TAMPIL}
            style={{ width: '100%' }}
          />
        </Form.Item>

        <Row justify="start">
          <Space>
            <Button onClick={() => navigate('/closing-periode')}>
              Batal
            </Button>

            <Button
              type="primary"
              htmlType="submit"
              loading={saving}
              disabled={!record}
            >
              Simpan
            </Button>
          </Space>
        </Row>
      </Form>
    </Card>
  );
}
