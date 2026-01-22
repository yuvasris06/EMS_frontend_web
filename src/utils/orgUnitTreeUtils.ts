/**
 * Organization Unit Tree Utility Functions
 * Formats flat org units list into hierarchical tree structure for dropdowns
 */

export interface OrgUnitForDropdown {
  id: string;
  name: string;
  description?: string | null;
  parent_org_unit_id?: string | null;
  level: number; // Depth in hierarchy (0 = root)
  displayLabel: string; // Formatted label with indentation
}

/**
 * Builds a hierarchical tree structure from flat org units list
 * @param orgUnits - Flat list of org units
 * @returns Tree structure with parent-child relationships
 */
function buildOrgUnitTree(orgUnits: any[]): Map<string, OrgUnitForDropdown[]> {
  const tree = new Map<string, OrgUnitForDropdown[]>();
  const unitMap = new Map<string, OrgUnitForDropdown>();

  // First pass: Create map of all units
  orgUnits.forEach((unit: any) => {
    const unitId = String(unit.id);
    unitMap.set(unitId, {
      id: unitId,
      name: unit.name || 'Unknown',
      description: unit.description || null,
      parent_org_unit_id: unit.parent_org_unit_id || null,
      level: 0, // Will be calculated
      displayLabel: '', // Will be formatted
    });
  });

  // Second pass: Build tree structure
  const rootUnits: OrgUnitForDropdown[] = [];
  const childrenMap = new Map<string, OrgUnitForDropdown[]>();

  unitMap.forEach((unit) => {
    if (!unit.parent_org_unit_id) {
      // Root level unit
      rootUnits.push(unit);
    } else {
      // Child unit - add to parent's children
      const parentId = String(unit.parent_org_unit_id);
      if (!childrenMap.has(parentId)) {
        childrenMap.set(parentId, []);
      }
      childrenMap.get(parentId)!.push(unit);
    }
  });

  // Calculate levels and format labels recursively
  const calculateLevelAndLabel = (
    unit: OrgUnitForDropdown,
    level: number = 0
  ): void => {
    unit.level = level;

    // Format display label with indentation
    const indent = '  '.repeat(level); // 2 spaces per level
    const prefix = level > 0 ? '└── ' : '';
    const descriptionPart = unit.description
      ? ` - ${unit.description}`
      : '';
    unit.displayLabel = `${indent}${prefix}${unit.name}${descriptionPart}`;

    // Process children
    const children = childrenMap.get(unit.id) || [];
    children.forEach((child) => {
      calculateLevelAndLabel(child, level + 1);
    });
  };

  // Process all root units
  rootUnits.forEach((root) => {
    calculateLevelAndLabel(root, 0);
  });

  // Return flat list sorted by hierarchy (roots first, then children)
  const sortedList: OrgUnitForDropdown[] = [];

  const addToSortedList = (unit: OrgUnitForDropdown) => {
    sortedList.push(unit);
    const children = childrenMap.get(unit.id) || [];
    children.forEach((child) => {
      addToSortedList(child);
    });
  };

  rootUnits.forEach((root) => {
    addToSortedList(root);
  });

  return new Map([[ 'sorted', sortedList ]]);
}

/**
 * Formats org units for dropdown display with hierarchical structure
 * Removes duplicates and shows tree structure
 * @param orgUnits - Flat list of org units from API
 * @returns Formatted list for dropdown with tree structure
 */
export function formatOrgUnitsForDropdown(
  orgUnits: any[]
): OrgUnitForDropdown[] {
  if (!orgUnits || orgUnits.length === 0) {
    return [];
  }

  // Remove duplicates by ID (in case API returns duplicates)
  const uniqueMap = new Map<string, any>();
  orgUnits.forEach((unit: any) => {
    const unitId = String(unit.id);
    if (!uniqueMap.has(unitId)) {
      uniqueMap.set(unitId, unit);
    }
  });

  const uniqueUnits = Array.from(uniqueMap.values());

  // Build tree and get sorted list
  const treeResult = buildOrgUnitTree(uniqueUnits);
  const sortedList = treeResult.get('sorted') || [];

  return sortedList;
}

/**
 * Simple version: Just format with indentation without tree symbols
 * Better for Material-UI Select component
 */
export function formatOrgUnitsForDropdownSimple(
  orgUnits: any[]
): OrgUnitForDropdown[] {
  if (!orgUnits || orgUnits.length === 0) {
    return [];
  }

  // Remove duplicates by ID
  const uniqueMap = new Map<string, any>();
  orgUnits.forEach((unit: any) => {
    const unitId = String(unit.id);
    if (!uniqueMap.has(unitId)) {
      uniqueMap.set(unitId, unit);
    }
  });

  const uniqueUnits = Array.from(uniqueMap.values());

  // Build hierarchy map
  const unitMap = new Map<string, OrgUnitForDropdown>();
  const childrenMap = new Map<string, OrgUnitForDropdown[]>();

  uniqueUnits.forEach((unit: any) => {
    const unitId = String(unit.id);
    const formatted: OrgUnitForDropdown = {
      id: unitId,
      name: unit.name || 'Unknown',
      description: unit.description || null,
      parent_org_unit_id: unit.parent_org_unit_id || null,
      level: 0,
      displayLabel: unit.name || 'Unknown',
    };
    unitMap.set(unitId, formatted);

    if (unit.parent_org_unit_id) {
      const parentId = String(unit.parent_org_unit_id);
      if (!childrenMap.has(parentId)) {
        childrenMap.set(parentId, []);
      }
      childrenMap.get(parentId)!.push(formatted);
    }
  });

  // Calculate levels
  const calculateLevel = (unitId: string, level: number = 0): void => {
    const unit = unitMap.get(unitId);
    if (!unit) return;

    unit.level = level;
    const indent = '\u00A0\u00A0'.repeat(level); // Non-breaking spaces
    const descriptionPart = unit.description ? ` - ${unit.description}` : '';
    unit.displayLabel = `${indent}${unit.name}${descriptionPart}`;

    const children = childrenMap.get(unitId) || [];
    children.forEach((child) => {
      calculateLevel(child.id, level + 1);
    });
  };

  // Find roots and process
  const roots: OrgUnitForDropdown[] = [];
  unitMap.forEach((unit) => {
    if (!unit.parent_org_unit_id) {
      roots.push(unit);
      calculateLevel(unit.id, 0);
    }
  });

  // Build sorted flat list
  const sortedList: OrgUnitForDropdown[] = [];
  const addToSorted = (unit: OrgUnitForDropdown) => {
    sortedList.push(unit);
    const children = childrenMap.get(unit.id) || [];
    children.forEach((child) => {
      addToSorted(child);
    });
  };

  roots.forEach((root) => {
    addToSorted(root);
  });

  return sortedList;
}
