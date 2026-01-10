import axios from 'axios';

import { API_ENDPOINTS, AUTH_CONFIG, API_CONFIG } from '../constants/api';

import { apiService } from './api';

// =====================
// 🔹 Types
// =====================
export type PersonalInfo = {
  employeeId: string;
  fullName: string;
  name?: string;
  email?: string;
  gender: string;
  dob: string;
  nationality: string;
  bloodGroup: string;
  maritalStatus: string;
  religion: string;
  mobile: string;
  emergency: string;
  permanentAddress: string;
  currentAddress: string;
  pincode: string;
  bankName: string;
  branchName: string;
  accountNo: string;
  ifsc: string;
  profilePic?: string;
};

export type WorkInfo = {
  department: string;
  designation: string;
  role: string;
  workLocation: string;
  shift: string;
  joiningDate: string;
  workType: string;
};

export type SalaryInfo = {
  paymentCycle: string;
  basicSalary: string;
  probationStart: string;
  probationEnd: string;
  hra: string;
  allowances: { name: string; amount: string; description: string }[];
};

export type DocumentInfo = {
  name: string;
  url: string;
};

export type PasswordInfo = {
  password: string;
  confirmPassword: string;
};

export type EmployeeFormData = {
  personal: PersonalInfo;
  work: WorkInfo;
  salary: SalaryInfo;
  documents: DocumentInfo[];
  password: PasswordInfo;
};

// =====================
// 🔹 Create API Payload (Backend Contract)
// =====================
export type CreateEmployeePayload = {
  personal: {
    name: string;
    email?: string;
    mobileNumber: string;
    address: string;
    dob: string;
    nationality: string;
    bloodGroup: string;
    maritalStatus: string;
    gender: number;
    emergencyNumber: string;
    employeeCode: string;
    profilePic?: string;
    religion: string;
    updatedBy?: string;
  };
  work: {
    departmentId: number | string;
    designationId: number | string;
    shiftId: string;
    joiningDate: string;
    roleId: number | string;
    workType: string;
    workLocation: string;
    updatedBy?: string;
  };
  address: {
    permanentAddress: string;
    currentAddress: string;
    pinCode: number;
    updatedBy?: string;
  };
  salary: {
    paymentCycle: string;
    probationPeriod: string;
    hra: number;
    baseSalary: number;
    bankName: string;
    branchName: string;
    accountNumber: string;
    ifscCode: string;
    updatedBy?: string;
  };
  allowances: {
    allowanceName: string;
    allowanceAmount: number;
    allowanceDescription: string;
    updatedBy?: string;
  }[];
  documents: {
    metaData: any;
    documentUrl: string;
    updatedBy?: string;
  }[];
  password: string;
  workspaceId?: string;
  createdBy?: string;
};

// =====================
// 🔹 Master Data Types
// =====================
export interface Department {
  id: number;
  name: string;
  description?: string;
  is_active?: boolean;
}

export interface Designation {
  id: number;
  name: string;
  description?: string;
  is_active?: boolean;
}

export interface Shift {
  id: string;
  workspace_id: string;
  name: string;
  description?: string;
  start_time: string;
  end_time: string;
  is_active: boolean;
}

// API Response format
export interface ShiftResponse {
  workspaceShifts: Shift[];
}

export interface Gender {
  id: number;
  name: string;
  description?: string;
  is_active?: boolean;
}

interface GenderResponse {
  masterGenders: Gender[];
  meta?: { message: string };
}

export interface UploadResponse {
  fileName: string;
  filePath: string;
  fileURL: string;
  isPublic: boolean;
  uploadType: string;
  meta: { message: string };
}

export interface Role {
  id: number;
  name: string;
  description: string;
  is_active: boolean;
}

