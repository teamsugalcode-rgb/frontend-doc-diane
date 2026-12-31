export interface Paginated<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface PageParams {
  page: number;
  pageSize: number;
}

// ---------- Security ----------
export interface Permission {
  id: string;
  code: string;
  description?: string | null;
}

export interface RolePermission {
  id: string;
  roleId: string;
  permissionId: string;
  permission?: Permission;
}

export interface Role {
  id: string;
  name: string;
  description?: string | null;
  rolePermissions?: RolePermission[];
}

export interface User {
  id: string;
  username: string;
  email: string;
  fullName: string;
  isActive: boolean;
  userRoles?: Array<{ role: Role }>;
}

// ---------- Clinic ----------
export type Gender = 'MALE' | 'FEMALE';

export interface PatientInput {
  lastName: string;
  firstName: string;
  middleName: string | null;
  birthdate: string | null;
  gender: Gender | null;
  address: string | null;
  contactNumber: string | null;
}

export interface Patient extends PatientInput {
  id: string;
}

export interface MedicineInput {
  itemCode: string;
  itemDesc: string;
  itemAbbrev: string | null;
  brand: string | null;
  generic: string | null;
  unit: string | null;
  bigUnit: string | null;
}

export interface Medicine extends MedicineInput {
  id: string;
}

export interface PrescriptionItem {
  itemCode: string | null;
  description: string;
  brand: string | null;
  generic: string | null;
  unit: string | null;
  bigUnit: string | null;
  quantity: number;
  sigQty: number;
  sigUnit: string | null;
  sigTimes: number;
  sigFrequency: string | null;
  sigDuration: number;
  sigDurationUnit: string | null;
  sigIndication: string | null;
  sigTimeOfDay: string | null;
}

export interface PrescriptionInput {
  patientId: string | null;
  patientName: string;
  address: string | null;
  gender: Gender | null;
  age: number | null;
  date: string;
  nextCheckup: string | null;
  items: PrescriptionItem[];
}

export interface Prescription extends PrescriptionInput {
  id: string;
  createdAt: string;
  updatedAt: string;
  createdBy: { id: string; fullName: string } | null;
}

export interface PrescriptionRow {
  id: string;
  patientId: string | null;
  patientName: string;
  date: string;
  nextCheckup: string | null;
  items: Array<{ id: string; description: string }>;
}

export interface DashboardSummary {
  patients: number;
  medicines: number;
  prescriptionsToday: number;
  prescriptionsThisMonth: number;
  recent: Array<{ id: string; patientName: string; date: string; nextCheckup: string | null; itemCount: number }>;
}

export type ClinicSettings = Record<
  | 'print_title'
  | 'doctor_name'
  | 'doctor_specialty'
  | 'license_no'
  | 'ptr_no'
  | 'facebook_page'
  | 'clinic_name'
  | 'clinic_details'
  | 'affiliation',
  string
> & {
  /** Uploaded images; missing until one is uploaded. */
  qr_url?: string;
  /** Clinic logo, printed as the watermark. */
  logo_url?: string;
  /** Logo at the top, beside the title. */
  logo2_url?: string;
};
