export type PersonalInfo = {
  employeeId: string;
  fullName: string;
  gender: string;
  dob: string;
  nationality: string;
  bloodGroup: string;
  maritalStatus: string;
  religion: string;
  mobile: string;
  emergency: string;
  permanentAddress: string;
  currentAddress: string;
  pincode: string;
  bankName: string;
  branchName: string;
  accountNo: string;
  ifsc: string;
};

export type WorkInfo = {
  department: string;
  designation: string;
  role: string;
  workMail: string;
  workLocation: string;
  shift: string;
  joiningDate: string;
  workType: string;
};

export type SalaryInfo = {
  paymentCycle: string;
  basicSalary: string;
  probationStart: string;
  probationEnd: string;
  hra: string;
  allowances: { name: string; amount: string; description: string }[];
};

// ✅ FIX 1: Match expected type
export type DocumentInfo = { name: string; url: string }[];

export type PasswordInfo = {
  password: string;
  confirmPassword: string;
};

export type EmployeeFormData = {
  personal: PersonalInfo;
  work: WorkInfo;
  salary: SalaryInfo;
  documents: DocumentInfo;
  password: PasswordInfo;
};

// ✅ FIX 4: Add try/catch
export async function getEmployeeById(id: string): Promise<EmployeeFormData> {
  try {
    // Simulate network latency
    await new Promise(r => setTimeout(r, 150));

    return {
      personal: {
        employeeId: id,
        fullName: 'John Doe',
        gender: 'Male',
        dob: '1995-05-15',
        nationality: 'Indian',
        bloodGroup: 'O+',
        maritalStatus: 'Single',
        religion: 'Hindu',
        mobile: '9876543210',
        emergency: '9876543210',
        permanentAddress: '123, MG Road, Bengaluru',
        currentAddress: '123, MG Road, Bengaluru',
        pincode: '560001',
        bankName: 'HDFC Bank',
        branchName: 'MG Road',
        accountNo: '1234567890',
        ifsc: 'HDFC0123456',
      },
      work: {
        department: 'Engineering',
        designation: 'Developer',
        role: 'Employee',
        workMail: 'john.doe@example.com',
        workLocation: 'Bengaluru',
        shift: 'Morning',
        joiningDate: '2023-01-10',
        workType: 'Full Time',
      },
      salary: {
        paymentCycle: 'monthly',
        basicSalary: '80000',
        probationStart: '2023-01-10',
        probationEnd: '2023-04-10',
        hra: '12000',
        allowances: [
          { name: 'Internet', amount: '1000', description: 'Home internet' },
        ],
      },
      // Return correct shape
      documents: [
        { name: 'Aadhar', url: '1234-5678-9012' },
        { name: 'PAN', url: 'ABCDE1234F' },
      ],
      password: {
        password: '',
        confirmPassword: '',
      },
    };
  } catch (error) {
    console.error('Failed to fetch employee:', error);
    throw new Error('Unable to fetch employee data');
  }
}
