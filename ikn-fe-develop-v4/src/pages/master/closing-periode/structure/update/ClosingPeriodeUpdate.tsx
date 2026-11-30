import { useEffect, useState } from 'react';
import { Button, Card, DatePicker, Form, Input, Space } from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import { useLocation, useNavigate, useParams } from 'react-router';
import { showNotification } from '@/contexts/services/notificationService';
import { handleMessageError } from '@/utils/func/func';
import type { ClosingPeriodeType, UpdateClosingPeriodePayload } from '@pages/master/closing-periode/interface/ClosingPeriodeInterfaces';
import { fetchDataClosingPeriode, updateClosingPeriode } from '@pages/master/closing-periode/service/ClosingPeriodeAxios';

const FORMAT_TAMPIL = 'DD-MM-YYYY';
const FORMAT_API = 'YYYY-MM-DD';
interface FormValues { periodName: string; rentang: [Dayjs, Dayjs]; }
interface LocationState { record?: ClosingPeriodeType; year?: number; }

export default function ClosingPeriodeUpdate() {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams<{ id: string }>();
  const recordFromState = (location.state as LocationState | null)?.record;
  const [form] = Form.useForm<FormValues>();
  const [record, setRecord] = useState<ClosingPeriodeType | null>(recordFromState ?? null);
  const [loadingRecord, setLoadingRecord] = useState(!recordFromState);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (recordFromState) {
      setRecord(recordFromState);
      setLoadingRecord(false);
      return;
    }
    let active = true;
    const currentYear = dayjs().year();
    const years = Array.from({ length: 7 }, (_, index) => currentYear - 3 + index);
    Promise.all(years.map((year) => fetchDataClosingPeriode(year)))
      .then((yearlyData) => {
        if (!active) return;
        const found = yearlyData.flat().find((item) => item.id === id) ?? null;
        setRecord(found);
        if (!found) showNotification('error', 'Gagal', 'Data periode tidak ditemukan');
      })
      .catch((error) => {
        if (active) showNotification('error', 'Gagal', handleMessageError(error, 'Gagal memuat data periode'));
      })
      .finally(() => { if (active) setLoadingRecord(false); });
    return () => { active = false; };
  }, [id, recordFromState]);

  useEffect(() => {
    if (record) form.setFieldsValue({
      periodName: record.periodName,
      rentang: [dayjs(record.startDate.slice(0, 10)), dayjs(record.endDate.slice(0, 10))],
    });
  }, [form, record]);

  const handleSubmit = async (values: FormValues) => {
    if (!record || !id) return;
    const [start, end] = values.rentang;
    const payload: UpdateClosingPeriodePayload = {
      periodName: values.periodName, startDate: start.format(FORMAT_API), endDate: end.format(FORMAT_API),
    };
    try {
      setSaving(true);
      await updateClosingPeriode(id, payload);
      showNotification('success', 'Berhasil', 'Periode berhasil diubah');
      navigate('/closing-periode', { replace: true, state: { year: start.year() } });
    } catch (error) {
      showNotification('error', 'Gagal', handleMessageError(error, 'Gagal mengubah periode'));
    } finally { setSaving(false); }
  };

  return (
    <Card title="Ubah Periode Tutup Buku" loading={loadingRecord}>
      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        <Form.Item label="Nama Periode" name="periodName"
          rules={[{ required: true, message: 'Nama periode wajib diisi' }, { max: 255, message: 'Maksimal 255 karakter' }]}>
          <Input placeholder="Contoh: Periode November 2026" />
        </Form.Item>
        <Form.Item label="Tanggal Mulai - Tanggal Akhir" name="rentang"
          rules={[{ required: true, message: 'Tanggal mulai dan akhir wajib diisi' }]}>
          <DatePicker.RangePicker format={FORMAT_TAMPIL} style={{ width: '100%' }} />
        </Form.Item>
        <Space>
          <Button onClick={() => navigate('/closing-periode', { state: { year: record?.startDate ? dayjs(record.startDate.slice(0, 10)).year() : (location.state as LocationState | null)?.year } })}>Batal</Button>
          <Button type="primary" htmlType="submit" loading={saving} disabled={!record}>Simpan</Button>
        </Space>
      </Form>
    </Card>
  );
}
