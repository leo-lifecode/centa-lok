import { DatePicker as AntDatePicker, DatePickerProps } from 'antd';
import { useClosingPeriode } from '@/hooks/useClosingPeriode';

interface Props extends DatePickerProps {
  /**
   * Aktifkan aturan Closing Periode: tanggal di periode yang sudah ditutup / belum dibuat
   * dan tanggal setelah hari ini tidak bisa dipilih. Pakai hanya untuk form input (Tambah/Edit),
   * jangan untuk filter pencarian.
   */
  respectClosing?: boolean;
}

/**
 * Custom DatePicker wrapper untuk Ant Design
 */
const DatePicker = ({
  respectClosing = false,
  disabledDate,
  renderExtraFooter,
  ...rest
}: Props) => {
  const { getInputReason } = useClosingPeriode(respectClosing);

  return (
    <AntDatePicker
      format="DD/MM/YYYY"
      size="middle"
      style={{
        width: '100%',
        borderRadius: 8,
        ...rest.style,
      }}
      disabledDate={(current, info) =>
        (respectClosing && !!getInputReason(current)) ||
        (disabledDate ? disabledDate(current, info) : false)
      }
      renderExtraFooter={
        respectClosing
          ? (mode) => (
              <div style={{ fontSize: 12, color: '#8c8c8c' }}>
                Tanggal pada periode yang sudah ditutup, belum dibuat, atau setelah hari ini tidak
                dapat dipilih.
                {renderExtraFooter ? renderExtraFooter(mode) : null}
              </div>
            )
          : renderExtraFooter
      }
      {...rest}
    />
  );
};

export default DatePicker;
