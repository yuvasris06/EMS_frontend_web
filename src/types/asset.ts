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
  profilePic?: string | null; // Employee profile picture
}

// Extended interfaces for API responses with additional fields
export interface EmployeeBasicDetails {
  employeeId?: string;
  employeeCode?: string;
  name?: string;
  department?: string;
  email?: string;
  joiningDate?: string;
  profilePic?: string;
}

export interface AssetImageData {
  id?: string;
  documentUrl?: string;
  url?: string;
  metaData?: {
    fileName?: string;
    size?: number;
    type?: string;
    uploadedFrom?: string;
    [key: string]: unknown;
  };
}

export interface AllocationHistory {
  id: string;
  employee: string;
  department: string;
  assignedOn: string;
  returnedOn?: string | null;
  status: string;
  condition?: string | null;
  note?: string | null;
}

// Asset View API Response - includes all fields returned by backend
export interface AssetViewResponse {
  // Core asset fields
  id?: string;
  assetTag?: string;
  name?: string;
  modelName?: string;
  category?: string;
  assetType?: string;
  amount?: number;
  identificationName?: string;
  identificationType?: string;
  assignedTo?: string;
  maintainedBy?: string;
  assignedBy?: string;
  assignedFrom?: string;
  remarks?: string;
  status?: string;
  condition?: string;

  // Extended fields with names (backend may return both IDs and names)
  assignedToName?: string;
  maintainedByName?: string;
  assignedByName?: string;

  // Nested data structure (backend may wrap in 'data' property)
  data?: {
    assignedToName?: string;
    maintainedByName?: string;
    assignedByName?: string;
    [key: string]: unknown;
  };

  // Related data
  employeeBasicDetails?: EmployeeBasicDetails;
  images?: Array<AssetImageData | string>;
  allocationHistory?: AllocationHistory[];

  // Additional metadata
  [key: string]: unknown;
}

// Navigation state type for EditAssetPage
export interface AssetEditNavigationState {
  assetData?: AssetViewResponse;
}
