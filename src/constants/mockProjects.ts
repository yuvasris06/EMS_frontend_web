export interface Project {
  id: string;
  name: string;
  team: string[];
  status: 'Done' | 'Pending';
}

export const projects: Project[] = [
  {
    id: 'EMP1001',
    name: 'Blackpoetry',
    team: ['👨‍💻', '👩‍💻', '👨‍💼', '👩‍💼'],
    status: 'Done',
  },
  {
    id: 'EMP1002',
    name: 'Cue Entertainment',
    team: ['👩‍💻', '👨‍💻', '👩‍💼'],
    status: 'Pending',
  },
  {
    id: 'EMP1003',
    name: 'Ulta Pulta',
    team: ['👨‍💻', '👩‍💼', '👨‍💼'],
    status: 'Done',
  },
  {
    id: 'EMP1004',
    name: 'Prepare4 MBA',
    team: ['👨‍💻', '👩‍💼'],
    status: 'Done',
  },
  {
    id: 'EMP1005',
    name: 'Indiamart',
    team: ['👨‍💼', '👩‍💻', '👩‍💼'],
    status: 'Pending',
  },
  {
    id: 'EMP1006',
    name: 'UI/UX',
    team: ['👩‍💻', '👨‍💼'],
    status: 'Done',
  },
  {
    id: 'EMP1007',
    name: 'Inventory Management',
    team: ['👩‍💻', '👨‍💼', '👩‍💼'],
    status: 'Pending',
  },
];
