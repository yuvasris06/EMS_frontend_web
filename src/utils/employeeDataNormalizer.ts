import { DocumentInfo } from '../types/employee';
import {
  PersonalInfo,
  WorkInfo,
  SalaryInfo,
} from '../services/employeeService';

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

export type NormalizedEmployeeData = {
  personal: PersonalInfo;
  work: WorkInfo;
  salary: SalaryInfo;
  documents: DocumentInfo[];
};

/**
 * Normalize employee data from backend to frontend format
 */
export function normalizeEmployeeData(
  data: BackendEmployeeResponse | any,
  mode: 'create' | 'edit' | 'view'
): NormalizedEmployeeData {
  // Handle case where API might wrap data in a nested structure
  let employeeData: BackendEmployeeResponse = data;
  if (data && typeof data === 'object') {
    // Check if data is wrapped in a 'data' property
    if ('data' in data && data.data && typeof data.data === 'object') {
      employeeData = data.data;
    }
    // Check if it's an API response with nested structure
    else if (
      'result' in data &&
      data.result &&
      typeof data.result === 'object'
    ) {
      employeeData = data.result;
    }
    // Check if employee data is nested under employee property
    else if (
      'employee' in data &&
      data.employee &&
      typeof data.employee === 'object'
    ) {
      employeeData = data.employee;
    }
  }

  const hasNewShape = !!(
    employeeData.workInfo ||
    employeeData.addressInfo ||
    employeeData.bankDetails ||
    employeeData.salaryInfo
  );

  // Normalize personal info
  const personalSrc = hasNewShape
    ? {
        employeeId: employeeData.employeeCode ?? employeeData.id ?? '',
        fullName: employeeData.name ?? '',
        name: employeeData.name ?? '',
        email: employeeData.email ?? employeeData.workInfo?.workEmail ?? '',
        gender:
          employeeData.gender !== null &&
          typeof employeeData.gender === 'object' &&
          'name' in employeeData.gender
            ? mode === 'view'
              ? (employeeData.gender.name ?? '')
              : employeeData.gender.id != null
                ? String(employeeData.gender.id)
                : ''
            : employeeData.gender != null
              ? String(employeeData.gender)
              : '',
        dob: employeeData.dateOfBirth ?? employeeData.dob ?? '',
        nationality: employeeData.nationality ?? '',
        bloodGroup: employeeData.bloodGroup ?? '',
        maritalStatus: employeeData.maritalStatus ?? '',
        religion: employeeData.religion ?? '',
        mobile: employeeData.mobileNumber ?? employeeData.mobile ?? '',
        emergency: employeeData.emergencyNumber ?? employeeData.emergency ?? '',
        permanentAddress: employeeData.addressInfo?.permanent_address ?? '',
        currentAddress: employeeData.addressInfo?.current_address ?? '',
        pincode: employeeData.addressInfo?.pincode
          ? String(employeeData.addressInfo.pincode)
          : '',
        bankName: employeeData.bankDetails?.bank_name ?? '',
        branchName: employeeData.bankDetails?.branch_name ?? '',
        accountNo: employeeData.bankDetails?.account_no ?? '',
        ifsc: employeeData.bankDetails?.ifsc_code ?? '',
        profilePic: employeeData.profilePic ?? employeeData.profile_pic ?? '',
      }
    : (employeeData.personal ?? ({} as PersonalInfo));

  // Verify critical fields were extracted
  if (hasNewShape && mode === 'view') {
    if (!personalSrc.employeeId && employeeData.employeeCode) {
      personalSrc.employeeId = employeeData.employeeCode;
    }
    if (!personalSrc.name && employeeData.name) {
      personalSrc.name = employeeData.name;
      personalSrc.fullName = employeeData.name;
    }
  }

  // Normalize work info
  const workSrc = hasNewShape
    ? {
        department:
          employeeData.workInfo?.department &&
          typeof employeeData.workInfo.department === 'object' &&
          employeeData.workInfo.department !== null
            ? String(employeeData.workInfo.department.id)
            : typeof employeeData.workInfo?.department === 'number'
              ? String(employeeData.workInfo.department)
              : String(employeeData.workInfo?.department || ''),
        designation:
          employeeData.workInfo?.designation &&
          typeof employeeData.workInfo.designation === 'object' &&
          employeeData.workInfo.designation !== null
            ? String(employeeData.workInfo.designation.id)
            : typeof employeeData.workInfo?.designation === 'number'
              ? String(employeeData.workInfo.designation)
              : String(employeeData.workInfo?.designation || ''),
        role:
          employeeData.workInfo?.role &&
          typeof employeeData.workInfo.role === 'object' &&
          employeeData.workInfo.role !== null
            ? String(employeeData.workInfo.role.id)
            : typeof employeeData.workInfo?.role === 'number'
              ? String(employeeData.workInfo.role)
              : String(employeeData.workInfo?.role || ''),
        workLocation:
          employeeData.workInfo?.work_location ||
          employeeData.workInfo?.workLocation ||
          '',
        shift:
          employeeData.workInfo?.shift &&
          typeof employeeData.workInfo.shift === 'object' &&
          employeeData.workInfo.shift !== null
            ? String(employeeData.workInfo.shift.id)
            : String(employeeData.workInfo?.shift || ''),
        joiningDate:
          employeeData.workInfo?.joining_date ||
          employeeData.workInfo?.joiningDate ||
          '',
        workType: employeeData.workInfo?.work_type || '',
      }
    : (employeeData.work ?? ({} as WorkInfo));

  // Debug logging for work info normalization

  // Normalize salary info
  const salarySrc = hasNewShape
    ? {
        paymentCycle: employeeData.salaryInfo?.payment_cycle || '',
        basicSalary: employeeData.salaryInfo?.basic_salary
          ? String(employeeData.salaryInfo.basic_salary)
          : '',
        probationStart: '',
        probationEnd: employeeData.salaryInfo?.probation_period || '',
        hra: employeeData.salaryInfo?.hra
          ? String(employeeData.salaryInfo.hra)
          : '',
        allowances: (employeeData.allowances || []).map(a => ({
          name: a.allowance_name || '',
          amount: String(a.allowance_amount ?? ''),
          description: a.allowance_description ?? '',
        })),
      }
    : (employeeData.salary ?? ({} as SalaryInfo));

  // Normalize documents
  const documentsSrc = hasNewShape
    ? Array.isArray(employeeData.documents)
      ? employeeData.documents
      : []
    : Array.isArray(employeeData.documents)
      ? employeeData.documents
      : [];

  const normalizedDocuments: DocumentInfo[] = documentsSrc.map(doc => ({
    name: doc.name ?? doc.meta_data?.type ?? '',
    url: doc.url ?? doc.documentUrl ?? doc.document_url ?? '',
  }));

  const normalized = {
    personal: {
      employeeId:
        personalSrc.employeeId ??
        employeeData.employeeCode ??
        employeeData.id ??
        '',
      fullName:
        personalSrc.fullName ?? personalSrc.name ?? employeeData.name ?? '',
      name: personalSrc.name ?? personalSrc.fullName ?? employeeData.name ?? '',
      email:
        personalSrc.email ?? employeeData.email ?? employeeData.workEmail ?? '',
      gender: personalSrc.gender ?? '',
      dob: personalSrc.dob ?? '',
      nationality: personalSrc.nationality ?? '',
      bloodGroup: personalSrc.bloodGroup ?? '',
      maritalStatus: personalSrc.maritalStatus ?? '',
      religion: personalSrc.religion ?? '',
      mobile:
        personalSrc.mobile ??
        employeeData.mobileNumber ??
        employeeData.mobile ??
        '',
      emergency: personalSrc.emergency ?? employeeData.emergencyNumber ?? '',
      permanentAddress: personalSrc.permanentAddress ?? '',
      currentAddress: personalSrc.currentAddress ?? '',
      pincode: personalSrc.pincode ?? '',
      bankName: personalSrc.bankName ?? '',
      branchName: personalSrc.branchName ?? '',
      accountNo: personalSrc.accountNo ?? '',
      ifsc: personalSrc.ifsc ?? '',
      profilePic: personalSrc.profilePic ?? employeeData.profile_pic ?? '',
    },
    work: {
      department: String(workSrc.department || ''),
      designation: String(workSrc.designation || ''),
      role: String(workSrc.role || ''),
      workLocation: String(workSrc.workLocation || ''),
      shift: String(workSrc.shift || ''),
      joiningDate: String(workSrc.joiningDate || ''),
      workType: String(workSrc.workType || ''),
    },
    salary: {
      paymentCycle: salarySrc.paymentCycle || '',
      basicSalary: salarySrc.basicSalary || '',
      probationStart: salarySrc.probationStart || '',
      probationEnd: salarySrc.probationEnd || '',
      hra: salarySrc.hra || '',
      allowances:
        salarySrc.allowances?.map(a => ({
          name: a.name || '',
          amount: a.amount || '',
          description: a.description ?? '',
        })) || [],
    },
    documents: normalizedDocuments,
  };

  return normalized;
}
