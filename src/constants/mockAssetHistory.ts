export interface AssetAllocationHistory {
  id: string;
  employee: string;
  department: string;
  assignedOn: string;
  returnedOn?: string;
  status: 'Active' | 'Returned';
  condition?: string;
  note?: string;
}

export const MOCK_ASSET_HISTORY: Record<string, AssetAllocationHistory[]> = {
  'AST-001': [
    {
      id: 'H-1001',
      employee: 'Priya Singh',
      department: 'Engineering',
      assignedOn: '2024-02-01',
      status: 'Active',
      condition: 'Excellent',
      note: 'Primary development machine',
    },
    {
      id: 'H-1000',
      employee: 'Rahul Batra',
      department: 'QA',
      assignedOn: '2023-08-10',
      returnedOn: '2024-01-22',
      status: 'Returned',
      condition: 'Good',
    },
  ],
  'AST-002': [
    {
      id: 'H-1020',
      employee: 'Karthik Iyer',
      department: 'Product Design',
      assignedOn: '2023-11-15',
      status: 'Active',
      condition: 'Excellent',
    },
  ],
  'AST-003': [
    {
      id: 'H-1033',
      employee: 'Inventory Pool',
      department: 'Admin',
      assignedOn: '2022-12-05',
      returnedOn: '2024-05-20',
      status: 'Returned',
      condition: 'Needs Attention',
      note: 'Awaiting upholstery repair',
    },
  ],
};

