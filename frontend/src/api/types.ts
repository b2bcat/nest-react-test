/** Generated from specs/001-work-journal/contracts/openapi.yaml — run `npm run generate:api-types` to refresh */

export type UserRole = 'foreman' | 'admin';

export interface WorkType {
  id: string;
  name: string;
}

export interface MeasurementUnit {
  id: string;
  name: string;
}

export interface Executor {
  id: string;
  fullName: string;
}

export interface WorkLogEntry {
  id: string;
  performedOn: string;
  workType: WorkType;
  volume: number;
  unit: string;
  executorName: string;
  createdById?: string;
  canMutate: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateWorkLogEntryRequest {
  performedOn: string;
  workTypeId: string;
  volume: number;
  unit: string;
  executorName: string;
}

export interface LoginResponse {
  accessToken: string;
  role: UserRole;
}
