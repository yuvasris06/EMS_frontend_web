# Payslip Template Architecture - Refactoring Plan

## Current Issues
- Scattered conditional checks (`model.design === 'modern'`) throughout the code
- Hard to maintain and extend
- Difficult to add Template 4
- Code duplication

## Proposed Solution: Template Pattern with Component Separation

### 1. **Create Template-Specific Components**

```
src/components/Settings/sections/payslipTemplates/
├── PayslipTemplateBase.tsx          # Base wrapper with common elements
├── template1/
│   ├── Template1EmployeeSummary.tsx
│   ├── Template1Tables.tsx
│   └── Template1NetPay.tsx
├── template2/
│   ├── Template2EmployeeSummary.tsx
│   ├── Template2Tables.tsx
│   └── Template2NetPay.tsx
├── template3/
│   ├── Template3EmployeeSummary.tsx
│   ├── Template3Tables.tsx
│   └── Template3NetPay.tsx
└── template4/
    ├── Template4EmployeeSummary.tsx
    ├── Template4Tables.tsx
    └── Template4NetPay.tsx
```

### 2. **Template Configuration Interface**

```typescript
interface TemplateConfig {
  // Colors
  headerBgColor: string;
  tableHeaderBgColor: string;
  netPayBgColor: string;
  
  // Layout
  employeeSummaryLayout: 'two-column' | 'grid' | 'list';
  showEmployeeNetPayBox: boolean;
  employeeNetPayBoxColor: string;
  
  // Styling
  tableBorders: 'full' | 'horizontal-only';
  summaryTitleColor: string;
  colonFormat: 'single' | 'double';
  
  // Content
  reimbursementItems: string[];
  netPayLayout: 'simple' | 'formula' | 'detailed';
}
```

### 3. **Template Registry Pattern**

```typescript
// templates/templateRegistry.ts
export const TEMPLATE_CONFIGS: Record<PayslipDesignType, TemplateConfig> = {
  classic: {
    headerBgColor: '#F9FAFB',
    tableHeaderBgColor: '#F9FAFB',
    netPayBgColor: '#F3F4F6',
    employeeSummaryLayout: 'two-column',
    showEmployeeNetPayBox: false,
    tableBorders: 'full',
    summaryTitleColor: '#000',
    colonFormat: 'single',
    reimbursementItems: ['Fuel Reimbursement', 'Driver Reimbursement'],
    netPayLayout: 'detailed',
  },
  modern: {
    headerBgColor: '#F9FAFB',
    tableHeaderBgColor: '#E0F2F1',
    netPayBgColor: '#E0F2F1',
    employeeSummaryLayout: 'two-column-with-box',
    showEmployeeNetPayBox: true,
    employeeNetPayBoxColor: '#10B981',
    tableBorders: 'horizontal-only',
    summaryTitleColor: '#000',
    colonFormat: 'single',
    reimbursementItems: ['Fuel Reimbursement', 'Driver Reimbursement'],
    netPayLayout: 'simple',
  },
  dark: {
    headerBgColor: '#F9FAFB',
    tableHeaderBgColor: '#E0F2F1',
    netPayBgColor: '#E0F2F1',
    employeeSummaryLayout: 'two-column-with-box',
    showEmployeeNetPayBox: true,
    employeeNetPayBoxColor: '#000',
    tableBorders: 'horizontal-only',
    summaryTitleColor: '#60A5FA',
    colonFormat: 'double',
    reimbursementItems: ['Medical Reimbursement', 'Travel Allowance'],
    netPayLayout: 'simple',
  },
  geometric: {
    // Template 4 configuration
    headerBgColor: '#F9FAFB',
    tableHeaderBgColor: '#E0F2F1',
    netPayBgColor: '#E0F2F1',
    employeeSummaryLayout: 'grid',
    showEmployeeNetPayBox: false,
    tableBorders: 'horizontal-only',
    summaryTitleColor: '#1A165B',
    colonFormat: 'single',
    reimbursementItems: ['Fuel Reimbursement', 'Driver Reimbursement'],
    netPayLayout: 'formula',
  },
};
```

