import { api } from './api-client';
import type {
  ClinicSettings,
  DashboardSummary,
  Medicine,
  MedicineInput,
  PageParams,
  Paginated,
  Patient,
  PatientInput,
  Permission,
  Prescription,
  PrescriptionInput,
  PrescriptionItem,
  PrescriptionRow,
  Role,
  User,
} from '@/types';

/** Pulls a readable message out of an API error. */
export function apiError(e: any, fallback = 'Something went wrong'): string {
  const m = e?.response?.data?.message;
  if (Array.isArray(m)) return m[0];
  if (!e?.response && e?.isAxiosError) return 'Cannot reach the server. Check your connection and try again.';
  return m || fallback;
}

// ---------- Auth ----------
export const authApi = {
  login: (emailOrUsername: string, password: string) =>
    api.post('/auth/login', { emailOrUsername, password }).then((r) => r.data),
  me: () => api.post('/auth/me').then((r) => r.data),
  logout: () => api.post('/auth/logout').then((r) => r.data),
  changePassword: (currentPassword: string, newPassword: string) =>
    api.post('/auth/change-password', { currentPassword, newPassword }).then((r) => r.data),
};

// ---------- Clinic ----------
export const dashboardApi = {
  summary: (): Promise<DashboardSummary> => api.get('/dashboard/summary').then((r) => r.data),
};

export const patientsApi = {
  page: (params: PageParams & { search?: string }): Promise<Paginated<Patient>> =>
    api.get('/patients', { params }).then((r) => r.data),
  get: (id: string): Promise<Patient> => api.get(`/patients/${id}`).then((r) => r.data),
  create: (data: PatientInput): Promise<Patient> => api.post('/patients', data).then((r) => r.data),
  update: (id: string, data: PatientInput): Promise<Patient> => api.patch(`/patients/${id}`, data).then((r) => r.data),
  remove: (id: string) => api.delete(`/patients/${id}`).then((r) => r.data),
};

export const medicinesApi = {
  page: (params: PageParams & { search?: string }): Promise<Paginated<Medicine>> =>
    api.get('/medicines', { params }).then((r) => r.data),
  units: (): Promise<string[]> => api.get('/medicines/units').then((r) => r.data),
  create: (data: MedicineInput): Promise<Medicine> => api.post('/medicines', data).then((r) => r.data),
  update: (id: string, data: MedicineInput): Promise<Medicine> => api.patch(`/medicines/${id}`, data).then((r) => r.data),
  remove: (id: string) => api.delete(`/medicines/${id}`).then((r) => r.data),
};

/** Saved items come back with database ids; the API accepts only the fields below. */
export function cleanItem(i: PrescriptionItem): PrescriptionItem {
  return {
    itemCode: i.itemCode,
    description: i.description,
    brand: i.brand,
    generic: i.generic,
    unit: i.unit,
    bigUnit: i.bigUnit,
    quantity: i.quantity,
    sigQty: i.sigQty,
    sigUnit: i.sigUnit,
    sigTimes: i.sigTimes,
    sigFrequency: i.sigFrequency,
    sigDuration: i.sigDuration,
    sigDurationUnit: i.sigDurationUnit,
    sigIndication: i.sigIndication,
    sigTimeOfDay: i.sigTimeOfDay,
  };
}

export const prescriptionsApi = {
  page: (
    params: PageParams & { search?: string; patientId?: string; from?: string; to?: string },
  ): Promise<Paginated<PrescriptionRow>> => api.get('/prescriptions', { params }).then((r) => r.data),
  get: (id: string): Promise<Prescription> => api.get(`/prescriptions/${id}`).then((r) => r.data),
  create: (data: PrescriptionInput): Promise<Prescription> => api.post('/prescriptions', data).then((r) => r.data),
  update: (id: string, data: PrescriptionInput): Promise<Prescription> =>
    api.put(`/prescriptions/${id}`, data).then((r) => r.data),
};

// ---------- Users & Roles ----------
export const usersApi = {
  page: (params: PageParams): Promise<Paginated<User>> => api.get('/users', { params }).then((r) => r.data),
  create: (data: { username: string; email: string; password: string; fullName: string; roleIds?: string[] }) =>
    api.post('/users', data).then((r) => r.data),
  update: (id: string, data: Partial<User> & { roleIds?: string[]; password?: string }) =>
    api.patch(`/users/${id}`, data).then((r) => r.data),
  remove: (id: string) => api.delete(`/users/${id}`).then((r) => r.data),
};

export const rolesApi = {
  list: (): Promise<Role[]> => api.get('/roles').then((r) => r.data),
  permissions: (): Promise<Permission[]> => api.get('/roles/permissions').then((r) => r.data),
  create: (data: { name: string; description?: string; permissionIds?: string[] }) =>
    api.post('/roles', data).then((r) => r.data),
  update: (id: string, data: { name: string; description?: string | null; permissionIds?: string[] }) =>
    api.patch(`/roles/${id}`, data).then((r) => r.data),
};

// ---------- Settings & audit ----------
export const settingsApi = {
  get: (): Promise<ClinicSettings> => api.get('/settings').then((r) => r.data),
  save: (key: string, value: string) => api.put('/settings', { key, value }).then((r) => r.data),
  uploadImage: (name: 'qr' | 'logo' | 'logo2', image: Blob): Promise<{ url: string }> => {
    const body = new FormData();
    body.append('file', image);
    // Up to 50 MB: allow for a slow connection
    return api.post(`/settings/images/${name}`, body, { timeout: 600_000 }).then((r) => r.data);
  },
};

export const auditLogApi = {
  page: <T = unknown>(params: PageParams & { entityType?: string }): Promise<Paginated<T>> =>
    api.get('/audit-log', { params }).then((r) => r.data),
};
