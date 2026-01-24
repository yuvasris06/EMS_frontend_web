import { z } from 'zod';

import { employeeSchema } from './employeeFormSchema';

export type PersonalInfoData = z.infer<typeof employeeSchema>['personal'];
export type WorkInfoData = z.infer<typeof employeeSchema>['work'];
export type SalaryInfoData = z.infer<typeof employeeSchema>['salary'];
export type DocumentInfo = z.infer<typeof employeeSchema>['documents'];
export type PasswordInfo = z.infer<typeof employeeSchema>['password'];

// Uploaded document type
export type UploadedDoc = {
  name: string;
  url: string;
};

// ✅ Shared initial state (kept consistent for all components)
export const initialPersonalInfo: PersonalInfoData = {
  employeeId: '',
  name: '',
  email: '',
  gender: '',
  dob: '',
  nationality: '',
  bloodGroup: '',
  maritalStatus: '',
  religion: '',
  mobile: '',
  emergency: '',
  permanentAddress: '',
  currentAddress: '',
  pincode: '',
  bankName: '',
  branchName: '',
  accountNo: '',
  ifsc: '',
  profilePic: '',
};

// Extended PersonalInfo with fullName for service layer compatibility
export const createPersonalInfo = (
  data: PersonalInfoData
): import('../../services/employeeService').PersonalInfo => ({
  ...data,
  fullName: data.name || '',
  name: data.name,
});

export const initialWorkInfo: WorkInfoData = {
  department: '',
  designation: '',
  role: '',
  workLocation: '',
  shift: '',
  joiningDate: '',
  workType: '',
};

export const initialSalaryInfo: SalaryInfoData = {
  paymentCycle: '',
  basicSalary: '',
  probationStart: '',
  probationEnd: '',
  hra: '',
  allowances: [],
};

export const initialDocumentInfo: DocumentInfo = [
  {
    name: '',
    url: '',
  },
];

export const initialPasswordInfo: PasswordInfo = {
  password: '',
  confirmPassword: '',
};
