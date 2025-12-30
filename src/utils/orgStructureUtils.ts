/**
 * Organization Structure Utility Functions
 * Handles conversion of flat employee list to hierarchical tree structure
 */

import { OrgEmployee, OrgNode } from '../types/orgStructure';

/**
 * Builds a hierarchical tree from a flat list of employees
 * @param employees - Flat list of employees with managerId references
 * @returns Root node of the organization tree (usually CEO)
 */
export function buildOrgTree(employees: OrgEmployee[]): OrgNode | null {
  if (!employees || employees.length === 0) {
    return null;
  }

  // Create a map for quick lookup
  const employeeMap = new Map<string, OrgNode>();

  // Initialize all nodes
  employees.forEach(emp => {
    employeeMap.set(emp.id, {
      ...emp,
      children: [],
      subordinatesCount: 0,
      level: 0,
    });
  });

  let root: OrgNode | null = null;

  // Build parent-child relationships
  employees.forEach(emp => {
    const node = employeeMap.get(emp.id)!;

    // If no manager, this is the root (CEO/top person)
    if (!emp.managerId || emp.managerId === null) {
      root = node;
    } else {
      // Add to parent's children
      const parent = employeeMap.get(emp.managerId);
      if (parent) {
        parent.children.push(node);
        parent.subordinatesCount = (parent.subordinatesCount || 0) + 1;
      } else {
        // If parent not found, treat as root
        console.warn(
          `Manager with ID ${emp.managerId} not found for employee ${emp.name}`
        );
        if (!root) {
          root = node;
        }
      }
    }
  });

  // Calculate levels recursively
  if (root) {
    calculateLevels(root, 0);
  }

  return root;
}

/**
 * Recursively calculate hierarchy levels
 */
function calculateLevels(node: OrgNode, level: number): void {
  node.level = level;
  node.children.forEach(child => calculateLevels(child, level + 1));
}

/**
 * Get all nodes at a specific level
 */
export function getNodesAtLevel(
  root: OrgNode | null,
  targetLevel: number
): OrgNode[] {
  if (!root) return [];

  const result: OrgNode[] = [];

  function traverse(node: OrgNode): void {
    if (node.level === targetLevel) {
      result.push(node);
    }
    node.children.forEach(child => traverse(child));
  }

  traverse(root);
  return result;
}

/**
 * Get total number of employees in the tree
 */
export function getTotalEmployees(root: OrgNode | null): number {
  if (!root) return 0;

  let count = 1; // Count current node
  root.children.forEach(child => {
    count += getTotalEmployees(child);
  });

  return count;
}

/**
 * Get maximum depth of the tree
 */
export function getTreeDepth(root: OrgNode | null): number {
  if (!root) return 0;
  if (root.children.length === 0) return 1;

  const childDepths = root.children.map(child => getTreeDepth(child));
  return 1 + Math.max(...childDepths);
}

/**
 * Search for a node by employee ID
 */
export function findNodeById(root: OrgNode | null, id: string): OrgNode | null {
  if (!root) return null;
  if (root.id === id) return root;

  for (const child of root.children) {
    const found = findNodeById(child, id);
    if (found) return found;
  }

  return null;
}

/**
 * Get all employees reporting to a specific manager
 */
export function getDirectReports(
  root: OrgNode | null,
  managerId: string
): OrgNode[] {
  const manager = findNodeById(root, managerId);
  return manager ? manager.children : [];
}
