/**
 * Common export handlers that can be used across different pages
 * Each handler can be customized with page-specific data and configurations
 */

export interface ExportConfig {
  filename?: string;
  title?: string;
  headers?: string[];
  data?: any[];
  customFields?: { [key: string]: any };
}

/**
 * Generate CSV file and trigger download
 */
export const exportToCSV = (config: ExportConfig) => {
  const { filename = 'export', headers = [], data = [] } = config;

  if (!data.length) {
    console.warn('No data to export');
    return;
  }

  // Generate CSV content
  const csvContent = [
    // Headers
    headers.join(','),
    // Data rows
    ...data.map(row =>
      headers
        .map(header => {
          const value = row[header] || '';
          // Escape quotes and wrap in quotes if contains comma
          return typeof value === 'string' &&
            (value.includes(',') || value.includes('"'))
            ? `"${value.replace(/"/g, '""')}"`
            : value;
        })
        .join(',')
    ),
  ].join('\n');

  // Create and download file
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * Generate PDF report using jsPDF
 */
export const exportToPDF = async (config: ExportConfig) => {
  const {
    filename = 'report',
    title = 'Report',
    data = [],
    customFields,
  } = config;

  try {
    const jsPDFModule = await import('jspdf');
    const jsPDF = jsPDFModule.default;

    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
    });

    let yPosition = 20;
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margins = { left: 15, right: 15, top: 15, bottom: 15 };
    const maxWidth = pageWidth - margins.left - margins.right;

    // Add title
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    const titleLines = doc.splitTextToSize(title, maxWidth);
    doc.text(titleLines, pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 15;

    // Add custom fields if provided
    if (customFields) {
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      
      Object.entries(customFields).forEach(([key, value]) => {
        if (yPosition > pageHeight - 30) {
          doc.addPage();
          yPosition = 20;
        }
        const text = `${key}: ${value}`;
        const lines = doc.splitTextToSize(text, maxWidth);
        doc.text(lines, margins.left, yPosition);
        yPosition += lines.length * 6 + 2;
      });
      
      yPosition += 8;
    }

    // Add data table
    if (data.length > 0) {
      // Select key columns for better readability
      const columnHeaders = ['Name', 'Role', 'Department', 'Email', 'Hierarchy Level'];
      const numColumns = columnHeaders.length;
      
      // Calculate column widths - distribute evenly
      const tableStartX = margins.left;
      const tableWidth = maxWidth;
      const columnWidth = tableWidth / numColumns;

      console.log(`Table Layout: startX=${tableStartX}, width=${tableWidth}, cols=${numColumns}, colWidth=${columnWidth}`);

      // Draw header row
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.setLineWidth(0.5);
      doc.setDrawColor(41, 128, 185);

      // Draw header cells
      for (let i = 0; i < numColumns; i++) {
        const header = columnHeaders[i];
        const cellX = tableStartX + i * columnWidth;
        
        console.log(`Drawing header ${i}: "${header}" at cellX=${cellX.toFixed(2)}, cellWidth=${columnWidth.toFixed(2)}`);
        
        // Set fill color for background
        doc.setFillColor(41, 128, 185);
        doc.rect(cellX, yPosition, columnWidth, 9, 'F');
        
        // Draw border with blue color
        doc.setDrawColor(41, 128, 185);
        doc.rect(cellX, yPosition, columnWidth, 9);
        
        // Set text color to white
        doc.setTextColor(255, 255, 255);
        
        // Draw text - centered in cell
        doc.text(
          header,
          cellX + columnWidth / 2,
          yPosition + 5.5,
          { align: 'center', baseline: 'middle' }
        );
      }

      yPosition += 10;

      // Draw data rows
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(0, 0, 0);

      let alternateRow = false;
      data.forEach((item) => {
        // Check if we need a new page
        if (yPosition > pageHeight - 20) {
          // Redraw header on new page
          doc.addPage();
          yPosition = 20;
          
          doc.setFontSize(9);
          doc.setFont('helvetica', 'bold');
          doc.setLineWidth(0.5);
          doc.setDrawColor(41, 128, 185);

          // Draw header cells
          for (let i = 0; i < numColumns; i++) {
            const header = columnHeaders[i];
            const cellX = tableStartX + i * columnWidth;
            
            // Set fill color for background
            doc.setFillColor(41, 128, 185);
            doc.rect(cellX, yPosition, columnWidth, 9, 'F');
            
            // Draw border with blue color
            doc.setDrawColor(41, 128, 185);
            doc.rect(cellX, yPosition, columnWidth, 9);
            
            // Set text color to white
            doc.setTextColor(255, 255, 255);
            
            // Draw text - centered in cell
            doc.text(
              header,
              cellX + columnWidth / 2,
              yPosition + 5.5,
              { align: 'center', baseline: 'middle' }
            );
          }

          yPosition += 10;
          doc.setFontSize(9);
          doc.setFont('helvetica', 'normal');
          doc.setTextColor(0, 0, 0);
          alternateRow = false;
        }

        // Draw row background
        if (alternateRow) {
          doc.setFillColor(245, 245, 245);
          doc.rect(tableStartX, yPosition - 3, tableWidth, 7, 'F');
        }

        // Draw row data - only for selected columns
        doc.setFontSize(9);
        doc.setTextColor(0, 0, 0);
        
        for (let i = 0; i < numColumns; i++) {
          const header = columnHeaders[i];
          const cellX = tableStartX + i * columnWidth;
          let value = item[header] || '-';
          
          // Add indentation for hierarchical levels
          if (header === 'Name' && typeof item.level === 'number') {
            const indent = '  '.repeat(item.level);
            value = `${indent}${value}`;
          }

          doc.text(
            String(value),
            cellX + 2,
            yPosition + 2,
            { maxWidth: columnWidth - 4 }
          );
        }

        yPosition += 7;
        alternateRow = !alternateRow;
      });
    }

    // Add footer with page numbers
    const pageCount = doc.internal.pages.length - 1;
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(128);
      
      // Page number
      doc.text(
        `Page ${i} of ${pageCount}`,
        pageWidth - 20,
        pageHeight - 10,
        { align: 'right' }
      );
      
      // Timestamp
      doc.text(
        `Generated on: ${new Date().toLocaleString()}`,
        margins.left,
        pageHeight - 10
      );
    }

    // Add metadata
    doc.setProperties({
      title: title,
      subject: 'Data Export',
      author: 'EMS System',
      creator: 'EMS System',
      keywords: 'organization,structure,export',
    });

    // Save the PDF
    doc.save(`${filename}.pdf`);
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw new Error('Failed to generate PDF. Please try again.');
  }
};