export interface RoleResponse {
  masterUserRoles: Role[];
  meta?: {
    message: string;
  };
}
// =====================
// 🔹 Employee API Calls
// =====================
export async function getEmployeeById(id: string): Promise<any> {
  const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
  const workspaceId = localStorage.getItem('workspaceId') ?? '';
  const headers = {
    Authorization: `Bearer ${token}`,
    'x-workspace-id': workspaceId,
  };
  // Try multiple common backend patterns defensively
  const urls = [
    API_ENDPOINTS.EMPLOYEES.VIEW(id),
    `/api/v1/employees/view/${id}`,
    `/api/v1/employees/view?employeeId=${encodeURIComponent(id)}`,
    `/api/v1/employees/get/${id}`,
    `/api/v1/employees/get?employeeId=${encodeURIComponent(id)}`,
  ];
  let lastError: any = null;
  for (const url of urls) {
    try {
      const { data, success, message } = await apiService.get<any>(url, {
        headers,
      });
      if (success && data) return data;
      lastError = new Error(message || 'Failed to fetch employee');
    } catch (err: any) {
      lastError = err;
      continue;
    }
  }
  console.error('❌ Failed to fetch employee with any known URL:', lastError);
  throw lastError || new Error('Failed to fetch employee');
}

// (Mock removed)

// =====================
// 🔹 Master APIs
// =====================
export async function fetchGenders(): Promise<Gender[]> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';

    // const workspaceId = localStorage.getItem('workspaceId');
    const response = await apiService.get<GenderResponse>(
      API_ENDPOINTS.MASTER_DATA.GENDERS,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-workspace-id': workspaceId,
        },
      }
    );

    console.log('✅ Raw Genders API response:', response.data);
    return response?.data?.masterGenders || [];
  } catch (error: any) {
    console.error('❌ Failed to fetch genders:', error?.response || error);
    return [];
  }
}

// ✔ Department API
export async function fetchDepartments(): Promise<Department[]> {
  try {
    const { data } = await apiService.get<{ departments: Department[] }>(
      API_ENDPOINTS.MASTER_DATA.DEPARTMENTS
    );
    return data.departments ?? [];
  } catch (error) {
    console.error('❌ Department error:', error);
    return [];
  }
}

// ✔ Designation API
export async function fetchDesignations(): Promise<Designation[]> {
  try {
    const { data } = await apiService.get<{ designations: Designation[] }>(
      API_ENDPOINTS.MASTER_DATA.DESIGNATIONS
    );
    return data.designations ?? [];
  } catch (error) {
    console.error('❌ Designation error:', error);
    return [];
  }
}

export const fetchShifts = async (): Promise<Shift[]> => {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';

    const response = await apiService.get<ShiftResponse>(
      API_ENDPOINTS.MASTER_DATA.SHIFTS,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-workspace-id': workspaceId,
        },
      }
    );

    console.log('Raw Shift API response:', response.data);

    if (response.success && response.data?.workspaceShifts) {
      return response.data.workspaceShifts;
    }

    return [];
  } catch (error: any) {
    console.error(' Failed to fetch shifts:', error?.response || error);
    return [];
  }
};

export async function uploadFile(
  file: File,
  onProgress?: (progress: number) => void
): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append('file', file);

  const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
  const workspaceId = localStorage.getItem('workspaceId') ?? '';

  if (!token || !workspaceId) {
    throw new Error('Authentication required');
  }

  try {
    // Use axios directly to properly handle FormData with custom headers
    // Don't set Content-Type - browser will set it automatically with boundary for multipart/form-data
    const axiosResponse = await axios.post<
      | { data?: UploadResponse; success?: boolean; message?: string }
      | UploadResponse
    >(`${API_CONFIG.BASE_URL}${API_ENDPOINTS.UPLOAD.FILE_UPLOAD}`, formData, {
      headers: {
        Authorization: `Bearer ${token}`,
        'x-workspace-id': workspaceId,
        // Don't set Content-Type - browser will set it automatically with boundary
      },
      onUploadProgress: progressEvent => {
        if (onProgress && progressEvent.total) {
          const progress = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          onProgress(progress);
        }
      },
    });

    console.log('✅ File upload response:', axiosResponse.data);

    // Handle different response formats
    const responseData = axiosResponse.data;
    if (responseData && typeof responseData === 'object') {
      if ('data' in responseData && responseData.data) {
        return responseData.data as UploadResponse;
      } else if ('fileURL' in responseData || 'filePath' in responseData) {
        return responseData as UploadResponse;
      }
    }

    throw new Error('Unexpected upload response format');
  } catch (error: any) {
    console.error('❌ File upload failed:', error);
    const errorMessage =
      error?.response?.data?.message ||
      error?.response?.data?.error?.message ||
      error?.message ||
      'File upload failed';
    throw new Error(errorMessage);
  }
}

