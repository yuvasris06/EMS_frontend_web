import { useState, useCallback } from 'react';

import { RoleKey } from '../constants/roles';
import { validatePassword } from '../utils/passwordValidation';

export interface WorkspaceFormData {
  workspaceName: string;
  name: string;
  password: string;
  confirmPassword: string;
  role: RoleKey;
  logo: File | null;
  workspaceLogoUrl?: string;
}

export interface ValidationErrors {
  [key: string]: string | undefined;
}

export const useWorkspaceValidation = (initialForm: WorkspaceFormData) => {
  const [form, setForm] = useState<WorkspaceFormData>(initialForm);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const validateField = useCallback(
    (
      field: keyof WorkspaceFormData,
      value: string | RoleKey
    ): string | undefined => {
      switch (field) {
        case 'workspaceName':
          if (!value) return 'Workspace name is required';
          if ((value as string).length < 3)
            return 'Name must be at least 3 characters';
          if ((value as string).length > 50) return 'Name is too long';
          return undefined;
        case 'name':
          if (!value) return 'Name is required';
          if (!/^[A-Za-z ]+$/.test(value as string))
            return 'Name must contain only letters and spaces';
          return undefined;
        case 'password':
          return validatePassword(value as string);
        case 'confirmPassword':
          if (!value) return 'Please confirm your password';
          return value === form.password ? undefined : 'Passwords do not match';
        case 'role':
          return value ? undefined : 'Role is required';
        default:
          return undefined;
      }
    },
    [form.password]
  );

  const validate = useCallback((): boolean => {
    const tempErrors: ValidationErrors = {
      workspaceName: validateField('workspaceName', form.workspaceName),
      name: validateField('name', form.name),
      password: validateField('password', form.password),
      confirmPassword: validateField('confirmPassword', form.confirmPassword),
      role: validateField('role', form.role),
      logo: form.logo ? undefined : 'Logo is required',
    };
    setErrors(tempErrors);
    return Object.values(tempErrors).every(x => x === undefined);
  }, [form, validateField]);

  return {
    form,
    setForm,
    errors,
    setErrors,
    showPassword,
    setShowPassword,
    showConfirmPassword,
    setShowConfirmPassword,
    validateField,
    validate,
  };
};
