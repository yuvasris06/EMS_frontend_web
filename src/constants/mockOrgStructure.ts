export interface OrgPerson {
  id: string;
  name: string;
  role: string;
  avatar?: string;
  usersCount?: number;
  children?: OrgPerson[];
}

export interface OrgDepartmentMember {
  id: string;
  name: string;
  role: string;
  avatar?: string;
  children?: OrgDepartmentMember[];
}

export interface OrgDepartment {
  id: string;
  name: string;
  manager: OrgDepartmentMember;
  members?: OrgDepartmentMember[];
}

export interface OrgStructureData {
  leaders: OrgPerson[];
  departments: OrgDepartment[];
}

export const MOCK_ORG_STRUCTURE: OrgStructureData = {
  leaders: [
    {
      id: 'leader-1',
      name: 'Renjith & Radha',
      role: 'Founder (CEO)',
      avatar: '👫',
      usersCount: 1,
    },
    {
      id: 'leader-2',
      name: 'Chithambaram',
      role: 'Operational Manager',
      avatar: '🧑‍💼',
      usersCount: 1,
    },
    {
      id: 'leader-3',
      name: 'Ajith Kumar',
      role: 'Team Leader (TL)',
      avatar: '🧑‍🏫',
      usersCount: 6,
    },
  ],
  departments: [
    {
      id: 'marketing',
      name: 'Marketing',
      manager: {
        id: 'emp-1',
        name: 'Angelin',
        role: 'Marketing',
        avatar: '👩‍💼',
      },
    },
    {
      id: 'video-editor',
      name: 'Video Editor',
      manager: {
        id: 'emp-2',
        name: 'Arvind Swamy',
        role: 'Video Editor',
        avatar: '👨‍💻',
      },
    },
    {
      id: 'designer',
      name: 'Designer',
      manager: { id: 'emp-3', name: 'Gopika', role: 'Designer', avatar: '👩‍🎨' },
    },
    {
      id: 'hardware',
      name: 'Hardware',
      manager: {
        id: 'emp-4',
        name: 'Pradeepkumar',
        role: 'Hardware',
        avatar: '🧑‍🔧',
      },
    },
    {
      id: 'developing',
      name: 'Developing',
      manager: {
        id: 'emp-5',
        name: 'Santhosh Kumar',
        role: 'Senior Developer',
        avatar: '👨‍💻',
        children: [
          {
            id: 'emp-6',
            name: 'Ashadhini',
            role: 'Junior Developer',
            avatar: '👩‍💻',
          },
          {
            id: 'emp-7',
            name: 'Yuvasri',
            role: 'Junior Developer',
            avatar: '👩‍💻',
          },
        ],
      },
    },
  ],
};
