import { create } from 'zustand';

import {
  EmployeeFormData,
  PersonalInfo,
  WorkInfo,
  SalaryInfo,
  DocumentInfo,
  PasswordInfo,
  CreateEmployeePayload,
  PartialUpdateEmployeePayload,
  createEmployee,
  updateEmployeePartial,
} from '../services/employeeService';

interface EmployeeCreateState {
  step: number;

  personal: PersonalInfo;
  work: WorkInfo;
  salary: SalaryInfo;
  documents: DocumentInfo[];
  password: PasswordInfo;

  // Step navigation
  setStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;

  // Update sections
  updatePersonal: (data: PersonalInfo) => void;
  updateWork: (data: WorkInfo) => void;
  updateSalary: (data: SalaryInfo) => void;
  updateDocuments: (data: DocumentInfo[]) => void;
  updatePassword: (data: PasswordInfo) => void;

  // Reset all
  reset: () => void;

  // Final API action
  createEmployeeAction: () => Promise<{
    success: boolean;
    message?: string;
    employeeId?: string;
  }>;
  updateEmployeeSectionAction: (
    id: string,
    section:
      | 'personal'
      | 'work'
      | 'salary'
      | 'documents'
      | 'password'
      | 'address'
  ) => Promise<{ success: boolean; message?: string }>;
}

