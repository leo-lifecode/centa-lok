export type StatusPeriode = 'open' | 'closed';

interface UserRef {
  id: string;
  name: string;
}

export interface ClosingPeriodeType {
  id: string;
  periodName: string;
  startDate: string; // ISO date
  endDate: string; // ISO date
  status: StatusPeriode;
  createdBy: string;
  updatedBy: string | null;
  createdAt: string;
  updatedAt: string;
  User_ClosingPeriods_createdByToUser?: UserRef | null;
  User_ClosingPeriods_updatedByToUser?: UserRef | null;
}

export interface CreateClosingPeriodePayload {
  periodName: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  status?: StatusPeriode;
}

export type UpdateClosingPeriodePayload = Partial<CreateClosingPeriodePayload>;
