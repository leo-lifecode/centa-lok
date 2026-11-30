import { useState } from 'react';
import { Button, Card, DatePicker, Form, Input, Select, Space } from 'antd';
import type { Dayjs } from 'dayjs';
import { useLocation, useNavigate } from 'react-router';
import { showNotification } from '@/contexts/services/notificationService';
import { handleMessageError } from '@/utils/func/func';
import type { CreateClosingPeriodePayload } from '@pages/master/closing-periode/interface/ClosingPeriodeInterfaces';
import { posClosingPeriode } from '@pages/master/closing-periode/service/ClosingPeriodeAxios';

const FORMAT_TAMPIL = 'DD-MM-YYYY';
const FORMAT_API = 'YYYY-MM-DD';
interface FormValues { periodName: string; rentang: [Dayjs, Dayjs]; status: 'open' | 'closed'; }

export default function ClosingPeriodeAdd() {
  const navigate = useNavigate();
  const location = useLocation();
  const selectedYear = (location.state as { year?: number } | null)?.year;
  const [form] = Form.useForm<FormValues>();
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (values: FormValues) => {
    const [start, end] = values.rentang;
    const payload: CreateClosingPeriodePayload = {
      periodName: values.periodName, startDate: start.format(FORMAT_API),
      endDate: end.format(FORMAT_API), status: values.status,
    };
    try {
      setSaving(true);
      await posClosingPeriode(payload);
      showNotification('success', 'Berhasil', 'Periode berhasil ditambahkan');
      navigate('/closing-periode', { replace: true, state: { year: start.year() } });
    } catch (error) {
      showNotification('error', 'Gagal', handleMessageError(error, 'Gagal menambahkan periode'));
    } finally { setSaving(false); }
  };

  return (
    <Card title="Tambah Periode Tutup Buku">
      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        <Form.Item label="Nama Periode" name="periodName"
          rules={[{ required: true, message: 'Nama periode wajib diisi' }, { max: 255, message: 'Maksimal 255 karakter' }]}>
          <Input placeholder="Contoh: Periode November 2026" />
        </Form.Item>
        <Form.Item label="Tanggal Mulai - Tanggal Akhir" name="rentang"
          rules={[{ required: true, message: 'Tanggal mulai dan akhir wajib diisi' }]}>
          <DatePicker.RangePicker format={FORMAT_TAMPIL} style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item label="Status Awal" name="status" initialValue="open" rules={[{ required: true }]}>
          <Select options={[{ value: 'open', label: 'Terbuka' }, { value: 'closed', label: 'Ditutup' }]} />
        </Form.Item>
        <Space>
          <Button onClick={() => navigate('/closing-periode', { state: { year: selectedYear } })}>Batal</Button>
          <Button type="primary" htmlType="submit" loading={saving}>Simpan</Button>
        </Space>
      </Form>
    </Card>
  );
}
