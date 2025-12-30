import { create } from "zustand";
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
} from "../services/employeeService";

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
  createEmployeeAction: () => Promise<{ success: boolean; message?: string; employeeId?: string }>;
  updateEmployeeSectionAction: (id: string, section: "personal" | "work" | "salary" | "documents" | "password" | "address") => Promise<{ success: boolean; message?: string }>;
}

export const useEmployeeCreateStore = create<EmployeeCreateState>((set, get) => ({
  step: 1,

  personal: {} as PersonalInfo,
  work: {} as WorkInfo,
  salary: {} as SalaryInfo,
  documents: [],
  password: { password: "", confirmPassword: "" },

  // Step control
  setStep: (step) => set({ step }),
  nextStep: () => set((state) => ({ step: state.step + 1 })),
  prevStep: () => set((state) => ({ step: state.step - 1 })),

  // Update sections
  updatePersonal: (data) => set({ personal: data }),
  updateWork: (data) => set({ work: data }),
  updateSalary: (data) => set({ salary: data }),
  updateDocuments: (data) => set({ documents: data }),
  updatePassword: (data) => set({ password: data }),

  // Reset all
  reset: () =>
    set({
      step: 1,
      personal: {} as PersonalInfo,
      work: {} as WorkInfo,
      salary: {} as SalaryInfo,
      documents: [],
      password: { password: "", confirmPassword: "" },
    }),

  // Final API call
  createEmployeeAction: async (): Promise<{ success: boolean; message?: string; employeeId?: string }> => {
    try {
      const state = get();
      const workspaceId = localStorage.getItem("workspaceId") ?? "";
      const userId = localStorage.getItem("userId") ?? "";

      // ---------- Validation: Check required fields before creating payload ----------
      // Validate gender first (it's required and must be selected)
      const genderValue = state.personal.gender;
      if (!genderValue || genderValue.toString().trim() === '' || genderValue === '0') {
        return { success: false, message: 'Gender is required. Please select a gender from the dropdown.' };
      }

      const departmentId = Number(state.work.department);
      const designationId = Number(state.work.designation);
      const roleId = Number(state.work.role);
      const gender = Number(genderValue);

      // Validate numeric fields
      if (isNaN(departmentId) || departmentId <= 0) {
        return { success: false, message: 'Invalid department. Please select a valid department.' };
      }
      if (isNaN(designationId) || designationId <= 0) {
        return { success: false, message: 'Invalid designation. Please select a valid designation.' };
      }
      if (isNaN(roleId) || roleId <= 0) {
        return { success: false, message: 'Invalid role. Please select a valid role.' };
      }
      if (isNaN(gender) || gender <= 0) {
        return { success: false, message: 'Invalid gender. Please select a valid gender from the dropdown.' };
      }

      // Validate shiftId (must be a valid UUID if provided)
      if (state.work.shift && state.work.shift.trim()) {
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        if (!uuidRegex.test(state.work.shift.trim())) {
          return { success: false, message: 'Invalid shift ID format. Please select a valid shift.' };
        }
      }

      // Validate required string fields
      if (!state.personal.name || !state.personal.name.trim()) {
        return { success: false, message: 'Employee name is required.' };
      }
      if (!state.personal.mobile || !state.personal.mobile.trim()) {
        return { success: false, message: 'Mobile number is required.' };
      }
      if (!state.personal.employeeId || !state.personal.employeeId.trim()) {
        return { success: false, message: 'Employee code is required.' };
      }
      if (!state.work.joiningDate || !state.work.joiningDate.trim()) {
        return { success: false, message: 'Joining date is required.' };
      }
      if (!state.password.password || !state.password.password.trim()) {
        return { success: false, message: 'Password is required.' };
      }

      // Validate email format if provided
      if (state.personal.email && state.personal.email.trim()) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(state.personal.email.trim())) {
          return { success: false, message: 'Invalid email format. Please enter a valid email address.' };
        }
      }

      // Validate date format
      if (state.personal.dob && state.personal.dob.trim()) {
        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        if (!dateRegex.test(state.personal.dob.trim())) {
          return { success: false, message: 'Invalid date of birth format. Please use YYYY-MM-DD format.' };
        }
      }
      if (state.work.joiningDate && state.work.joiningDate.trim()) {
        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        if (!dateRegex.test(state.work.joiningDate.trim())) {
          return { success: false, message: 'Invalid joining date format. Please use YYYY-MM-DD format.' };
        }
      }

      // ---------- Map store state to backend API payload ----------
      const payload: CreateEmployeePayload = {
        personal: {
          name: state.personal.name.trim(),
          email: state.personal.email?.trim() || "",
          mobileNumber: state.personal.mobile.trim(),
          address:
            state.personal.currentAddress?.trim() || state.personal.permanentAddress?.trim() || "",
          dob: state.personal.dob || "",
          nationality: state.personal.nationality || "",
          bloodGroup: state.personal.bloodGroup || "",
          maritalStatus: state.personal.maritalStatus || "",
          gender: gender,
          emergencyNumber: state.personal.emergency || "",
          employeeCode: state.personal.employeeId.trim(),
          profilePic: state.personal.profilePic?.trim() || undefined,
          religion: state.personal.religion || "",
          updatedBy: userId,
        },
        work: {
          departmentId: departmentId,
          designationId: designationId,
          shiftId: state.work.shift?.trim() || "",
          joiningDate: state.work.joiningDate.trim(),
          roleId: roleId,
          workType: state.work.workType || "",
          workLocation: state.work.workLocation || "",
          updatedBy: userId,
        },
        address: {
          permanentAddress: state.personal.permanentAddress?.trim() || "",
          currentAddress: state.personal.currentAddress?.trim() || "",
          pinCode: Number(state.personal.pincode) || 0,
          updatedBy: userId,
        },
        salary: {
          paymentCycle: state.salary.paymentCycle || "",
          probationPeriod: state.salary.probationEnd || "",
          hra: Number(state.salary.hra) || 0,
          baseSalary: Number(state.salary.basicSalary) || 0,
          bankName: state.personal.bankName || "",
          branchName: state.personal.branchName || "",
          accountNumber: state.personal.accountNo || "",
          ifscCode: state.personal.ifsc || "",
          updatedBy: userId,
        },
        allowances: (state.salary.allowances || [])
          .filter(a => a.name && a.name.trim()) // Only include allowances with names
          .map((a) => ({
            allowanceName: a.name.trim(),
            allowanceAmount: Number(a.amount) || 0,
            allowanceDescription: a.description?.trim() || "",
            updatedBy: userId,
          })),
        documents: (state.documents || [])
          .filter(d => d.url && d.url.trim()) // Only include documents with URLs
          .map((d) => ({
            metaData: {}, // UI doesn't collect metaData currently, use empty object
            documentUrl: d.url.trim(),
            updatedBy: userId,
          })),
        password: state.password.password || "",
        workspaceId,
        createdBy: userId,
      };

      // Validate payload structure before sending

      const { success, message, employeeId } = await createEmployee(payload);

      if (success) {
        get().reset();
      }

      return { success, message, employeeId };
    } catch (error) {
      return { success: false, message: 'Unexpected error' };
    }
  },

  // Partial update per-section
  updateEmployeeSectionAction: async (id, section) => {
    try {
      const state = get();
      const payload: PartialUpdateEmployeePayload & { workspaceId?: string; updated_by?: string } = {};

      // Common actor/context - DO NOT include createdBy for updates
      const workspaceId = localStorage.getItem('workspaceId') ?? '';
      const userId = localStorage.getItem('userId') ?? '';
      payload.workspaceId = workspaceId;
      payload.updated_by = userId;

      if (section === "personal") {
        // Validate required fields
        if (!state.personal.name?.trim()) {
          return { success: false, message: 'Name is required.' };
        }
        const email = state.personal.email?.trim() || '';
        if (!email) {
          return { success: false, message: 'Email is required.' };
        }
        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
          return { success: false, message: 'Please enter a valid email address.' };
        }
        const mobileNumber = state.personal.mobile?.trim() || '';
        if (!mobileNumber) {
          return { success: false, message: 'Mobile number is required.' };
        }
        // Validate mobile number format (10 digits)
        if (!/^[0-9]{10}$/.test(mobileNumber)) {
          return { success: false, message: 'Mobile number must be exactly 10 digits.' };
        }
        if (!state.personal.employeeId?.trim()) {
          return { success: false, message: 'Employee code is required.' };
        }

        // Validate gender for personal section
        const genderValue = state.personal.gender;
        const gender = Number(genderValue);
        if (!genderValue || genderValue.toString().trim() === '' || genderValue === '0' || isNaN(gender) || gender <= 0) {
          return { success: false, message: 'Invalid gender. Please select a valid gender.' };
        }

        // Build personal payload - include all fields that might be required by backend
        // Backend might need all fields even if some are empty strings
        payload.personal = {
          name: state.personal.name.trim(),
          email: email,
          mobileNumber: mobileNumber,
          employeeCode: state.personal.employeeId.trim(),
          gender: gender,
          // Include address (required by backend, use current or permanent)
          address: state.personal.currentAddress?.trim() || state.personal.permanentAddress?.trim() || "",
          // Include optional fields - use empty string if not provided (backend might expect them)
          dob: state.personal.dob || "",
          nationality: state.personal.nationality || "",
          bloodGroup: state.personal.bloodGroup || "",
          maritalStatus: state.personal.maritalStatus || "",
          religion: state.personal.religion || "",
          emergencyNumber: state.personal.emergency || "",
          // Only include profilePic if it exists
          ...(state.personal.profilePic?.trim() ? { profilePic: state.personal.profilePic.trim() } : {}),
        };
        // Don't add updated_by inside personal - it's already at root level
      } else if (section === "work") {
        // Validate numeric fields for work section
        const departmentId = Number(state.work.department);
        const designationId = Number(state.work.designation);
        const roleId = Number(state.work.role);

        if (isNaN(departmentId) || departmentId <= 0) {
          return { success: false, message: 'Invalid department. Please select a valid department.' };
        }
        if (isNaN(designationId) || designationId <= 0) {
          return { success: false, message: 'Invalid designation. Please select a valid designation.' };
        }
        if (isNaN(roleId) || roleId <= 0) {
          return { success: false, message: 'Invalid role. Please select a valid role.' };
        }

        // Validate shiftId format if provided
        if (state.work.shift && state.work.shift.trim()) {
          const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
          if (!uuidRegex.test(state.work.shift.trim())) {
            return { success: false, message: 'Invalid shift ID format. Please select a valid shift.' };
          }
        }

        payload.work = {
          departmentId: departmentId,
          designationId: designationId,
          shiftId: state.work.shift?.trim() || "",
          joiningDate: state.work.joiningDate?.trim() || "",
          roleId: roleId,
          workType: state.work.workType || "",
          workLocation: state.work.workLocation || "",
        };
        // Don't add updated_by inside work - it's already at root level
      } else if (section === "address") {
        payload.address = {
          permanentAddress: state.personal.permanentAddress || "",
          currentAddress: state.personal.currentAddress || "",
          pinCode: Number(state.personal.pincode) || 0,
        };
        // Don't add updated_by inside address - it's already at root level
      } else if (section === "salary") {
        payload.salary = {
          paymentCycle: state.salary.paymentCycle || "",
          probationPeriod: state.salary.probationEnd || "",
          hra: Number(state.salary.hra) || 0,
          baseSalary: Number(state.salary.basicSalary) || 0,
          bankName: state.personal.bankName || "",
          branchName: state.personal.branchName || "",
          accountNumber: state.personal.accountNo || "",
          ifscCode: state.personal.ifsc || "",
        };
        payload.allowances = (state.salary.allowances || [])
          .filter(a => a.name && a.name.trim()) // Only include allowances with names
          .map((a) => ({
            allowanceName: a.name.trim(),
            allowanceAmount: Number(a.amount) || 0,
            allowanceDescription: a.description?.trim() || "",
          }));
        // Don't add updated_by inside salary - it's already at root level
        // Note: Allowances are updated, not created, so no createdBy needed
      } else if (section === "documents") {
        payload.documents = (state.documents || [])
          .filter(d => d.url && d.url.trim()) // Only include documents with URLs
          .map((d) => ({
            metaData: {}, // UI doesn't collect metaData currently
            documentUrl: d.url.trim(),
          }));
        // Note: Documents are updated, not created, so no createdBy needed
        // updated_by is already set at root level
      } else if (section === "password") {
        payload.password = state.password.password || "";
        payload.updated_by = userId;
      }

      const res = await updateEmployeePartial(id, payload);
      return res;
    } catch (error) {
      return { success: false, message: "Unexpected error" };
    }
  },
}));