/**
 * Generate Excel file using simple CSV format (lightweight approach)
 * For true .xlsx files, use exportToExcelAdvanced
 */
export const exportToExcel = (config: ExportConfig) => {
  const { filename = 'export', headers = [], data = [] } = config;

  // Use CSV format but with .xls extension (Excel can open CSV)
  const csvContent = [
    headers.join('\t'), // Use tabs for better Excel compatibility
    ...data.map(row => headers.map(header => row[header] || '').join('\t')),
  ].join('\n');

  const blob = new Blob([csvContent], {
    type: 'application/vnd.ms-excel;charset=utf-8;',
  });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.xls`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * Advanced Excel export using xlsx library (optional - requires npm install xlsx)
 * This generates true .xlsx files with formatting
 * Falls back to simple Excel export if xlsx is not available
 */
export const exportToExcelAdvanced = async (config: ExportConfig) => {
  try {
    // Try to import xlsx dynamically
    const XLSX = await import('xlsx');
    const { filename = 'export', headers = [], data = [] } = config;

    // Create workbook and worksheet
    const wb = XLSX.utils.book_new();

    // Convert data to worksheet format
    const wsData = [
      headers, // Header row
      ...data.map(row => headers.map(header => row[header] || '')),
    ];

    const ws = XLSX.utils.aoa_to_sheet(wsData);

    // Set column widths
    const colWidths = headers.map(() => ({ width: 15 }));
    ws['!cols'] = colWidths;

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(wb, ws, 'Data');

    // Write file
    XLSX.writeFile(wb, `${filename}.xlsx`);
  } catch (error) {
    console.warn(
      'xlsx library not available, falling back to simple Excel export'
    );
    // Fallback to simple Excel export
    exportToExcel(config);
  }
};

/**
 * Generic text file export
 */
export const exportToText = (config: ExportConfig) => {
  const { filename = 'export', data = [], title } = config;

  let content = '';

  if (title) {
    content += `${title}\n`;
    content += '='.repeat(title.length) + '\n\n';
  }

  if (data.length > 0) {
    content += JSON.stringify(data, null, 2);
  }

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.txt`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
