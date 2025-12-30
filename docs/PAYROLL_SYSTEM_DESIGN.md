# Payroll System Design - Comprehensive Guide

## 📋 Table of Contents
1. [Overview](#overview)
2. [Data Models & Types](#data-models--types)
3. [Component Structure](#component-structure)
4. [Key Features](#key-features)
5. [Payroll Calculation Logic](#payroll-calculation-logic)
6. [Integration Points](#integration-points)
7. [UI/UX Design](#uiux-design)
8. [Implementation Steps](#implementation-steps)
9. [API Endpoints](#api-endpoints)

---

## 🎯 Overview

The Payroll System is a comprehensive module that handles employee salary processing, including:
- **Salary Calculation** (Basic + Allowances - Deductions)
- **Payroll Generation** (Monthly/Weekly/Bi-weekly cycles)
- **Payroll Approval Workflow**
- **Salary Slips Generation** (PDF)
- **Payroll History & Reports**
- **Tax Calculations** (if applicable)
- **Integration with Attendance & Deductions**

---

## 📊 Data Models & Types

### 1. Payroll Types (`src/types/payroll.ts`)

```typescript
// Payroll Period
export type PayrollPeriod = {
  id: string;
  month: number; // 1-12
  year: number;
  startDate: string; // ISO date
  endDate: string; // ISO date
  status: 'Draft' | 'Processing' | 'Approved' | 'Paid' | 'Cancelled';
  createdAt: string;
  updatedAt: string;
  approvedBy?: string;
  approvedAt?: string;
};

// Payroll Entry (Individual Employee)
export interface PayrollEntry {
  id: string;
  employeeId: string;
  employeeName: string;
  employeeCode: string;
  department: string;
  designation: string;
  
  // Period
  payrollPeriodId: string;
  month: number;
  year: number;
  
  // Earnings
  basicSalary: number;
  hra: number; // House Rent Allowance
  allowances: AllowanceItem[];
  totalAllowances: number;
  grossSalary: number;
  
  // Deductions
  deductions: DeductionItem[];
  totalDeductions: number;
  
  // Attendance-based
  workingDays: number;
  presentDays: number;
  absentDays: number;
  leaveDays: number;
  overtimeHours: number;
  overtimeAmount: number;
  
  // Final Calculations
  netSalary: number;
  taxDeduction?: number; // If applicable
  pfDeduction?: number; // Provident Fund
  esiDeduction?: number; // Employee State Insurance
  
  // Status
  status: 'Draft' | 'Approved' | 'Paid' | 'On Hold';
  paymentDate?: string;
  paymentMethod?: 'Bank Transfer' | 'Cash' | 'Cheque';
  transactionId?: string;
  
  // Metadata
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  notes?: string;
}

// Allowance Item
export interface AllowanceItem {
  id: string;
  name: string; // e.g., "Transport Allowance", "Medical Allowance"
  amount: number;
  type: 'Fixed' | 'Percentage'; // Fixed amount or % of basic
  isTaxable: boolean;
}

// Deduction Item
export interface DeductionItem {
  id: string;
  name: string; // e.g., "Late Coming", "Loan EMI", "Advance Salary"
  amount: number;
  type: 'Fixed' | 'Percentage';
  deductionId?: string; // Link to Deduction module
}

// Payroll Summary (for dashboard/reports)
export interface PayrollSummary {
  periodId: string;
  month: number;
  year: number;
  totalEmployees: number;
  totalGrossSalary: number;
  totalDeductions: number;
  totalNetSalary: number;
  status: PayrollPeriod['status'];
}

// Payroll Settings
export interface PayrollSettings {
  id: string;
  workspaceId: string;
  defaultPaymentCycle: 'Monthly' | 'Weekly' | 'Bi-weekly';
  payrollProcessingDay: number; // Day of month (1-28)
  autoApprove: boolean;
  requireApproval: boolean;
  taxEnabled: boolean;
  pfEnabled: boolean;
  esiEnabled: boolean;
  overtimeRate: number; // Per hour
  leaveDeductionEnabled: boolean;
}
```

---

## 🏗️ Component Structure

Following your existing pattern (`Pages/` and `Components/`):

```
src/components/Payroll/
├── Pages/
│   ├── PayrollPage.tsx              # Main payroll list page
│   ├── CreatePayrollPage.tsx        # Create new payroll period
│   ├── ViewPayrollPage.tsx          # View payroll details
│   └── PayrollHistoryPage.tsx       # Historical payrolls
│
├── Components/
│   ├── PayrollHeader.tsx            # Header with search, filters, actions
│   ├── PayrollList.tsx              # Table of payroll entries
│   ├── PayrollSummaryCard.tsx       # Summary cards (Total Gross, Net, etc.)
│   ├── PayrollEntryCard.tsx         # Individual employee payroll card
│   ├── PayrollCalculationModal.tsx  # Show calculation breakdown
│   ├── PayrollApprovalModal.tsx     # Approval workflow
│   ├── PayrollFilters.tsx           # Filter by period, status, department
│   └── SalarySlipPreview.tsx        # PDF preview of salary slip
│
└── Forms/
    ├── CreatePayrollForm.tsx         # Form to create payroll period
    └── PayrollSettingsForm.tsx      # Payroll configuration
```

---

## ✨ Key Features

### 1. **Payroll Generation**
- **Automatic Calculation**: Based on employee salary, attendance, and deductions
- **Bulk Processing**: Generate payroll for all employees or selected departments
- **Manual Override**: Allow manual adjustments to individual entries
- **Draft Mode**: Save as draft before final approval

### 2. **Payroll Calculation Logic**

```typescript
// Pseudo-code for calculation
function calculatePayroll(employee, period, attendance, deductions) {
  // 1. Get base salary components
  const basicSalary = employee.salary.baseSalary;
  const hra = employee.salary.hra || (basicSalary * 0.4); // Default 40% of basic
  
  // 2. Calculate allowances
  const allowances = employee.salary.allowances.reduce((sum, a) => {
    if (a.type === 'Fixed') return sum + a.amount;
    if (a.type === 'Percentage') return sum + (basicSalary * a.amount / 100);
    return sum;
  }, 0);
  
  // 3. Calculate attendance-based adjustments
  const workingDays = period.workingDays;
  const presentDays = attendance.presentDays;
  const leaveDays = attendance.leaveDays;
  const absentDays = workingDays - presentDays - leaveDays;
  
  // Pro-rated salary for absent days (if leave deduction enabled)
  const salaryPerDay = basicSalary / workingDays;
  const absentDeduction = settings.leaveDeductionEnabled 
    ? absentDays * salaryPerDay 
    : 0;
  
  // 4. Calculate overtime
  const overtimeAmount = attendance.overtimeHours * settings.overtimeRate;
  
  // 5. Calculate deductions
  const deductionAmount = deductions.reduce((sum, d) => sum + d.amount, 0);
  
  // 6. Calculate tax (if enabled)
  const taxableIncome = basicSalary + hra + allowances - absentDeduction;
  const taxDeduction = settings.taxEnabled 
    ? calculateTax(taxableIncome) 
    : 0;
  
  // 7. Calculate PF/ESI (if enabled)
  const pfDeduction = settings.pfEnabled ? (basicSalary * 0.12) : 0;
  const esiDeduction = settings.esiEnabled ? (grossSalary * 0.0075) : 0;
  
  // 8. Final calculations
  const grossSalary = basicSalary + hra + allowances + overtimeAmount - absentDeduction;
  const totalDeductions = deductionAmount + taxDeduction + pfDeduction + esiDeduction;
  const netSalary = grossSalary - totalDeductions;
  
  return {
    basicSalary,
    hra,
    allowances,
    totalAllowances: allowances,
    grossSalary,
    deductions: deductions,
    totalDeductions,
    netSalary,
    workingDays,
    presentDays,
    absentDays,
    leaveDays,
    overtimeHours: attendance.overtimeHours,
    overtimeAmount,
    taxDeduction,
    pfDeduction,
    esiDeduction
  };
}
```

### 3. **Payroll Approval Workflow**
```
Draft → Processing → Approved → Paid
         ↓
      On Hold (if issues)
```

- **Draft**: Initial creation, can be edited
- **Processing**: Calculation in progress
- **Approved**: Ready for payment, locked for editing
- **Paid**: Payment processed, final state
- **On Hold**: Issues detected, requires review

### 4. **Salary Slip Generation**
- **PDF Export**: Generate downloadable salary slips
- **Email Integration**: Send salary slips to employees
- **Bulk Export**: Export all salary slips for a period
- **Template Customization**: Customizable salary slip template

### 5. **Reports & Analytics**
- **Payroll Summary**: Total gross, deductions, net by period
- **Department-wise Breakdown**: Payroll by department
- **Employee History**: Historical payroll for an employee
- **Tax Reports**: Tax deductions summary
- **Cost Analysis**: Payroll cost trends

---

## 🔗 Integration Points

### 1. **Employee Module**
- Fetch employee salary details (`baseSalary`, `hra`, `allowances`)
- Get employee bank details for payment
- Link to employee profile

### 2. **Attendance Module**
- Fetch attendance data for the period
- Calculate working days, present days, absent days
- Get overtime hours

### 3. **Deductions Module**
- Fetch active deductions for employees
- Link deduction installments to payroll
- Mark deductions as paid when payroll is processed

### 4. **Masters Module**
- Department, Designation data
- Payment cycles, work locations

---

## 🎨 UI/UX Design

### Main Payroll Page (`PayrollPage.tsx`)

**Layout:**
```
┌─────────────────────────────────────────────────────────┐
│ Breadcrumbs: Home › Payroll                              │
│                                                           │
│ Payroll Management                    [Search] [Filter]   │
│                                           [Export] [Add]  │
├─────────────────────────────────────────────────────────┤
│                                                           │
│ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐     │
│ │  Total   │ │  Total   │ │  Total   │ │  Status  │     │
│ │  Gross   │ │Deductions│ │   Net    │ │          │     │
│ │ ₹X,XXX   │ │ ₹X,XXX   │ │ ₹X,XXX   │ │  Draft   │     │
│ └──────────┘ └──────────┘ └──────────┘ └──────────┘     │
│                                                           │
│ ┌─────────────────────────────────────────────────────┐ │
│ │ Period | Employee | Gross | Deductions | Net | Status│ │
│ ├─────────────────────────────────────────────────────┤ │
│ │ Jan 2025 | Ajith K | 50,000 | 5,000 | 45,000 | Paid │ │
│ │ Jan 2025 | Arvind  | 60,000 | 3,000 | 57,000 | Paid │ │
│ └─────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

### Key UI Components:

1. **Payroll Header** (Similar to `DeductionPage.tsx`)
   - Breadcrumbs
   - Title
   - Search bar (by employee name/ID)
   - Filters (Period, Status, Department)
   - Export dropdown (PDF, Excel)
   - "Generate Payroll" button

2. **Payroll List Table** (Similar to `DeductionList.tsx`)
   - Columns: Period, Employee, Department, Gross Salary, Deductions, Net Salary, Status, Actions
   - Row actions: View, Edit (if draft), Approve, Download Slip, Delete
   - Pagination
   - Status badges (Draft, Approved, Paid)

3. **Create Payroll Modal**
   - Select Period (Month/Year)
   - Select Employees (All / By Department / Individual)
   - Preview calculation
   - Generate button

4. **View Payroll Modal** (Detailed breakdown)
   - Employee info
   - Earnings breakdown (Basic, HRA, Allowances, Overtime)
   - Deductions breakdown (Deductions, Tax, PF, ESI)
   - Attendance summary
   - Net salary
   - Download slip button

---

## 🚀 Implementation Steps

### Phase 1: Setup & Types
1. ✅ Create `src/types/payroll.ts` with all interfaces
2. ✅ Create `src/services/payrollService.ts` with mock API
3. ✅ Create `src/store/usePayrollStore.ts` (Zustand store)

### Phase 2: Main Page
1. ✅ Create `PayrollPage.tsx` (main page)
2. ✅ Create `PayrollHeader.tsx` (header component)
3. ✅ Create `PayrollList.tsx` (table component)
4. ✅ Add route in `AppRouter.tsx`

### Phase 3: Payroll Generation
1. ✅ Create `CreatePayrollForm.tsx`
2. ✅ Implement calculation logic
3. ✅ Create `PayrollCalculationModal.tsx` (show breakdown)

### Phase 4: View & Edit
1. ✅ Create `ViewPayrollModal.tsx`
2. ✅ Create `PayrollEntryCard.tsx` (detailed view)
3. ✅ Implement edit functionality (for draft only)

### Phase 5: Approval & Payment
1. ✅ Create `PayrollApprovalModal.tsx`
2. ✅ Implement approval workflow
3. ✅ Add payment status tracking

### Phase 6: Salary Slip
1. ✅ Create `SalarySlipPreview.tsx`
2. ✅ Implement PDF generation (using `jspdf` or `react-pdf`)
3. ✅ Add email functionality (optional)

### Phase 7: Reports & Settings
1. ✅ Create `PayrollSummaryCard.tsx`
2. ✅ Create `PayrollHistoryPage.tsx`
3. ✅ Create `PayrollSettingsForm.tsx`

---

## 🔌 API Endpoints

```typescript
// src/constants/api.ts - Add to API_ENDPOINTS
PAYROLL: {
  LIST: '/api/v1/payroll/list',
  CREATE: '/api/v1/payroll/create',
  VIEW: (id: string) => `/api/v1/payroll/${id}`,
  UPDATE: (id: string) => `/api/v1/payroll/${id}`,
  DELETE: (id: string) => `/api/v1/payroll/${id}`,
  APPROVE: (id: string) => `/api/v1/payroll/${id}/approve`,
  PROCESS: (id: string) => `/api/v1/payroll/${id}/process`,
  GENERATE: '/api/v1/payroll/generate',
  SLIP: (id: string) => `/api/v1/payroll/${id}/slip`,
  SUMMARY: '/api/v1/payroll/summary',
  SETTINGS: '/api/v1/payroll/settings',
  HISTORY: (employeeId: string) => `/api/v1/payroll/history/${employeeId}`,
}
```

---

## 📝 Example Mock Data

```typescript
// src/constants/mockPayroll.ts
export const MOCK_PAYROLL_ENTRIES: PayrollEntry[] = [
  {
    id: 'PR-2025-01-001',
    employeeId: 'EMP1001',
    employeeName: 'Ajith Kumar',
    employeeCode: 'EMP1001',
    department: 'Development',
    designation: 'Senior Developer',
    payrollPeriodId: 'PRD-2025-01',
    month: 1,
    year: 2025,
    basicSalary: 40000,
    hra: 16000,
    allowances: [
      { id: '1', name: 'Transport', amount: 2000, type: 'Fixed', isTaxable: true },
      { id: '2', name: 'Medical', amount: 1500, type: 'Fixed', isTaxable: false }
    ],
    totalAllowances: 3500,
    grossSalary: 59500,
    deductions: [
      { id: '1', name: 'Late Coming', amount: 1000, type: 'Fixed', deductionId: 'D-001' }
    ],
    totalDeductions: 1000,
    workingDays: 22,
    presentDays: 20,
    absentDays: 0,
    leaveDays: 2,
    overtimeHours: 5,
    overtimeAmount: 1000,
    netSalary: 58500,
    status: 'Paid',
    paymentDate: '2025-01-31',
    paymentMethod: 'Bank Transfer',
    createdAt: '2025-01-25T00:00:00Z',
    updatedAt: '2025-01-31T00:00:00Z',
    createdBy: 'admin'
  }
];
```

---

## 🎯 Best Practices

1. **Data Validation**: Validate all calculations before saving
2. **Audit Trail**: Log all changes to payroll entries
3. **Permissions**: Only authorized users can approve/pay
4. **Locking**: Lock payroll entries after approval
5. **Error Handling**: Handle calculation errors gracefully
6. **Performance**: Use pagination for large employee lists
7. **Caching**: Cache employee salary data for faster calculations
8. **Notifications**: Notify employees when payroll is processed

---

## 🔐 Security Considerations

1. **Role-based Access**: 
   - HR: Can create/edit payroll
   - Finance: Can approve/pay
   - Employee: Can only view their own payroll
   
2. **Data Encryption**: Encrypt sensitive salary data
3. **Audit Logs**: Track all payroll modifications
4. **Approval Workflow**: Require multiple approvals for large amounts

---

## 📚 Next Steps

1. Start with **Phase 1** (Types & Services)
2. Build **Phase 2** (Main Page) to see the UI
3. Implement **Phase 3** (Calculation Logic) - most critical
4. Add remaining features incrementally

Would you like me to start implementing any specific phase?

