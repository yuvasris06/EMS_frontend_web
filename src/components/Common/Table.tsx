import React from 'react';

export interface Column<T> {
  header: string;
  accessor: keyof T;
  render?: (_value: any, _row: T) => React.ReactNode;
}

interface TableProps<T> {
  readonly columns: readonly Column<T>[];
  readonly data: readonly T[];
  readonly onRowClick?: (row: T) => void;
}

function CommonTable<T extends { id: React.Key }>({
  columns,
  data,
  onRowClick,
}: TableProps<T>) {
  return (
    <div
      style={{
        overflow: 'auto',
        maxHeight: 'calc(100vh - 250px)',
        borderRadius: 8,
        boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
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
          <tr style={{ backgroundColor: '#F0F2F5' }}>
            {columns.map(col => (
              <th
                key={String(col.accessor)}
                style={{
                  fontWeight: 600,
                  fontSize: '0.875rem',
                  color: '#333',
                  padding: '12px 16px',
                  borderBottom: '1px solid #ccc',
                  whiteSpace: 'nowrap',
                  textAlign: 'left',
                  position: 'sticky',
                  top: 0,
                  background: '#D4D2ED',
                  zIndex: 1,
                }}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map(row => (
            <tr
              key={row.id}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              style={{
                cursor: onRowClick ? 'pointer' : 'default',
                backgroundColor: '#fff',
                transition: 'background 0.2s',
              }}
              onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#f9f9f9')}
              onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#fff')}
            >
              {columns.map(col => (
                <td
                  key={String(col.accessor)}
                  style={{
                    padding: '12px 16px',
                    fontSize: '0.875rem',
                    color: '#444',
                    borderBottom: '1px solid #eee',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {col.render
                    ? col.render(row[col.accessor], row)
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
