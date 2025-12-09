import { DocumentInfo } from '../types/employee';
import { PersonalInfo, WorkInfo, SalaryInfo } from '../services/employeeService';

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
  data: BackendEmployeeResponse,
  mode: 'create' | 'edit' | 'view'
): NormalizedEmployeeData {
  console.log('🔄 Normalizing employee data...', { mode, data });
  const hasNewShape = !!(data.workInfo || data.addressInfo || data.bankDetails || data.salaryInfo);
  console.log('📊 Has new shape:', hasNewShape);

  // Normalize personal info
  const personalSrc = hasNewShape
    ? {
        employeeId: data.employeeCode || data.id || '',
        fullName: data.name || '',
        name: data.name || '',
        email: data.email || data.workInfo?.workEmail || '',
        gender:
          typeof data.gender === 'object'
            ? mode === 'view'
              ? data.gender?.name || ''
              : data.gender?.id != null
                ? String(data.gender.id)
                : ''
            : data.gender != null
              ? String(data.gender)
              : '',
        dob: data.dateOfBirth || data.dob || '',
        nationality: data.nationality || '',
        bloodGroup: data.bloodGroup || '',
        maritalStatus: data.maritalStatus || '',
        religion: data.religion || '',
        mobile: data.mobileNumber || data.mobile || '',
        emergency: data.emergencyNumber || data.emergency || '',
        permanentAddress: data.addressInfo?.permanent_address || '',
        currentAddress: data.addressInfo?.current_address || '',
        pincode: data.addressInfo?.pincode ? String(data.addressInfo.pincode) : '',
        bankName: data.bankDetails?.bank_name || '',
        branchName: data.bankDetails?.branch_name || '',
        accountNo: data.bankDetails?.account_no || '',
        ifsc: data.bankDetails?.ifsc_code || '',
        profilePic: data.profilePic || data.profile_pic || '',
      }
    : (data.personal ?? ({} as PersonalInfo));

  // Normalize work info
  const workSrc = hasNewShape
    ? {
        department:
          data.workInfo?.department && typeof data.workInfo.department === 'object' && data.workInfo.department !== null
            ? String(data.workInfo.department.id)
            : typeof data.workInfo?.department === 'number'
              ? String(data.workInfo.department)
              : String(data.workInfo?.department || ''),
        designation:
          data.workInfo?.designation && typeof data.workInfo.designation === 'object' && data.workInfo.designation !== null
            ? String(data.workInfo.designation.id)
            : typeof data.workInfo?.designation === 'number'
              ? String(data.workInfo.designation)
              : String(data.workInfo?.designation || ''),
        role:
          data.workInfo?.role && typeof data.workInfo.role === 'object' && data.workInfo.role !== null
            ? String(data.workInfo.role.id)
            : typeof data.workInfo?.role === 'number'
              ? String(data.workInfo.role)
              : String(data.workInfo?.role || ''),
        workLocation:
          data.workInfo?.work_location ||
          data.workInfo?.workLocation ||
          data.workInfo?.work_type ||
          '',
        shift:
          data.workInfo?.shift && typeof data.workInfo.shift === 'object' && data.workInfo.shift !== null
            ? String(data.workInfo.shift.id)
            : String(data.workInfo?.shift || ''),
        joiningDate: data.workInfo?.joining_date || data.workInfo?.joiningDate || '',
        workType: data.workInfo?.work_type || '',
      }
    : (data.work ?? ({} as WorkInfo));
  
  // Debug logging for work info normalization
  console.log('🔧 Work info normalization:', {
    rawDepartment: data.workInfo?.department,
    rawDesignation: data.workInfo?.designation,
    rawRole: data.workInfo?.role,
    normalizedDepartment: workSrc.department,
    normalizedDesignation: workSrc.designation,
    normalizedRole: workSrc.role,
  });

  // Normalize salary info
  const salarySrc = hasNewShape
    ? {
        paymentCycle: data.salaryInfo?.payment_cycle || '',
        basicSalary: data.salaryInfo?.basic_salary ? String(data.salaryInfo.basic_salary) : '',
        probationStart: '',
        probationEnd: data.salaryInfo?.probation_period || '',
        hra: data.salaryInfo?.hra ? String(data.salaryInfo.hra) : '',
        allowances: (data.allowances || []).map(a => ({
          name: a.allowance_name || '',
          amount: String(a.allowance_amount ?? ''),
          description: a.allowance_description ?? '',
        })),
      }
    : (data.salary ?? ({} as SalaryInfo));

  // Normalize documents
  const documentsSrc = hasNewShape
    ? Array.isArray(data.documents)
      ? data.documents
      : []
    : Array.isArray(data.documents)
      ? data.documents
      : [];

  const normalizedDocuments: DocumentInfo[] = documentsSrc.map(doc => ({
    name: doc.name ?? doc.meta_data?.type ?? '',
    url: doc.url ?? doc.documentUrl ?? doc.document_url ?? '',
  }));

  const normalized = {
    personal: {
      employeeId: personalSrc.employeeId || data.id || '',
      fullName: personalSrc.fullName || personalSrc.name || data.name || '',
      name: personalSrc.name || personalSrc.fullName || data.name || '',
      email: personalSrc.email || data.email || data.workEmail || '',
      gender: personalSrc.gender || '',
      dob: personalSrc.dob || '',
      nationality: personalSrc.nationality || '',
      bloodGroup: personalSrc.bloodGroup || '',
      maritalStatus: personalSrc.maritalStatus || '',
      religion: personalSrc.religion || '',
      mobile: personalSrc.mobile || data.mobileNumber || data.mobile || '',
      emergency: personalSrc.emergency || '',
      permanentAddress: personalSrc.permanentAddress || '',
      currentAddress: personalSrc.currentAddress || '',
      pincode: personalSrc.pincode || '',
      bankName: personalSrc.bankName || '',
      branchName: personalSrc.branchName || '',
      accountNo: personalSrc.accountNo || '',
      ifsc: personalSrc.ifsc || '',
      profilePic: personalSrc.profilePic || data.profile_pic || '',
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
  
  console.log('✅ Normalized employee data - DETAILED:', {
    personal: {
      employeeId: normalized.personal.employeeId,
      name: normalized.personal.name,
      fullName: normalized.personal.fullName,
      email: normalized.personal.email,
      mobile: normalized.personal.mobile,
      gender: normalized.personal.gender,
      dob: normalized.personal.dob,
      nationality: normalized.personal.nationality,
      bloodGroup: normalized.personal.bloodGroup,
      maritalStatus: normalized.personal.maritalStatus,
      religion: normalized.personal.religion,
    },
    work: {
      department: normalized.work.department,
      designation: normalized.work.designation,
      role: normalized.work.role,
    },
    documentsCount: normalized.documents.length,
  });
  
  return normalized;
}

