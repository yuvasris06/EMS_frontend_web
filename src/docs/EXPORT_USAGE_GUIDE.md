# 🚀 Common Export Functionality - Usage Guide

## 📋 Overview

The common export functionality provides a **reusable export system** that can be used across different pages in the application. Each page can customize the export options, icons, and data handlers according to their specific needs.

## 🏗️ Architecture

### 1. **useExportDropdown Hook** (`hooks/useExportDropdown.ts`)

- Manages dropdown state (open/close)
- Handles option selection
- Executes export handlers

### 2. **ExportDropdown Component** (`components/Common/ExportDropdown.tsx`)

- Reusable UI component
- Configurable button styles
- Supports loading states

### 3. **Export Handlers** (`utils/exportHandlers.ts`)

- `exportToPDF()` - Generate PDF reports
- `exportToExcel()` - Generate Excel files
- `exportToCSV()` - Generate CSV files
- `exportToText()` - Generate text files

## 🎯 Basic Usage

### Step 1: Import Components

```typescript
import ExportDropdown from '../components/Common/ExportDropdown';
import {
  exportToCSV,
  exportToPDF,
  exportToExcel,
} from '../utils/exportHandlers';
```

### Step 2: Define Export Options

```typescript
const exportOptions = useMemo(() => [
  {
    key: 'pdf',
    label: 'PDF Report',
    icon: <PictureAsPdfIcon />,
    handler: () => handlePdfExport(),
  },
  {
    key: 'excel',
    label: 'Excel File',
    icon: <TableChartIcon />,
    handler: () => handleExcelExport(),
  },
  {
    key: 'csv',
    label: 'CSV Data',
    icon: <TableChartIcon />,
    handler: () => handleCsvExport(),
  },
], []);
```

### Step 3: Use the Component

```typescript
<ExportDropdown
  options={exportOptions}
  buttonText="Export"
  variant="contained"
  color="primary"
  size="medium"
/>
```

## 📄 Page-Specific Examples

### 1. Organization Structure Page

```typescript
const exportOptions = [
  {
    key: 'pdf',
    label: 'PDF Report',
    icon: <PictureAsPdfIcon />,
    handler: async () => {
      await exportToPDF({
        filename: 'organization-structure',
        title: 'Organization Structure Report',
        data: flattenedOrgData,
        customFields: {
          'Total Employees': totalEmployees,
          'Departments': departmentCount,
        },
      });
    },
  },
];
```

### 2. Employee List Page

```typescript
const exportOptions = [
  {
    key: 'employee-list',
    label: 'Employee List (Excel)',
    icon: <TableChartIcon />,
    handler: () => {
      exportToExcel({
        filename: 'employee-list',
        headers: ['Name', 'Email', 'Department', 'Designation'],
        data: employees,
      });
    },
  },
];
```

### 3. Payroll Page

```typescript
const exportOptions = [
  {
    key: 'payslips',
    label: 'Payslips (PDF)',
    icon: <PictureAsPdfIcon />,
    handler: async () => {
      await exportToPDF({
        filename: `payroll-${month}`,
        title: 'Payroll Report',
        data: payrollRecords,
        customFields: {
          'Pay Period': selectedMonth,
          'Total Payout': `₹${totalPayout}`,
        },
      });
    },
  },
];
```

## 🎨 Customization Options

### Button Variants

```typescript
<ExportDropdown
  variant="contained" // contained | outlined | text
  color="primary"     // primary | secondary | success | error
  size="small"        // small | medium | large
/>
```

### Custom Styling

```typescript
<ExportDropdown
  buttonText="Custom Export"
  loading={isExporting}
  disabled={!hasData}
/>
```

### Multiple Export Buttons

```typescript
// Quick export
<ExportDropdown
  options={quickExportOptions}
  buttonText="Quick Export"
  variant="outlined"
  size="small"
/>

// Detailed export
<ExportDropdown
  options={detailedExportOptions}
  buttonText="Detailed Export"
  variant="contained"
  size="medium"
/>
```

## 📊 Export Handler Examples

### PDF with Custom Fields

```typescript
await exportToPDF({
  filename: 'report',
  title: 'Custom Report',
  data: processedData,
  customFields: {
    'Generated Date': new Date().toLocaleDateString(),
    'Filter Applied': currentFilter,
    'Total Records': data.length,
  },
});
```

### Excel with Headers

```typescript
exportToExcel({
  filename: 'data-export',
  headers: ['Column 1', 'Column 2', 'Column 3'],
  data: mappedData,
});
```

### CSV Simple Export

```typescript
exportToCSV({
  filename: 'simple-export',
  headers: ['Name', 'Value'],
  data: transformedData,
});
```

## 🔧 Advanced Usage

### Conditional Export Options

```typescript
const exportOptions = useMemo(() => {
  const options = [
    {
      key: 'csv',
      label: 'CSV Export',
      icon: <TableChartIcon />,
      handler: () => handleCsvExport(),
    },
  ];

  // Add PDF option only if user has permission
  if (hasPermission('export_pdf')) {
    options.push({
      key: 'pdf',
      label: 'PDF Report',
      icon: <PictureAsPdfIcon />,
      handler: () => handlePdfExport(),
    });
  }

  return options;
}, [hasPermission]);
```

### Async Export Handlers

```typescript
const handleAsyncExport = async () => {
  try {
    setLoading(true);
    const data = await fetchExportData();
    const processedData = await processData(data);

    await exportToPDF({
      filename: 'async-report',
      title: 'Async Report',
      data: processedData,
    });

    showSuccessMessage('Export completed!');
  } catch (error) {
    showErrorMessage('Export failed!');
  } finally {
    setLoading(false);
  }
};
```

## 💡 Best Practices

### 1. **Use useMemo for Options**

```typescript
const exportOptions = useMemo(
  () => [
    // options here
  ],
  [dependencies]
);
```

### 2. **Handle Loading States**

```typescript
<ExportDropdown
  options={exportOptions}
  loading={isExporting}
  disabled={!hasData}
/>
```

### 3. **Provide User Feedback**

```typescript
const handleExport = async () => {
  try {
    await exportToPDF(config);
    showSuccessMessage('Export successful!');
  } catch (error) {
    showErrorMessage('Export failed!');
  }
};
```

### 4. **Filename Conventions**

```typescript
const filename = `${pageType}-${filter}-${date}`;
// Example: "employees-it-dept-2024-01-24"
```

## 🚀 Getting Started

1. **Copy the common files** to your project:
   - `hooks/useExportDropdown.ts`
   - `components/Common/ExportDropdown.tsx`
   - `utils/exportHandlers.ts`

2. **Install dependencies** (if not already installed):

   ```bash
   npm install jspdf
   npm install @types/jspdf
   ```

3. **Use in your page**:

   ```typescript
   import ExportDropdown from '../components/Common/ExportDropdown';

   // Define your options and use the component
   ```

## 🎉 Benefits

✅ **Reusable** - Use across all pages
✅ **Consistent** - Same look and feel everywhere
✅ **Flexible** - Customize per page needs
✅ **Maintainable** - Single place for export logic
✅ **Type Safe** - Full TypeScript support
✅ **Performance** - Optimized with memoization

---

This common export system makes it easy to add professional export functionality to any page with minimal code duplication!
