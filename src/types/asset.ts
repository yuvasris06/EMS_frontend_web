export type AssetStatus = 'Active' | 'Inactive';

export interface AssetRecord {
  id: string;
  assetTag: string;
  name: string;
  modelName?: string;
  category: string;
  condition: string;
  assignedTo?: string;
  department?: string;
  assignedEmail?: string;
  employeeCode?: string;
  joiningDate?: string;
  status: AssetStatus;
  purchaseDate: string;
  warrantyEnd: string;
  location: string;
  lastAudit: string;
  value: number;
  image?: string;
  notes?: string;
  assetType?: string;
  remarks?: string;
  assignedFrom?: string;
  images?: string[];
  amount?: number;
  identificationName?: string;
  identificationType?: string;
  maintainedBy?: string;
  assignedBy?: string;
}