export async function fetchRoles(): Promise<Role[]> {
  try {
    const token = localStorage.getItem('token');
    const workspaceId = localStorage.getItem('workspaceId') ?? '';

    const response = await apiService.get<RoleResponse>(
      API_ENDPOINTS.MASTER_DATA.ROLES,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-workspace-id': workspaceId,
        },
      }
    );

    console.log('ROLE API RESPONSE:', response.data);

    return response.data.masterUserRoles ?? [];
  } catch (error: any) {
    console.error('❌ Failed to fetch roles:', error?.response || error);
    return [];
  }
}

// =====================
// 🔹 CRUD APIs
// =====================
export async function createEmployee(
  data: CreateEmployeePayload
): Promise<{ success: boolean; message?: string; employeeId?: string }> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';

    const {
      success,
      message,
      data: respData,
    } = await apiService.post(API_ENDPOINTS.EMPLOYEES.CREATE, data, {
      headers: {
        Authorization: `Bearer ${token}`,
        'x-workspace-id': workspaceId,
      },
    });

    const serverMessage =
      message || (respData as any)?.message || (respData as any)?.meta?.message;
    const createdId =
      (respData as any)?.employeeId ||
      (respData as any)?.id ||
      (respData as any)?.data?.id;
    return { success, message: serverMessage, employeeId: createdId };
  } catch (error) {
    console.error('Error creating employee:', error);
    return { success: false, message: 'Request failed' };
  }
}

export async function updateEmployee(
  id: string,
  data: EmployeeFormData
): Promise<boolean> {
  try {
    const { success } = await apiService.put(
      API_ENDPOINTS.EMPLOYEES.UPDATE(id),
      data
    );
    return success;
  } catch (error) {
    console.error('Error updating employee:', error);
    return false;
  }
}

// Partial update allowing section-only payloads
export type PartialUpdateEmployeePayload = {
  personal?: {
    employeeCode?: string;
    mobileNumber?: string;
    profilePic?: string;
    emergencyNumber?: string;
    name?: string;
    email?: string;
    nationality?: string;
    bloodGroup?: string;
    maritalStatus?: string;
    gender?: number;
    religion?: string;
    address?: string;
    dob?: string;
  };
  work?: {
    departmentId?: number | string;
    designationId?: number | string;
    shiftId?: string;
    joiningDate?: string;
    workType?: string;
    workLocation?: string;
    roleId?: number | string;
  };
  address?: {
    permanentAddress?: string;
    currentAddress?: string;
    pinCode?: number;
  };
  salary?: {
    baseSalary?: number;
    paymentCycle?: string;
    probationPeriod?: string;
    hra?: number;
    bankName?: string;
    branchName?: string;
    accountNumber?: string;
    ifscCode?: string;
  };
  allowances?: {
    allowanceName: string;
    allowanceAmount: number;
    allowanceDescription?: string;
  }[];
  documents?: {
    metaData: any;
    documentUrl: string;
  }[];
  password?: string;
};

