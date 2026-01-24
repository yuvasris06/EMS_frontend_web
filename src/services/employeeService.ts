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
    metaData: Record<string, unknown>;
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

// Backend employee response type
export interface BackendEmployeeResponse {
  id: string;
  employeeCode?: string;
  name?: string;
  email?: string;
  workEmail?: string;
  mobile?: string;
  mobileNumber?: string;
  gender?: number | { id: number; name: string } | string;
  dateOfBirth?: string;
  dob?: string;
  nationality?: string;
  bloodGroup?: string;
  maritalStatus?: string;
  religion?: string;
  emergency?: string;
  emergencyNumber?: string;
  profilePic?: string;
  profile_pic?: string;
  workInfo?: {
    department?: number | { id: number; name: string } | string;
    designation?: number | { id: number; name: string } | string;
    role?: number | { id: number; name: string } | string;
    work_location?: string;
    workLocation?: string;
    work_type?: string;
    shift?: string | { id: string; name: string };
    joining_date?: string;
    joiningDate?: string;
    workEmail?: string;
    workMail?: string;
  };
  addressInfo?: {
    permanent_address?: string;
    current_address?: string;
    pincode?: number | string;
  };
  bankDetails?: {
    bank_name?: string;
    branch_name?: string;
    account_no?: string;
    ifsc_code?: string;
  };
  salaryInfo?: {
    payment_cycle?: string;
    basic_salary?: number | string;
    probation_period?: string;
    hra?: number | string;
  };
  documents?: Array<{
    name?: string;
    url?: string;
    documentUrl?: string;
    document_url?: string;
    meta_data?: { type?: string };
  }>;
  allowances?: Array<{
    allowance_name?: string;
    allowance_amount?: number | string;
    allowance_description?: string;
  }>;
  personal?: PersonalInfo;
  work?: WorkInfo;
  salary?: SalaryInfo;
}

export async function getEmployeeById(
  id: string,
  signal?: AbortSignal
): Promise<BackendEmployeeResponse> {
  const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
  const workspaceId = localStorage.getItem('workspaceId') ?? '';
  const headers = {
    Authorization: `Bearer ${token}`,
    'x-workspace-id': workspaceId,
  };

  try {
    const url = API_ENDPOINTS.EMPLOYEES.VIEW(id);

    const { data, success, message } =
      await apiService.get<BackendEmployeeResponse>(url, { headers, signal });

    if (!success || !data) {
      const errorMsg = message || 'Failed to fetch employee';
      throw new Error(errorMsg);
    }

    return data;
  } catch (err) {
    // Don't log or throw error if request was aborted (intentional cancellation)
    if (err instanceof Error && err.name === 'AbortError') {
      throw err; // Re-throw so caller can handle it
    }
    if (err instanceof Error) {
      throw err;
    }
    throw new Error('Failed to fetch employee');
  }
}

// (Mock removed)