export const useEmployeeCreateStore = create<EmployeeCreateState>(
  (set, get) => ({
    step: 1,

    personal: {} as PersonalInfo,
    work: {} as WorkInfo,
    salary: {} as SalaryInfo,
    documents: [],
    password: { password: '', confirmPassword: '' },

    // Step control
    setStep: step => set({ step }),
    nextStep: () => set(state => ({ step: state.step + 1 })),
    prevStep: () => set(state => ({ step: state.step - 1 })),

    // Update sections
    updatePersonal: data => set({ personal: data }),
    updateWork: data => set({ work: data }),
    updateSalary: data => set({ salary: data }),
    updateDocuments: data => set({ documents: data }),
    updatePassword: data => set({ password: data }),

    // Reset all
    reset: () =>
      set({
        step: 1,
        personal: {} as PersonalInfo,
        work: {} as WorkInfo,
        salary: {} as SalaryInfo,
        documents: [],
        password: { password: '', confirmPassword: '' },
      }),

    // Final API call
    createEmployeeAction: async (): Promise<{
      success: boolean;
      message?: string;
      employeeId?: string;
    }> => {
      try {
        const state = get();
        const workspaceId = localStorage.getItem('workspaceId') ?? '';
        const userId = localStorage.getItem('userId') ?? '';

        // ---------- Map store state to backend API payload ----------
        const payload: CreateEmployeePayload = {
          personal: {
            name: state.personal.name || '',
            email: state.personal.email || '',
            mobileNumber: state.personal.mobile || '',
            address:
              state.personal.currentAddress ||
              state.personal.permanentAddress ||
              '',
            dob: state.personal.dob || '',
            nationality: state.personal.nationality || '',
            bloodGroup: state.personal.bloodGroup || '',
            maritalStatus: state.personal.maritalStatus || '',
            gender: Number(state.personal.gender) || 0,
            emergencyNumber: state.personal.emergency || '',
            employeeCode: state.personal.employeeId || '',
            profilePic: state.personal.profilePic || undefined,
            religion: state.personal.religion || '',
            updatedBy: userId,
          },
          work: {
            departmentId: Number(state.work.department),
            designationId: Number(state.work.designation),
            shiftId: state.work.shift || '',
            joiningDate: state.work.joiningDate || '',
            roleId: Number(state.work.role),
            workType: state.work.workType || '',
            workLocation: state.work.workLocation || '',
            updatedBy: userId,
          },
          address: {
            permanentAddress: state.personal.permanentAddress || '',
            currentAddress: state.personal.currentAddress || '',
            pinCode: Number(state.personal.pincode) || 0,
            updatedBy: userId,
          },
          salary: {
            paymentCycle: state.salary.paymentCycle || '',
            probationPeriod: state.salary.probationEnd || '',
            hra: Number(state.salary.hra) || 0,
            baseSalary: Number(state.salary.basicSalary) || 0,
            bankName: state.personal.bankName || '',
            branchName: state.personal.branchName || '',
            accountNumber: state.personal.accountNo || '',
            ifscCode: state.personal.ifsc || '',
            updatedBy: userId,
          },
          allowances: (state.salary.allowances || []).map(a => ({
            allowanceName: a.name || '',
            allowanceAmount: Number(a.amount) || 0,
            allowanceDescription: a.description || '',
            updatedBy: userId,
          })),
          documents: (state.documents || []).map(d => ({
            metaData: {}, // UI doesn't collect metaData currently
            documentUrl: d.url || '',
            updatedBy: userId,
          })),
          password: state.password.password || '',
          workspaceId,
          createdBy: userId,
        };

        // Avoid logging sensitive data like passwords
        const { password, ...rest } = payload;
        console.log('📌 Sending final payload (password omitted):', rest);

        const { success, message, employeeId } = await createEmployee(payload);

        if (success) {
          console.log('✅ Employee created successfully!');
          get().reset();
        } else {
          console.log('❌ Employee creation failed!', message || '');
        }

        return { success, message, employeeId };
      } catch (error) {
        console.error('🔥 Error creating employee:', error);
        return { success: false, message: 'Unexpected error' };
      }
    },

    // Partial update per-section
    updateEmployeeSectionAction: async (id, section) => {
      try {
        const state = get();
        const payload: PartialUpdateEmployeePayload & {
          workspaceId?: string;
          createdBy?: string;
          updated_by?: string;
        } = {};

        // Common actor/context
        const workspaceId = localStorage.getItem('workspaceId') ?? '';
        const userId = localStorage.getItem('userId') ?? '';
        payload.workspaceId = workspaceId;
        payload.createdBy = userId;
        payload.updated_by = userId;

        if (section === 'personal') {
          payload.personal = {
            name: state.personal.name || '',
            email: state.personal.email || '',
            mobileNumber: state.personal.mobile || '',
            address:
              state.personal.currentAddress ||
              state.personal.permanentAddress ||
              '',
            dob: state.personal.dob || '',
            nationality: state.personal.nationality || '',
            bloodGroup: state.personal.bloodGroup || '',
            maritalStatus: state.personal.maritalStatus || '',
            gender: Number(state.personal.gender) || 0,
            emergencyNumber: state.personal.emergency || '',
            employeeCode: state.personal.employeeId || '',
            profilePic: state.personal.profilePic || undefined,
            religion: state.personal.religion || '',
          };
          // @ts-ignore backend expects snake_case here
          (payload as any).personal.updated_by = userId;
        } else if (section === 'work') {
          payload.work = {
            departmentId:
              Number(state.work.department) || state.work.department || '',
            designationId:
              Number(state.work.designation) || state.work.designation || '',
            shiftId: state.work.shift || '',
            joiningDate: state.work.joiningDate || '',
            roleId: Number(state.work.role) || state.work.role || '',
            workType: state.work.workType || '',
            workLocation: state.work.workLocation || '',
          };
          // @ts-ignore backend expects snake_case here
          (payload as any).work.updated_by = userId;
        } else if (section === 'address') {
          payload.address = {
            permanentAddress: state.personal.permanentAddress || '',
            currentAddress: state.personal.currentAddress || '',
            pinCode: Number(state.personal.pincode) || 0,
          };
          // @ts-ignore backend expects snake_case here
          (payload as any).address.updated_by = userId;
        } else if (section === 'salary') {
          payload.salary = {
            paymentCycle: state.salary.paymentCycle || '',
            probationPeriod: state.salary.probationEnd || '',
            hra: Number(state.salary.hra) || 0,
            baseSalary: Number(state.salary.basicSalary) || 0,
            bankName: state.personal.bankName || '',
            branchName: state.personal.branchName || '',
            accountNumber: state.personal.accountNo || '',
            ifscCode: state.personal.ifsc || '',
          };
          payload.allowances = (state.salary.allowances || []).map(a => ({
            allowanceName: a.name || '',
            allowanceAmount: Number(a.amount) || 0,
            allowanceDescription: a.description || '',
          }));
          // @ts-ignore backend expects snake_case here
          (payload as any).salary.updated_by = userId;
          // Each allowance may require updated_by/createdBy; set top-level createdBy used by interactor
          payload.createdBy = userId;
        } else if (section === 'documents') {
          payload.documents = (state.documents || []).map(d => ({
            metaData: {}, // UI doesn't collect metaData currently
            documentUrl: d.url || '',
          }));
          // Top-level createdBy/updated_by for document operations
          payload.createdBy = userId;
          payload.updated_by = userId;
        } else if (section === 'password') {
          payload.password = state.password.password || '';
          payload.updated_by = userId;
        }

        const res = await updateEmployeePartial(id, payload);
        return res;
      } catch (error) {
        console.error('🔥 Error updating employee section:', error);
        return { success: false, message: 'Unexpected error' };
      }
    },
  })
);
