import { useEffect } from 'react';
import { Form, Input, Modal, Select, DatePicker } from 'antd';
import type { Dayjs } from 'dayjs';
import type { CreateClosingPeriodePayload } from '@pages/master/closing-periode/interface/ClosingPeriodeInterfaces';

const FORMAT_TAMPIL = 'DD-MM-YYYY';
const FORMAT_API = 'YYYY-MM-DD';
interface FormValues { periodName: string; rentang: [Dayjs, Dayjs]; status: 'open' | 'closed'; }
interface Props {
  open: boolean;
  saving: boolean;
  onCancel: () => void;
  onSubmit: (payload: CreateClosingPeriodePayload) => Promise<void>;
}

export default function ClosingPeriodeAdd({ open, saving, onCancel, onSubmit }: Props) {
  const [form] = Form.useForm<FormValues>();

  useEffect(() => {
    if (open) {
      form.resetFields();
      form.setFieldsValue({ status: 'open' });
    }
  }, [form, open]);

  const handleSubmit = async (values: FormValues) => {
    const [start, end] = values.rentang;
    await onSubmit({
      periodName: values.periodName,
      startDate: start.format(FORMAT_API),
      endDate: end.format(FORMAT_API),
      status: values.status,
    });
  };

  return (
    <Modal open={open} title="Tambah Periode Tutup Buku" okText="Simpan" cancelText="Batal"
      confirmLoading={saving} onOk={() => form.submit()} onCancel={onCancel} destroyOnClose forceRender>
      <Form form={form} layout="vertical" onFinish={handleSubmit} style={{ marginTop: 16 }}>
        <Form.Item label="Nama Periode" name="periodName"
          rules={[{ required: true, message: 'Nama periode wajib diisi' }, { max: 255, message: 'Maksimal 255 karakter' }]}>
          <Input placeholder="Contoh: Periode November 2026" />
        </Form.Item>
        <Form.Item label="Tanggal Mulai - Tanggal Akhir" name="rentang"
          rules={[{ required: true, message: 'Tanggal mulai dan akhir wajib diisi' }]}>
          <DatePicker.RangePicker format={FORMAT_TAMPIL} style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item label="Status Awal" name="status" rules={[{ required: true }]}>
          <Select options={[{ value: 'open', label: 'Terbuka' }, { value: 'closed', label: 'Ditutup' }]} />
        </Form.Item>
      </Form>
    </Modal>
  );
}
