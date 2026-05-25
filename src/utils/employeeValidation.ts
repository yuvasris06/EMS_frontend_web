import { z } from 'zod';

import { employeeSchema } from '../components/Schema/employeeFormSchema';
import { EmployeeStep } from '../constants/employeeSteps';

/**
 * Validate a single section of the employee form
 * Returns validation errors without showing modals
 */
export function validateSection(
  section: EmployeeStep,
  data: unknown
): { isValid: boolean; errors: string[] } {
  try {
    const schema = employeeSchema.shape[section] as z.ZodTypeAny;
    schema.parse(data);
    return { isValid: true, errors: [] };
  } catch (err) {
    if (err instanceof z.ZodError) {
      return {
        isValid: false,
        errors: err.issues.map((e: z.ZodIssue) => e.message),
      };
    }
    return { isValid: false, errors: ['Validation failed'] };
  }
}

/**
 * Validate all sections of the employee form
 */
export function validateAllSections(
  sections: EmployeeStep[],
  formData: Record<string, unknown>
): {
  isValid: boolean;
  errors: string[];
} {
  const allErrors: string[] = [];

  sections.forEach(section => {
    const result = validateSection(section, formData[section]);
    if (!result.isValid) {
      allErrors.push(...result.errors);
    }
  });

  return {
    isValid: allErrors.length === 0,
    errors: allErrors,
  };
}
