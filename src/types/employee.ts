export interface Employee {
  id: string;
  department: string;
  email: string;
  phone: string;
  joiningDate: string;
  status: 'Active' | 'Inactive';
  isSuspended: boolean;
}

export interface PersonalInfo {
  employeeId: string;
  fullName: string;
  name?: string; // optional if using fullName
  email: string;
  gender: string; // keep string to match Select values
  dob: string;
  nationality: string;
  bloodGroup: string;
  maritalStatus: string;
  religion: string;
  mobile: string;
  emergency?: string;
  permanentAddress: string;
  currentAddress: string;
  pincode: string | number;
  bankName: string;
  branchName: string;
  accountNo: string;
  ifsc: string;
  profilePic?: string; 
}


export interface DocumentInfo {
  name: string;
  url: string;
}