import { useEffect } from 'react';
import { Form, Input, Modal, DatePicker } from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import type { ClosingPeriodeType, UpdateClosingPeriodePayload } from '@pages/master/closing-periode/interface/ClosingPeriodeInterfaces';

const FORMAT_TAMPIL = 'DD-MM-YYYY';
const FORMAT_API = 'YYYY-MM-DD';

interface FormValues { periodName: string; rentang: [Dayjs, Dayjs]; }
interface Props {
  open: boolean;
  saving: boolean;
  record: ClosingPeriodeType | null;
  onCancel: () => void;
  onSubmit: (id: string, payload: UpdateClosingPeriodePayload) => Promise<void>;
}

export default function ClosingPeriodeUpdate({ open, saving, record, onCancel, onSubmit }: Props) {
  const [form] = Form.useForm<FormValues>();

  useEffect(() => {
    if (open && record) {
      form.setFieldsValue({
        periodName: record.periodName,
        rentang: [dayjs(record.startDate.slice(0, 10)), dayjs(record.endDate.slice(0, 10))],
      });
    } else if (!open) form.resetFields();
  }, [form, open, record]);

  const handleSubmit = async (values: FormValues) => {
    if (!record) return;
    const [start, end] = values.rentang;
    await onSubmit(record.id, {
      periodName: values.periodName,
      startDate: start.format(FORMAT_API),
      endDate: end.format(FORMAT_API),
    });
  };

  return (
    <Modal open={open} title="Ubah Periode Tutup Buku" okText="Simpan" cancelText="Batal"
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
      </Form>
    </Modal>
  );
}
