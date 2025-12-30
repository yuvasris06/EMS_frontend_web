import React from 'react';

export interface Column<T> {
  header: string;
  accessor: keyof T;
  render?: (_value: any, _row: T, _index: number) => React.ReactNode;
}

interface TableProps<T> {
  readonly columns: readonly Column<T>[];
  readonly data: readonly T[];
  readonly onRowClick?: (row: T) => void;
  readonly headerStyle?: React.CSSProperties;
  readonly rowStyle?: React.CSSProperties;
}

function CommonTable<T extends { id: React.Key }>({
  columns,
  data,
  onRowClick,
  headerStyle,
  rowStyle,
}: TableProps<T>) {
  return (
    <div
      style={{
        overflowY: 'auto',
        height: 'auto',
        borderRadius: 4,
        border: 'none',
        backgroundColor: '#fff',
        width: '100%',
        margin: 0,
        padding: 0,
      }}
    >
      <table
        style={{
          minWidth: 900,
          width: '100%',
          borderCollapse: 'collapse',
          fontFamily: 'Roboto, sans-serif',
        }}
      >
        <thead>
          <tr>
            {columns.map((col, colIndex) => (
              <th
                key={String(col.accessor)}
                style={{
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
                  padding: col.header === 'S.No' ? '14px 48px' : '14px 32px',
                  whiteSpace: 'nowrap',
                  textAlign: 'left',
                  position: 'sticky',
                  top: 0,
                  background: '#E6E3F5',
                  zIndex: 10,
                  verticalAlign: 'middle',

                  ...headerStyle,
                }}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, rowIndex) => (
            <tr
              key={`${row.id}-${rowIndex}`}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              style={{
                cursor: onRowClick ? 'pointer' : 'default',
                backgroundColor: '#fff',
                transition: 'background 0.2s',
                height: 48,
                ...rowStyle,
              }}
              onMouseEnter={e =>
                (e.currentTarget.style.backgroundColor = '#f5f5f5')
              }
              onMouseLeave={e =>
                (e.currentTarget.style.backgroundColor = '#fff')
              }
            >
              {columns.map((col, colIndex) => (
                <td
                  key={String(col.accessor)}
                  style={{
                    borderBottom:
                      rowIndex === data.length - 1 ? 'none' : '1px solid #eee',
                    borderLeft: colIndex === 0 ? '1px solid #ddd' : undefined,
                    borderRight:
                      colIndex === columns.length - 1
                        ? '1px solid #ddd'
                        : undefined,
                    padding: col.header === 'S.No' ? '14px 48px' : '14px 32px',
                    fontSize: '0.875rem',
                    color: '#444',
                    whiteSpace: 'nowrap',
                    verticalAlign: 'middle',
                  }}
                >
                  {col.render
                    ? col.render(row[col.accessor], row, rowIndex)
                    : (row[col.accessor] as any as React.ReactNode)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default CommonTable;
