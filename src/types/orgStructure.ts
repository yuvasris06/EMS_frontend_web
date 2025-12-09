/**
 * Organization Structure Types
 * Defines the hierarchical structure for the org chart
 */

export interface OrgEmployee {
  id: string;
  name: string;
  role: string;
  email: string;
  department?: string;
  designation?: string;
  profilePic?: string;
  managerId?: string | null; // ID of the manager (null for top-level/CEO)
  employeeCode?: string;
  joiningDate?: string;
}

export interface OrgNode extends OrgEmployee {
  children: OrgNode[];
  level?: number; // Hierarchy level (0 = CEO, 1 = Direct reports, etc.)
  subordinatesCount?: number; // Total count of direct reports
  nodeType?: 'department' | 'person'; // Type of node: department box or person card
  departmentId?: string; // Department ID for department nodes
}

export interface OrgStructureResponse {
  employees: OrgEmployee[];
  success: boolean;
  message?: string;
}

