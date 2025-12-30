import { z } from 'zod';

// Personal Info Schema
export const personalSchema = z.object({
  employeeId: z.string().min(1, 'Employee ID is required'),
  name: z
    .string()
    .min(1, 'Full name is required')
    .regex(
      /^[A-Z\s]+$/,
      'Name must be in capital letters and contain only letters'
    )
    .transform(val => val.toUpperCase()),
  email: z.string().email('Enter a valid email address'),
  gender: z.string().min(1, 'Gender is required'),
  dob: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (YYYY-MM-DD)'),
  nationality: z.string().min(1, 'Nationality is required'),
  bloodGroup: z.string().default(''),
  maritalStatus: z.string().default(''),
  religion: z.string().default(''),
  mobile: z.string().regex(/^[0-9]{10}$/, 'Mobile number must be 10 digits'),
  emergency: z.string().default(''),
  permanentAddress: z.string().min(1, 'Permanent address is required'),
  currentAddress: z.string().min(1, 'Current address is required'),
  pincode: z.string().regex(/^[0-9]{6}$/, 'Pincode must be 6 digits'),
  bankName: z.string().min(1, 'Bank name is required'),
  branchName: z.string().min(1, 'Branch name is required'),
  accountNo: z
    .string()
    .min(8, 'Account number is too short')
    .max(20, 'Account number is too long'),
  ifsc: z.string().regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, 'Invalid IFSC code'),
  profilePic: z.string().optional().default(''),
});

// Work Info Schema
export const workInfoSchema = z.object({
  department: z.string().nonempty('Department is required'),
  designation: z.string().nonempty('Designation is required'),
  role: z.string().nonempty('Role is required'),
  workLocation: z.string().nonempty('Work location is required'),
  shift: z.string().nonempty('Shift is required'),
  joiningDate: z.string().nonempty('Joining date is required'),
  workType: z.string().nonempty('Work type is required'),
});

// Salary Info Schema
export const salarySchema = z.object({
  paymentCycle: z.string().min(1, 'Payment cycle is required'),
  basicSalary: z.string().regex(/^\d+$/, 'Salary must be numeric'),
  probationStart: z.string().optional().default(''),
  probationEnd: z.string().optional().default(''),
  hra: z.string().optional().default(''),
  allowances: z
    .array(
      z.object({
        name: z.string().min(1, 'Allowance name required'),
        amount: z.string().regex(/^\d+$/, 'Amount must be numeric'),
        description: z.string().optional(),
      })
    )
    .default([]),
});

// Documents Schema
export const documentsSchema = z
  .array(
    z.object({
      name: z.string().min(1, 'Document name required'),
      url: z.string().url('Invalid file URL'),
    })
  )
  .default([]);

// Password Schema
export const passwordSchema = z
  .object({
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters long')
      .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
      .regex(/[a-z]/, 'Must contain at least one lowercase letter')
      .regex(/\d/, 'Must contain at least one number')
      .regex(/[@$!%*?&#+]/, 'Must contain at least one special character'),
    confirmPassword: z.string(),
  })
  .refine(data => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

// Combined Schema
export const employeeSchema = z.object({
  personal: personalSchema,
  work: workInfoSchema,
  salary: salarySchema,
  documents: documentsSchema,
  password: passwordSchema,
});