### 4. **Main Component Structure**

```typescript
const PayslipContent: React.FC<{ model: PayslipModel; isPreview?: boolean }> = ({
  model,
  isPreview = false,
}) => {
  const config = TEMPLATE_CONFIGS[model.design];
  const scale = isPreview ? 0.35 : 1;
  
  return (
    <PayslipTemplateBase scale={scale} isPreview={isPreview}>
      {/* Company Header - Common for all */}
      <CompanyHeader />
      
      {/* Payslip Title - Common */}
      <PayslipTitle />
      
      {/* Employee Summary - Template Specific */}
      {renderEmployeeSummary(model, config, scale)}
      
      {/* Pay Period - Conditional */}
      {config.showPayPeriodHeader && <PayPeriodHeader />}
      
      {/* Tables - Template Specific */}
      {renderTables(model, config, scale)}
      
      {/* Net Pay - Template Specific */}
      {renderNetPay(model, config, scale)}
    </PayslipTemplateBase>
  );
};
```

### 5. **Renderer Functions**

```typescript
const renderEmployeeSummary = (
  model: PayslipModel,
  config: TemplateConfig,
  scale: number
) => {
  switch (model.design) {
    case 'classic':
      return <Template1EmployeeSummary config={config} scale={scale} />;
    case 'modern':
      return <Template2EmployeeSummary config={config} scale={scale} />;
    case 'dark':
      return <Template3EmployeeSummary config={config} scale={scale} />;
    case 'geometric':
      return <Template4EmployeeSummary config={config} scale={scale} />;
    default:
      return <Template1EmployeeSummary config={config} scale={scale} />;
  }
};
```

### 6. **Shared Components**

```typescript
// components/shared/
├── CompanyHeader.tsx
├── PayslipTitle.tsx
├── PayPeriodHeader.tsx
├── EarningsTable.tsx
├── DeductionsTable.tsx
└── ReimbursementsTable.tsx
```

### 7. **Benefits of This Approach**

✅ **Maintainability**: Each template is isolated
✅ **Scalability**: Easy to add Template 4, 5, etc.
✅ **Testability**: Each component can be tested independently
✅ **Reusability**: Shared components reduce duplication
✅ **Configuration-Driven**: Template behavior controlled by config
✅ **Type Safety**: TypeScript ensures correct usage

### 8. **Implementation Steps**

1. **Step 1**: Create template configuration file
2. **Step 2**: Extract shared components (CompanyHeader, Tables, etc.)
3. **Step 3**: Create template-specific components for Template 1
4. **Step 4**: Refactor Template 2 to use new structure
5. **Step 5**: Refactor Template 3 to use new structure
6. **Step 6**: Implement Template 4 using the same pattern
7. **Step 7**: Update main PayslipContent to use renderer functions

### 9. **Example: Template 2 Employee Summary**

```typescript
// template2/Template2EmployeeSummary.tsx
export const Template2EmployeeSummary: React.FC<{
  config: TemplateConfig;
  scale: number;
}> = ({ config, scale }) => {
  const fontSize = (size: number) => size * scale;
  const padding = (size: number) => size * scale;

  return (
    <Box sx={{ /* Template 2 specific styling */ }}>
      <Typography sx={{ color: config.summaryTitleColor }}>
        EMPLOYEE PAY SUMMARY
      </Typography>
      {/* Template 2 layout */}
      <Box sx={{ display: 'flex', gap: padding(2) }}>
        {/* Employee details */}
        <EmployeeDetails colonFormat={config.colonFormat} />
        {/* Net Pay Box */}
        {config.showEmployeeNetPayBox && (
          <EmployeeNetPayBox color={config.employeeNetPayBoxColor} />
        )}
      </Box>
    </Box>
  );
};
```

### 10. **Migration Strategy**

- Keep existing code working
- Gradually refactor one template at a time
- Test each template after refactoring
- Once all templates are refactored, remove old code

