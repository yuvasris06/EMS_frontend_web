export interface Employee {
  id: string;
  department: string;
  email: string;
  phone: string;
  joiningDate: string;
  status: 'Active' | 'Inactive';
  isSuspended: boolean;
}
