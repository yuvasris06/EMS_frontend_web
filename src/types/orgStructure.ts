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
  managerId?: string | null; // ID of the manager (reports_to relationship)
  hierarchyLevel?: number | null; // Hierarchy level (0-7: Executive to Entry Level)
  employeeCode?: string;
  joiningDate?: string;
}

export interface OrgNode extends OrgEmployee {
  children: OrgNode[];
  level?: number; // Hierarchy level (0-7: Executive to Entry Level, lower = higher in hierarchy)
  subordinatesCount?: number; // Total count of direct reports
  nodeType?: 'department' | 'person'; // Type of node: department box or person card
  departmentId?: string; // Department ID for department nodes
  orgUnitId?: string; // Org unit ID for department nodes
}

export interface OrgStructureResponse {
  employees: OrgEmployee[];
  success: boolean;
  message?: string;
}