// =====================
// 🔹 Master APIs
// =====================
export async function fetchGenders(): Promise<Gender[]> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';

    const response = await apiService.get<GenderResponse>(
      API_ENDPOINTS.MASTER_DATA.GENDERS,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-workspace-id': workspaceId,
        },
      }
    );

    return response?.data?.masterGenders || [];
  } catch (error) {
    // Silently return empty array on error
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
    console.error('Failed to fetch shifts:', error?.response || error);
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
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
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
interface CreateEmployeeResponse {
  success: boolean;
  message?: string;
  data?: {
    employeeId?: string;
    id?: string;
  };
  meta?: {
    message?: string;
  };
  employeeId?: string;
  id?: string;
}

interface PartialUpdateEmployeeResponse {
  success: boolean;
  message?: string;
  data?: {
    employeeId?: string;
    id?: string;
  };
  meta?: {
    message?: string;
  };
}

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
    } = await apiService.post<CreateEmployeeResponse>(
      API_ENDPOINTS.EMPLOYEES.CREATE,
      data,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-workspace-id': workspaceId,
        },
      }
    );

    // Check if backend returned an error response (even with 200 status)
    interface ErrorResponse {
      isError?: boolean;
      message?: string;
      error?: { message?: string };
      meta?: { message?: string };
    }
    const errorResp = respData as CreateEmployeeResponse & ErrorResponse;
    const isError = errorResp?.isError === true;
    const serverMessage =
      message ||
      respData?.message ||
      respData?.meta?.message ||
      errorResp?.error?.message ||
      errorResp?.message;
    const createdId =
      respData?.employeeId ||
      respData?.id ||
      respData?.data?.id ||
      respData?.data?.employeeId;

    // If backend returned an error or API call failed
    if (!success || isError) {
      // Provide more helpful error messages for common database errors
      let userFriendlyMessage = serverMessage || 'Failed to create employee';
      if (userFriendlyMessage.includes('transaction is aborted')) {
        userFriendlyMessage =
          'Database error: A database transaction failed. Please check that all required fields are filled correctly and all selected options (department, designation, role, etc.) are valid, then try again.';
      } else if (
        userFriendlyMessage.includes('violates foreign key constraint')
      ) {
        userFriendlyMessage =
          'Invalid reference: Please ensure all selected options (department, designation, role, shift, etc.) are valid and exist in the system.';
      } else if (
        userFriendlyMessage.includes('duplicate key value') ||
        userFriendlyMessage.includes('unique constraint')
      ) {
        userFriendlyMessage =
          'Duplicate entry: An employee with this employee code or email already exists. Please use a different code or email.';
      } else if (userFriendlyMessage.includes('not null constraint')) {
        userFriendlyMessage =
          'Missing required field: Please ensure all required fields are filled.';
      }

      return {
        success: false,
        message: userFriendlyMessage,
        employeeId: undefined,
      };
    }

    return { success, message: serverMessage, employeeId: createdId };
  } catch (error) {
    if (error instanceof Error) {
      // Check for network errors
      if (
        error.message.includes('Network Error') ||
        error.message.includes('Failed to fetch')
      ) {
        return {
          success: false,
          message:
            'Network error: Please check your internet connection and try again.',
        };
      }
      return { success: false, message: error.message };
    }
    return { success: false, message: 'Request failed. Please try again.' };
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
    metaData: Record<string, unknown>;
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

    // Check if backend returned an error response (even with 200 status)
    interface ErrorResponse {
      isError?: boolean;
      message?: string;
      error?: { message?: string };
      meta?: { message?: string };
    }
    const errorResp = resp as PartialUpdateEmployeeResponse & ErrorResponse;
    const isError = errorResp?.isError === true;
    const serverMessage =
      message ||
      errorResp?.message ||
      errorResp?.meta?.message ||
      errorResp?.error?.message;

    // If backend returned an error or API call failed
    if (!success || isError) {
      // Log the full error for debugging
      console.error('Update employee error:', {
        success,
        isError,
        serverMessage,
        response: resp,
        payload: data,
      });

      // Provide more helpful error messages for common database errors
      let userFriendlyMessage = serverMessage || 'Failed to update employee';
      if (userFriendlyMessage.includes('transaction is aborted')) {
        userFriendlyMessage =
          'Database error: A database transaction failed. Please check that all required fields are filled correctly and all selected options (department, designation, role, etc.) are valid, then try again.';
      } else if (
        userFriendlyMessage.includes('violates foreign key constraint')
      ) {
        userFriendlyMessage =
          'Invalid reference: Please ensure all selected options (department, designation, role, shift, etc.) are valid and exist in the system.';
      } else if (
        userFriendlyMessage.includes('duplicate key value') ||
        userFriendlyMessage.includes('unique constraint')
      ) {
        userFriendlyMessage =
          'Duplicate entry: An employee with this employee code or email already exists. Please use a different code or email.';
      } else if (userFriendlyMessage.includes('not null constraint')) {
        userFriendlyMessage =
          'Missing required field: Please ensure all required fields are filled.';
      } else if (userFriendlyMessage.includes('Employee update failed')) {
        userFriendlyMessage =
          'Update failed: Please check that all fields are valid and try again. If the problem persists, check the browser console for details.';
      }

      return { success: false, message: userFriendlyMessage };
    }

    return { success: true, message: serverMessage };
  } catch (error) {
    if (error instanceof Error) {
      // Check for network errors
      if (
        error.message.includes('Network Error') ||
        error.message.includes('Failed to fetch')
      ) {
        return {
          success: false,
          message:
            'Network error: Please check your internet connection and try again.',
        };
      }
      return { success: false, message: error.message };
    }
    return { success: false, message: 'Request failed. Please try again.' };
  }
}
export async function deleteEmployee(id: string): Promise<{ success: boolean; message?: string }> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';
    const userId = localStorage.getItem('userId') ?? '';
    
    if (!token || !workspaceId || !userId) {
      throw new Error('Authentication required');
    }

    const response = await apiService.deleteWithBody<{
      success: boolean;
      data?: { employeeId: string; message: string };
      message?: string;
    }>(
      API_ENDPOINTS.EMPLOYEES.DELETE(id),
      { workspaceId, deleted_by: userId },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-workspace-id': workspaceId,
        },
      }
    );

    if (response.success && response.data) {
      return { 
        success: true, 
        message: response.data.message || 'Employee deleted successfully' 
      };
    }

    return { 
      success: false, 
      message: response.message || 'Failed to delete employee' 
    };
  } catch (error: any) {
    const errorMessage = 
      error?.response?.data?.error?.message ||
      error?.response?.data?.message ||
      error?.message ||
      'Failed to delete employee';
    return { success: false, message: errorMessage };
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
  },
  signal?: AbortSignal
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

    // Add timeout and abort signal support
    const response = await apiService.get(
      `${API_ENDPOINTS.EMPLOYEES.LIST}?${params.toString()}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-workspace-id': workspaceId,
        },
        timeout: 15000, // 15 second timeout for employee list
        signal,
      }
    );

    // Check if the API call was successful
    if (!response.success) {
      const errorMessage = response.message || 'Failed to fetch employees';
      throw new Error(errorMessage);
    }

    return response.data ?? [];
  } catch (error) {
    if (
      error instanceof Error &&
      (error.name === 'AbortError' ||
        (error as { code?: string }).code === 'ERR_CANCELED')
    ) {
      throw error; // Re-throw abort errors so caller knows it was cancelled
    }
    throw error; // Re-throw to allow proper error handling in component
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