export async function updateEmployeePartial(
  id: string,
  data: PartialUpdateEmployeePayload
): Promise<{ success: boolean; message?: string }> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';
    const {
      success,
      message,
      data: resp,
    } = await apiService.put(API_ENDPOINTS.EMPLOYEES.UPDATE(id), data, {
      headers: {
        Authorization: `Bearer ${token}`,
        'x-workspace-id': workspaceId,
      },
    });
    return { success, message: message || (resp as any)?.message };
  } catch (error) {
    console.error('Error updating employee (partial):', error);
    return { success: false, message: 'Request failed' };
  }
}
export async function deleteEmployee(id: string): Promise<boolean> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';
    const userId = localStorage.getItem('userId') ?? '';
    const { success } = await apiService.deleteWithBody(
      API_ENDPOINTS.EMPLOYEES.DELETE(id),
      { workspaceId, deleted_by: userId },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-workspace-id': workspaceId,
        },
      }
    );
    return success || false;
  } catch (error) {
    console.error('Error deleting employee:', error);
    return false;
  }
}

export async function fetchEmployees(
  page = 1,
  limit = 10,
  filters?: {
    departments?: number[];
    designations?: number[];
    roles?: number[];
    search?: string;
    sort?: string;
  }
): Promise<any> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';
    const offset = Math.max(0, (Number(page) - 1) * Number(limit));
    // Coerce to numbers to satisfy backend schema
    const depIds = (filters?.departments || [])
      .map(Number)
      .filter(Number.isFinite);
    const desigIds = (filters?.designations || [])
      .map(Number)
      .filter(Number.isFinite);
    const roleIds = (filters?.roles || []).map(Number).filter(Number.isFinite);

    // Build query using bracket notation so fastify parses 'filter' as object
    const params = new URLSearchParams();
    params.set('offset', String(offset));
    params.set('limit', String(limit));
    if (filters?.search) params.set('search', String(filters.search));
    if (filters?.sort) params.set('sort', String(filters.sort));
    depIds.forEach(id => params.append('filter[departments]', String(id)));
    desigIds.forEach(id => params.append('filter[designations]', String(id)));
    roleIds.forEach(id => params.append('filter[roles]', String(id)));

    const { data } = await apiService.get(
      `${API_ENDPOINTS.EMPLOYEES.LIST}?${params.toString()}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-workspace-id': workspaceId,
        },
      }
    );
    return data ?? [];
  } catch (error) {
    console.error('Error fetching employees:', error);
    return [];
  }
}

/**
 * Assign an employee to a manager (for org structure)
 * This updates the employee's managerId to create the hierarchy
 */
export async function assignEmployeeToManager(
  employeeId: string,
  managerId: string,
  departmentId?: string
): Promise<{ success: boolean; message?: string }> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';

    const payload: any = {
      work: {
        managerId: managerId, // This creates the org hierarchy
      },
    };

    if (departmentId) {
      payload.work.departmentId = Number(departmentId);
    }

    const { success, message } = await apiService.put(
      API_ENDPOINTS.EMPLOYEES.UPDATE(employeeId),
      payload,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-workspace-id': workspaceId,
        },
      }
    );

    return { success, message: message || 'Employee assigned successfully' };
  } catch (error: any) {
    console.error('Error assigning employee to manager:', error);
    return {
      success: false,
      message: error?.response?.data?.message || 'Failed to assign employee',
    };
  }
}

/**
 * Fetch all users from auth.users for "Assigned By" dropdown
 * This is separate from employees because "Assigned By" uses user IDs from auth.users
 *
 * The backend endpoint /api/v1/users/list returns users from auth.users table.
 */
export async function fetchUsers(page = 1, limit = 1000): Promise<any> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';
    const offset = Math.max(0, (Number(page) - 1) * Number(limit));

    const params = new URLSearchParams();
    params.set('offset', String(offset));
    params.set('limit', String(limit));

    // Use apiService for consistency with other API calls
    const { data } = await apiService.get(
      `${API_ENDPOINTS.USER.LIST}?${params.toString()}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-workspace-id': workspaceId,
        },
      }
    );

    // Backend response structure: { data: { page: [...], totalCount: ..., ... } }
    // Return the data object which contains page, totalCount, etc.
    return data ?? {};
  } catch (error: any) {
    console.error('Error fetching users:', error);
    // Return empty object on error - the form will handle this gracefully
    // The "Assigned By" dropdown will fall back to using employees if users API fails
    return {};
  }
}
