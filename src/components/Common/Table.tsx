import React from 'react';

export interface Column<T> {
  header: string;
  accessor: keyof T;
  minWidth?: number | string;
  align?: 'left' | 'right' | 'center';
  headerCellStyle?: React.CSSProperties;
  cellStyle?: React.CSSProperties;
  render?: (_value: any, _row: T, _index: number) => React.ReactNode;
  onHeaderClick?: () => void;
}

interface TableProps<T> {
  readonly columns: readonly Column<T>[];
  readonly data: readonly T[];
  readonly onRowClick?: (row: T) => void;
  readonly headerStyle?: React.CSSProperties;
  readonly rowStyle?: React.CSSProperties;
  readonly containerStyle?: React.CSSProperties;
  readonly tableStyle?: React.CSSProperties;
  readonly getRowStyle?: (row: T, index: number) => React.CSSProperties;
  readonly rowHoverColor?: string;
  readonly stickyHeader?: boolean;
}

function CommonTable<T extends { id: React.Key }>({
  columns,
  data,
  onRowClick,
  headerStyle,
  rowStyle,
  containerStyle,
  tableStyle,
  getRowStyle,
  rowHoverColor,
  stickyHeader = true,
}: TableProps<T>) {
  const mergedContainerStyle: React.CSSProperties = {
    overflowX: 'auto',
    overflowY: 'auto',
    height: 'auto',
    borderRadius: 4,
    border: 'none',
    backgroundColor: '#fff',
    width: '100%',
    maxWidth: '100%',
    margin: 0,
    padding: 0,
    ...containerStyle,
  };

  const mergedTableStyle: React.CSSProperties = {
    minWidth: 900,
    width: '100%',
    borderCollapse: 'collapse',
    fontFamily: 'Roboto, sans-serif',
    ...tableStyle,
  };

  return (
    <div style={mergedContainerStyle}>
      <table style={mergedTableStyle}>
        <thead>
          <tr>
            {columns.map((col, colIndex) => {
              const baseHeaderCellStyle: React.CSSProperties = {
                fontWeight: 600,
                fontSize: '0.9rem',
                color: '#1A165B',
                borderTop: '1px solid #ccc',
                borderBottom: '1px solid #ccc',
                borderLeft: colIndex === 0 ? '1px solid #ddd' : undefined,
                borderRight:
                  colIndex === columns.length - 1
                    ? '1px solid #ddd'
                    : undefined,
                padding: col.header === 'S.No' ? '12px 28px' : '12px 24px',
                whiteSpace: 'nowrap',
                textAlign: col.align ?? 'left',
                position: stickyHeader ? 'sticky' : 'static',
                top: stickyHeader ? 0 : undefined,
                background: '#E6E3F5',
                zIndex: stickyHeader ? 10 : undefined,
                verticalAlign: 'middle',
                minWidth: col.minWidth,
                cursor: col.onHeaderClick ? 'pointer' : 'default',
                ...headerStyle,
                ...col.headerCellStyle,
              };

              return (
                <th
                  key={colIndex}
                  style={baseHeaderCellStyle}
                  onClick={col.onHeaderClick}
                >
                  {col.header}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {data.map((row, rowIndex) => {
            const computedRowStyle: React.CSSProperties = {
              cursor: onRowClick ? 'pointer' : 'default',
              backgroundColor: '#fff',
              transition: 'background 0.2s',
              height: 48,
              ...rowStyle,
              ...(getRowStyle ? getRowStyle(row, rowIndex) : {}),
            };
            const baseBackground = computedRowStyle.backgroundColor ?? '#fff';
            const hoverBackground = rowHoverColor ?? '#f5f5f5';

            return (
              <tr
                key={`${row.id}-${rowIndex}`}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                style={computedRowStyle}
                onMouseEnter={e =>
                  (e.currentTarget.style.backgroundColor = hoverBackground)
                }
                onMouseLeave={e =>
                  (e.currentTarget.style.backgroundColor = baseBackground)
                }
              >
                {columns.map((col, colIndex) => {
                  const baseCellStyle: React.CSSProperties = {
                    borderBottom:
                      rowIndex === data.length - 1 ? 'none' : '1px solid #eee',
                    borderLeft: colIndex === 0 ? '1px solid #ddd' : undefined,
                    borderRight:
                      colIndex === columns.length - 1
                        ? '1px solid #ddd'
                        : undefined,
                    padding: col.header === 'S.No' ? '12px 28px' : '12px 24px',
                    fontSize: '0.875rem',
                    color: '#444',
                    whiteSpace: 'nowrap',
                    verticalAlign: 'middle',
                    textAlign: col.align ?? 'left',
                    minWidth: col.minWidth,
                    ...col.cellStyle,
                  };

                  return (
                    <td key={colIndex} style={baseCellStyle}>
                      {col.render
                        ? col.render(row[col.accessor], row, rowIndex)
                        : (row[col.accessor] as any as React.ReactNode)}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default CommonTable;
