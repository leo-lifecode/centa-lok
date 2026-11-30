import api from '@/api/axiosInstance';
import { ThrowError } from '@/utils/helper';
import type {
  ClosingPeriodeType,
  CreateClosingPeriodePayload,
  UpdateClosingPeriodePayload,
} from '@pages/master/closing-periode/interface/ClosingPeriodeInterfaces';

const BASE = '/api/v1/master/closing-periods';

export const fetchDataClosingPeriode = async (): Promise<ClosingPeriodeType[]> => {
  try {
    const result = await api.get(`${BASE}?page=1&limit=100`);
    return result.data?.data?.data ?? [];
  } catch (e: any) {
    ThrowError(e);
    return [];
  }
};

export const posClosingPeriode = async (
  payload: CreateClosingPeriodePayload
): Promise<ClosingPeriodeType> => {
  try {
    const result = await api.post(BASE, payload);
    if (![200, 201].includes(result.status)) throw new Error('Terjadi kesalahan');
    return result.data.data;
  } catch (e: any) {
    ThrowError(e);
    throw e;
  }
};

export const updateClosingPeriode = async (
  id: string,
  payload: UpdateClosingPeriodePayload
): Promise<ClosingPeriodeType> => {
  try {
    const result = await api.patch(`${BASE}/${id}`, payload);
    if (![200, 201].includes(result.status)) throw new Error('Terjadi kesalahan');
    return result.data.data;
  } catch (e: any) {
    ThrowError(e);
    throw e;
  }
};


export const deleteClosingPeriode = async (id: string): Promise<void> => {
  try {
    await api.delete(`${BASE}/${id}`);
  } catch (e: any) {
    ThrowError(e);
    throw e;
  }
};