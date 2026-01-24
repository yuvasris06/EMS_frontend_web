/**
 * Organization Tree Builder
 * 
 * Core Principle: Tree built STRICTLY from employee_reporting.manager_id
 * 
 * Rules:
 * 1. Tree structure = manager_id relationships ONLY (parent → child)
 * 2. hierarchy_level used ONLY for:
 *    - Validation (manager must have lower level = higher rank)
 *    - Sorting siblings
 *    - UI labels (role/designation)
 * 3. CEO = root (manager_id IS NULL, hierarchy_level = 0)
 * 4. Departments appear under their department head (Team Head) - UI grouping only
 * 5. No duplicates, no circular references, no infinite recursion
 * 
 * Standard Hierarchy:
 * Level 0: Executives (CEO, COO, CFO, CTO)
 * Level 1: Vice Presidents
 * Level 2: Directors
 * Level 3: Senior Managers
 * Level 4: Managers
 * Level 5: Team Leads / Team Heads
 * Level 6: Individual Contributors (Senior / Junior)
 * Level 7: Entry Level (Interns, Trainees)
 */

import { OrgNode } from '../types/orgStructure';
import { OrgUnitTreeItem } from '../services/orgUnitsService';

export interface EmployeeData {
  id: string;
  name: string;
  role?: string;
  designation?: string;
  department?: string;
  email?: string;
  profilePic?: string;
  managerId?: string | null;
  hierarchyLevel?: number | null;
  orgUnitId?: string;
  departmentId?: string;
}

/**
 * Extract employee data from org unit tree
 */
export function extractEmployeesFromOrgUnits(
  orgUnitTree: OrgUnitTreeItem[]
): Map<string, EmployeeData> {
  const employeeMap = new Map<string, EmployeeData>();
  const processedIds = new Set<string>();

  const collectEmployees = (units: OrgUnitTreeItem[]) => {
    units.forEach(unit => {
      // Collect employees from 'employees' array
      const employeesFromArray = (unit as any).employees || [];
      
      // Collect employees from 'children' array (filter out org units)
      const children = (unit as any).children || [];
      const employeesFromChildren = children.filter((child: any) => 
        child.nodeType === 'person' || 
        (child.email !== undefined && !child.id?.startsWith('org-'))
      );

      const allEmployees = [...employeesFromArray, ...employeesFromChildren];

      allEmployees.forEach((emp: any) => {
        // Skip duplicates
        if (processedIds.has(emp.id)) {
          return;
        }
        processedIds.add(emp.id);

        // Extract field values
        const getFieldValue = (field: any): string => {
          if (!field) return '';
          if (typeof field === 'string') return field;
          if (typeof field === 'object' && field !== null) {
            if (field.name) return String(field.name);
            if (Array.isArray(field) && field.length > 0 && field[0].name) {
              return String(field[0].name);
            }
          }
          return '';
        };

        const role = emp.role || getFieldValue(emp.role) || getFieldValue(emp.workInfo?.role) || '';
        const designation = emp.designation || 
          getFieldValue(emp.designation) || 
          getFieldValue(emp.workInfo?.designation) || 
          '';
        const department = emp.department || 
          getFieldValue(emp.department) || 
          getFieldValue(emp.workInfo?.department) || 
          unit.name;

        // Use designation if available, otherwise role
        const displayRole = designation || role || 'Employee';

        // Extract managerId from various possible locations
        let managerId = emp.managerId || emp.manager_id || null;
        
        // ✅ CRITICAL FIX: Remove self-parenting (managerId = own ID)
        if (managerId === emp.id) {
          managerId = null;
        }
        
        // Also check employee_reporting relationship if available
        if (!managerId && (emp as any).employee_reportings && Array.isArray((emp as any).employee_reportings)) {
          const activeReporting = (emp as any).employee_reportings.find((r: any) => 
            r.is_active !== false && r.is_deleted !== true
          );
          if (activeReporting && activeReporting.manager_id && activeReporting.manager_id !== emp.id) {
            managerId = activeReporting.manager_id;
          }
        }
        
        // Also check if managerId is in a nested structure
        if (!managerId && (emp as any).employee_reporting) {
          const reporting = (emp as any).employee_reporting;
          if (reporting.manager_id && reporting.manager_id !== emp.id) {
            managerId = reporting.manager_id;
          }
        }
        
        let hierarchyLevel = emp.hierarchyLevel ?? emp.level ?? null;
        
        // ✅ CRITICAL FIX: Auto-correct hierarchy levels based on role/designation
        const empRole = (emp.role || emp.designation || '').toUpperCase();
        
        // Team Head should be Level 5, not Level 6
        if ((empRole.includes('TEAM HEAD') || empRole.includes('TEAM LEAD') || empRole.includes('TEAM LEADER')) && hierarchyLevel !== 5) {
          hierarchyLevel = 5;
        }
        
        // ✅ CRITICAL FIX: Junior employees should be Level 7 (Entry Level), Senior employees should be Level 6 (Individual Contributors)
        // Junior roles: Junior Developer, Junior Engineer, Junior Designer, etc.
        // Senior roles: Senior Developer, Senior Engineer, Senior Designer, Senior Software Engineer, etc.
        // Intern/Trainee roles: Intern, Trainee, Intern Developer, etc. (also Level 7)
        // ALWAYS auto-correct based on role name, regardless of current level
        if (empRole.includes('JUNIOR')) {
          if (hierarchyLevel !== 7) {
            hierarchyLevel = 7;
          }
        } else if (empRole.includes('INTERN') || empRole.includes('TRAINEE')) {
          // Interns and Trainees are also Level 7 (Entry Level)
          if (hierarchyLevel !== 7) {
            hierarchyLevel = 7;
          }
        } else if (empRole.includes('SENIOR')) {
          if (hierarchyLevel !== 6) {
            hierarchyLevel = 6;
          }
        }
        

        // Extract profile picture from multiple possible locations (enhanced for CEO)
        let profilePic = emp.profilePic || emp.profile_pic || '';
        
        // Also check nested structures
        if (!profilePic && (emp as any).employee_information) {
          profilePic = (emp as any).employee_information.profile_pic || 
                       (emp as any).employee_information.profilePic || '';
        }
        if (!profilePic && (emp as any).employee_informations) {
          // Handle both object and array cases
          if (Array.isArray((emp as any).employee_informations)) {
            const empInfo = (emp as any).employee_informations.find((e: any) => e.profile_pic || e.profilePic);
            if (empInfo) {
              profilePic = empInfo.profile_pic || empInfo.profilePic || '';
            }
          } else {
            profilePic = (emp as any).employee_informations.profile_pic || 
                         (emp as any).employee_informations.profilePic || '';
          }
        }
        // Check if it's in a nested user object
        if (!profilePic && (emp as any).user) {
          profilePic = (emp as any).user.profile_pic || 
                       (emp as any).user.profilePic || '';
        }
        

        employeeMap.set(emp.id, {
          id: emp.id,
          name: emp.name || 'Unknown',
          role: displayRole,
          designation: designation || displayRole,
          department,
          email: emp.email || '',
          profilePic: profilePic || '', // Ensure profilePic is preserved
          managerId,
          hierarchyLevel,
          orgUnitId: unit.id,
          departmentId: unit.id,
        });
        
      });

      // Recursively process child org units
      if (unit.children && Array.isArray(unit.children)) {
        const childUnits = unit.children.filter((child: any) => 
          child.parent_org_unit_id || child.id?.startsWith('org-')
        ) as OrgUnitTreeItem[];
        if (childUnits.length > 0) {
          collectEmployees(childUnits);
        }
      }
    });
  };

  const roots = orgUnitTree.filter(unit => !unit.parent_org_unit_id);
  collectEmployees(roots);

  return employeeMap;
}

/**
 * Validate manager relationship
 */
export function validateManagerRelationship(
  employee: EmployeeData,
  manager: EmployeeData | undefined,
  allEmployees: Map<string, EmployeeData>
): { valid: boolean; reason?: string } {
  if (!manager) {
    return { valid: false, reason: 'Manager not found' };
  }

  const empLevel = employee.hierarchyLevel ?? 999;
  const managerLevel = manager.hierarchyLevel ?? 999;

  // ✅ CRITICAL: Team Leaders (Level 5) MUST report to COO, NOT CEO
  const isTeamHead = empLevel === 5 || 
                    (employee.role?.toUpperCase().includes('TEAM HEAD') || 
                     employee.role?.toUpperCase().includes('TEAM LEAD') ||
                     employee.designation?.toUpperCase().includes('TEAM HEAD') ||
                     employee.designation?.toUpperCase().includes('TEAM LEAD'));
  const isManagerCEO = managerLevel === 0 && 
                      (manager.role?.toUpperCase().includes('CEO') || 
                       manager.designation?.toUpperCase().includes('CEO') ||
                       manager.name.toUpperCase().includes('CEO'));

  if (isTeamHead && isManagerCEO) {
    return { 
      valid: false, 
      reason: `Team Leader cannot report directly to CEO. Team Leaders must report to COO.` 
    };
  }

  // Rule 1: Self-parenting not allowed
  if (employee.id === manager.id) {
    return { valid: false, reason: 'Employee cannot report to themselves' };
  }

  // Rule 2: CEO (Level 0) must be root (no manager)
  if (empLevel === 0 && manager) {
    const isCEO = (employee.role || employee.designation || '').toUpperCase().includes('CEO');
    if (isCEO) {
      return { valid: false, reason: 'CEO must be root (no manager)' };
    }
  }

  // Rule 3: Manager must have LOWER hierarchy_level (higher rank)
  // Exception: Level 0 can report to Level 0 (COO → CEO)
  // ✅ CRITICAL: Junior (Level 7) reporting to Senior (Level 6) is VALID - this is the correct hierarchy
  // ✅ CRITICAL: Intern (Level 7) reporting to Junior (Level 7) is VALID - Interns report to Juniors
  const isLevel0ToLevel0 = empLevel === 0 && managerLevel === 0;
  const isJuniorToSenior = empLevel === 7 && managerLevel === 6; // Junior → Senior is valid
  const empRole = (employee.role || employee.designation || '').toUpperCase();
  const managerRole = (manager.role || manager.designation || '').toUpperCase();
  const isInternToJunior = empLevel === 7 && managerLevel === 7 && 
                           (empRole.includes('INTERN') || empRole.includes('TRAINEE')) &&
                           managerRole.includes('JUNIOR') && !managerRole.includes('INTERN') && !managerRole.includes('TRAINEE');
  
  if (!isLevel0ToLevel0 && !isJuniorToSenior && !isInternToJunior && managerLevel >= empLevel) {
    return { 
      valid: false, 
      reason: `Manager (Level ${managerLevel}) must have lower level than employee (Level ${empLevel})` 
    };
  }

  // ✅ CRITICAL: Individual contributors (Level 4+) cannot report directly to executives (Level 0-2)
  // Exception: C-level roles (Level 0) can report to other C-level roles
  const isEmployeeIndividualContributor = empLevel >= 4; // Level 4+ = Individual Contributors
  const isManagerExecutive = managerLevel <= 2; // Level 0-2 = Executives (CEO, COO, Directors)
  
  if (isEmployeeIndividualContributor && isManagerExecutive && !isLevel0ToLevel0) {
    return { 
      valid: false, 
      reason: `Individual contributor (Level ${empLevel}) cannot report directly to executive (Level ${managerLevel}). Must report to Team Head or Manager.` 
    };
  }

  // Rule 4: Check for circular references
  const visited = new Set<string>();
  let currentId: string | null = manager.id;
  let depth = 0;

  while (currentId && depth < 100) {
    if (visited.has(currentId)) {
      return { valid: false, reason: 'Circular reference detected' };
    }
    if (currentId === employee.id) {
      return { valid: false, reason: 'Circular reference: employee is ancestor of manager' };
    }
    visited.add(currentId);
    const current = allEmployees.get(currentId);
    if (!current || !current.managerId) break;
    currentId = current.managerId;
    depth++;
  }

  return { valid: true };
}

/**
 * Build organization tree from employee data
 */
export function buildOrgTree(
  employees: Map<string, EmployeeData>,
  orgUnits: Map<string, OrgUnitTreeItem>
): OrgNode | null {
  if (employees.size === 0) {
    return null;
  }

  // Step 1: Initialize employee nodes
  const employeeNodes = new Map<string, OrgNode & { orgUnitId?: string }>();
  employees.forEach((emp, id) => {
    const node: OrgNode & { orgUnitId?: string } = {
      ...emp,
      role: emp.role || emp.designation || 'Employee', // Ensure role is always a string
      email: emp.email || '', // Ensure email is always a string
      profilePic: emp.profilePic || '', // Explicitly preserve profilePic
      children: [],
      subordinatesCount: 0,
      level: emp.hierarchyLevel ?? 999,
      nodeType: 'person',
    };
    
    
    employeeNodes.set(id, node);
  });

  // Step 2: Validate and clean manager relationships
  employeeNodes.forEach((employee, empId) => {
    const managerId = employee.managerId;
    if (!managerId) return;

    const manager = employeeNodes.get(managerId);
    const validation = validateManagerRelationship(
      employee,
      manager,
      employees
    );

    if (!validation.valid) {
      // ✅ CRITICAL FIX: If Team Leader is reporting to CEO, redirect to COO instead of nullifying
      const empLevel = employee.hierarchyLevel ?? 999;
      const managerLevel = manager?.hierarchyLevel ?? 999;
      const isTeamHead = empLevel === 5 || 
                        (employee.role?.toUpperCase().includes('TEAM HEAD') || 
                         employee.role?.toUpperCase().includes('TEAM LEAD') ||
                         employee.designation?.toUpperCase().includes('TEAM HEAD') ||
                         employee.designation?.toUpperCase().includes('TEAM LEAD'));
      const isManagerCEO = managerLevel === 0 && 
                          (manager?.role?.toUpperCase().includes('CEO') || 
                           manager?.designation?.toUpperCase().includes('CEO') ||
                           manager?.name.toUpperCase().includes('CEO'));

      if (isTeamHead && isManagerCEO) {
        // Find COO and redirect Team Leader to COO
        const coo = Array.from(employeeNodes.values()).find(emp => {
          const role = (emp.role || emp.designation || '').toUpperCase();
          const level = emp.hierarchyLevel ?? 999;
          return (role.includes('COO') || role.includes('CHIEF OPERATING OFFICER')) && 
                 level === 0 && 
                 emp.id !== employee.id;
        });
        
        if (coo) {
          employee.managerId = coo.id;
          return; // Don't nullify - use COO instead
        }
      }
      
      // ✅ CRITICAL FIX 2: If Individual Contributor (including Junior) is reporting to Executive, redirect to Team Head or Senior
      const isEmployeeIndividualContributor = empLevel >= 4; // Level 4+ = Individual Contributors
      const isManagerExecutive = managerLevel <= 2; // Level 0-2 = Executives (CEO, COO, Directors)
      const isLevel0ToLevel0 = empLevel === 0 && managerLevel === 0;
      const isJuniorEmployee = empLevel === 7; // Level 7 = Junior/Entry Level
      
      // Junior employees reporting to executives should be redirected to Senior employees or Team Heads
      if (isJuniorEmployee && isManagerExecutive) {
        // First try to find a Senior employee (Level 6) in the same department or a related department
        const seniorEmployees = Array.from(employeeNodes.values()).filter(emp => {
          const level = emp.hierarchyLevel ?? 999;
          return level === 6 && emp.id !== employee.id; // Level 6 = Senior
        });
        
        if (seniorEmployees.length > 0) {
          // Prefer a Senior in the same department, otherwise pick the first one
          const employeeDept = employee.orgUnitId || employee.departmentId;
          const sameDeptSenior = seniorEmployees.find(emp => 
            (emp.orgUnitId || emp.departmentId) === employeeDept
          );
          const targetSenior = sameDeptSenior || seniorEmployees[0];
          employee.managerId = targetSenior.id;
          return; // Don't continue with Team Head search
        }
        
        // If no Senior found, fall through to Team Head search below
      }
      
      if (isEmployeeIndividualContributor && isManagerExecutive && !isLevel0ToLevel0) {
        // Find a Team Head (Level 5) - prioritize one that reports to COO
        const teamHeads = Array.from(employeeNodes.values()).filter(emp => {
          const level = emp.hierarchyLevel ?? 999;
          const isTH = level === 5 || 
                      (emp.role?.toUpperCase().includes('TEAM HEAD') || 
                       emp.role?.toUpperCase().includes('TEAM LEAD') ||
                       emp.designation?.toUpperCase().includes('TEAM HEAD') ||
                       emp.designation?.toUpperCase().includes('TEAM LEAD'));
          return isTH && emp.id !== employee.id;
        });
        
        if (teamHeads.length > 0) {
          // Prioritize Team Head that reports to COO
          let suitableTeamHead = teamHeads.find(th => {
            const thManager = employeeNodes.get(th.managerId || '');
            if (!thManager) return false;
            const isCOO = (thManager.role?.toUpperCase().includes('COO') || 
                          thManager.designation?.toUpperCase().includes('COO') ||
                          thManager.name.toUpperCase().includes('COO'));
            return isCOO;
          });
          
          // If no Team Head reporting to COO, use any Team Head
          if (!suitableTeamHead) {
            suitableTeamHead = teamHeads[0];
          }
          
          if (suitableTeamHead) {
            employee.managerId = suitableTeamHead.id;
            return; // Don't nullify - use Team Head instead
          }
        }
      }
      
      // For other invalid relationships, remove manager
      employee.managerId = null;
    }
  });

  // Step 3: Find root employees (CEO - Level 0 with no manager)
  const rootEmployees: (OrgNode & { orgUnitId?: string })[] = [];
  const nonRootEmployees: (OrgNode & { orgUnitId?: string })[] = [];

  employeeNodes.forEach((employee) => {
    const managerId = employee.managerId;
    const hierarchyLevel = employee.hierarchyLevel ?? 999;

    if (!managerId && hierarchyLevel === 0) {
      rootEmployees.push(employee);
    } else {
      nonRootEmployees.push(employee);
    }
  });

  // If no Level 0 root found, promote highest-level employee without manager
  if (rootEmployees.length === 0 && nonRootEmployees.length > 0) {
    const potentialRoots = nonRootEmployees.filter(emp => !emp.managerId);
    if (potentialRoots.length > 0) {
      potentialRoots.sort((a, b) => {
        const levelA = a.hierarchyLevel ?? 999;
        const levelB = b.hierarchyLevel ?? 999;
        return levelA - levelB;
      });
      const promoted = potentialRoots[0];
      promoted.hierarchyLevel = 0;
      rootEmployees.push(promoted);
      nonRootEmployees.splice(nonRootEmployees.indexOf(promoted), 1);
    }
  }

  // Allow multiple CEOs (up to 3) at root level - they will be displayed in a single card
  // If more than 3, keep only the first 3 as roots and make others report to the first CEO
  if (rootEmployees.length > 1) {
    // Sort CEOs: prioritize those with "CEO" in name/role, then by name
    rootEmployees.sort((a, b) => {
      const aIsCEO = (a.role || a.designation || '').toUpperCase().includes('CEO') ||
                     a.name.toUpperCase().includes('CEO');
      const bIsCEO = (b.role || b.designation || '').toUpperCase().includes('CEO') ||
                     b.name.toUpperCase().includes('CEO');
      
      if (aIsCEO && !bIsCEO) return -1;
      if (!aIsCEO && bIsCEO) return 1;
      
      return (a.name || '').localeCompare(b.name || '');
    });

    // Keep up to 3 CEOs at root level
    const maxCEOs = 3;
    const CEOsToKeep = rootEmployees.slice(0, maxCEOs);
    const excessCEOs = rootEmployees.slice(maxCEOs);

    // Make excess CEOs report to the first CEO
    if (excessCEOs.length > 0 && CEOsToKeep.length > 0) {
      const firstCEO = CEOsToKeep[0];
      excessCEOs.forEach(emp => {
        if (!emp.managerId) {
          emp.managerId = firstCEO.id;
        }
        nonRootEmployees.push(emp);
      });
    }

    // Update rootEmployees to only include the CEOs we're keeping
    rootEmployees.length = 0;
    rootEmployees.push(...CEOsToKeep);
  }

  // Step 4: Build tree by attaching employees to managers
  nonRootEmployees.sort((a, b) => {
    const levelA = a.hierarchyLevel ?? 999;
    const levelB = b.hierarchyLevel ?? 999;
    return levelA - levelB;
  });

  const processedIds = new Set<string>();

  nonRootEmployees.forEach(employee => {
    if (processedIds.has(employee.id)) {
      return;
    }

    let managerId = employee.managerId;
    
    if (!managerId) {
      // Orphaned - check for special cases that need auto-assignment
      const empLevel = employee.hierarchyLevel ?? 999;
      const empRole = (employee.role || employee.designation || '').toUpperCase();
      
      // Check if it's a Team Head that should report to COO
      const isTeamHead = empLevel === 5 || 
                        empRole.includes('TEAM HEAD') || 
                        empRole.includes('TEAM LEAD') ||
                        empRole.includes('TEAM LEADER');
      
      if (isTeamHead) {
        // Find COO for orphaned Team Head
        const coo = Array.from(employeeNodes.values()).find(emp => {
          const role = (emp.role || emp.designation || '').toUpperCase();
          const level = emp.hierarchyLevel ?? 999;
          return (role.includes('COO') || role.includes('CHIEF OPERATING OFFICER')) && 
                 level === 0 && 
                 emp.id !== employee.id;
        });
        
        if (coo) {
          if (!coo.children) coo.children = [];
          coo.children.push(employee);
          processedIds.add(employee.id);
          return;
        }
      }
      
      // ✅ NEW: Auto-assign Interns/Trainees to Junior employees
      const isIntern = empRole.includes('INTERN') || empRole.includes('TRAINEE');
      if (isIntern && empLevel === 7) {
        // Find a Junior employee (Level 7) in the same department
        const employeeDept = employee.orgUnitId || employee.departmentId;
        const juniorEmployees = Array.from(employeeNodes.values()).filter(emp => {
          const level = emp.hierarchyLevel ?? 999;
          const role = (emp.role || emp.designation || '').toUpperCase();
          const isJunior = level === 7 && role.includes('JUNIOR') && !role.includes('INTERN') && !role.includes('TRAINEE');
          const sameDept = (emp.orgUnitId || emp.departmentId) === employeeDept;
          return isJunior && emp.id !== employee.id && (sameDept || !employeeDept);
        });
        
        if (juniorEmployees.length > 0) {
          // Prefer junior in same department, otherwise pick first one
          const sameDeptJunior = juniorEmployees.find(emp => 
            (emp.orgUnitId || emp.departmentId) === employeeDept
          );
          const targetJunior = sameDeptJunior || juniorEmployees[0];
          
          if (targetJunior) {
            employee.managerId = targetJunior.id;
            // Continue with normal attachment flow below
          }
        }
      }
      
      // If still no manager after auto-assignment attempts, attach to root
      if (!employee.managerId) {
        if (rootEmployees.length > 0) {
          const root = rootEmployees[0];
          if (!root.children) root.children = [];
          root.children.push(employee);
          processedIds.add(employee.id);
        }
        return;
      }
      // If manager was auto-assigned, update managerId and continue to normal attachment flow below
      managerId = employee.managerId;
    }

    const manager = employeeNodes.get(managerId || '');
    if (!manager) {
      // Manager not found - attach to root
      if (rootEmployees.length > 0) {
        const root = rootEmployees[0];
        if (!root.children) root.children = [];
        root.children.push(employee);
        processedIds.add(employee.id);
      }
      return;
    }
    
    // Validate hierarchy
    const empLevel = employee.hierarchyLevel ?? 999;
    const managerLevel = manager.hierarchyLevel ?? 999;
    const isLevel0ToLevel0 = empLevel === 0 && managerLevel === 0;
    const isJuniorToSenior = empLevel === 7 && managerLevel === 6; // Junior → Senior is valid
    const empRole = (employee.role || employee.designation || '').toUpperCase();
    const managerRole = (manager.role || manager.designation || '').toUpperCase();
    const isInternToJunior = empLevel === 7 && managerLevel === 7 && 
                             (empRole.includes('INTERN') || empRole.includes('TRAINEE')) &&
                             managerRole.includes('JUNIOR') && !managerRole.includes('INTERN') && !managerRole.includes('TRAINEE');

    if (!isLevel0ToLevel0 && !isJuniorToSenior && !isInternToJunior && managerLevel >= empLevel) {
      // Invalid hierarchy - manager at same or higher level
      // Find valid manager or attach to root
      if (rootEmployees.length > 0) {
        const root = rootEmployees[0];
        if (!root.children) root.children = [];
        root.children.push(employee);
        processedIds.add(employee.id);
      }
      return;
    }

    // ✅ CRITICAL FIX: Team Leaders (Level 5) MUST report to COO, NOT CEO
    // Rule: Team Leader reporting to CEO should be redirected to COO
    const isTeamHead = empLevel === 5 || 
                      (employee.role?.toUpperCase().includes('TEAM HEAD') || 
                       employee.role?.toUpperCase().includes('TEAM LEAD') ||
                       employee.designation?.toUpperCase().includes('TEAM HEAD') ||
                       employee.designation?.toUpperCase().includes('TEAM LEAD'));
    const isManagerCEO = managerLevel === 0 && 
                        (manager.role?.toUpperCase().includes('CEO') || 
                         manager.designation?.toUpperCase().includes('CEO') ||
                         manager.name.toUpperCase().includes('CEO'));

    if (isTeamHead && isManagerCEO) {
      // Find COO in the employee map
      const coo = Array.from(employeeNodes.values()).find(emp => {
        const role = (emp.role || emp.designation || '').toUpperCase();
        const level = emp.hierarchyLevel ?? 999;
        return (role.includes('COO') || role.includes('CHIEF OPERATING OFFICER')) && 
               level === 0 && 
               emp.id !== employee.id;
      });
      
      if (coo) {
        // Check if COO reports to CEO (correct structure)
        if (coo.managerId === manager.id || !coo.managerId) {
          // COO is under CEO - perfect! Attach Team Head to COO
          if (!coo.children) coo.children = [];
          coo.children.push(employee);
          processedIds.add(employee.id);
          return; // Skip normal attachment
        } else {
          if (!coo.children) coo.children = [];
          coo.children.push(employee);
          processedIds.add(employee.id);
          return; // Skip normal attachment
        }
      } else {
        return; // Don't attach to CEO
      }
    }

    // ✅ CRITICAL FIX: Prevent individual contributors (Level 4+) from reporting directly to executives (Level 0-2)
    // They should report to Team Heads (Level 5) or Managers (Level 4-6)
    const isEmployeeIndividualContributor = empLevel >= 4; // Level 4+ = Individual Contributors
    const isManagerExecutive = managerLevel <= 2; // Level 0-2 = Executives (CEO, COO, Directors)
    
    if (isEmployeeIndividualContributor && isManagerExecutive && !isLevel0ToLevel0) {
      // ❌ Individual contributor reporting to executive - find better manager
      // Find a Team Head (Level 5) that reports to this executive or COO
      const teamHeads = Array.from(employeeNodes.values()).filter(emp => {
        const level = emp.hierarchyLevel ?? 999;
        return level === 5 && emp.id !== employee.id; // Level 5 = Team Head
      });
      
      if (teamHeads.length > 0) {
        // Find the Team Head that reports to this executive or COO
        const suitableTeamHead = teamHeads.find(th => {
          const thManager = employeeNodes.get(th.managerId || '');
          return thManager && (
            thManager.id === manager.id || 
            (thManager.hierarchyLevel === 0 && (thManager.role?.toUpperCase().includes('COO') || thManager.designation?.toUpperCase().includes('COO')))
          );
        }) || teamHeads[0]; // Fallback to first Team Head
        
        if (suitableTeamHead) {
          if (!suitableTeamHead.children) suitableTeamHead.children = [];
          suitableTeamHead.children.push(employee);
          processedIds.add(employee.id);
          return; // Skip normal attachment
        }
      }
      
      // If no Team Head found, don't attach to executive - this violates rules
      return; // Don't attach to executive
    }

    // Attach to manager (normal case) - THIS IS THE CORRECT PATH
    if (!manager.children) manager.children = [];
    manager.children.push(employee);
    processedIds.add(employee.id);
  });

  // Step 5: Group employees by department (UI level only)
  const groupByDepartment = (node: OrgNode & { orgUnitId?: string }) => {
    if (!node.children || node.children.length === 0) return;

    // ✅ CRITICAL: Don't group inside department nodes - departments are leaf nodes for grouping only
    // Departments should NOT have nested departments - they only contain employees
    if (node.nodeType === 'department') {
      // Just sort employees within the department, but don't create nested departments
      if (node.children && node.children.length > 0) {
        node.children.sort((a, b) => {
          const levelA = a.hierarchyLevel ?? 999;
          const levelB = b.hierarchyLevel ?? 999;
          if (levelA !== levelB) {
            return levelA - levelB; // Lower level = higher rank
          }
          return (a.name || '').localeCompare(b.name || '');
        });
      }
      return; // Don't process further - departments are leaf grouping nodes
    }

    const managerLevel = node.hierarchyLevel ?? 999;
    
    // Only create department groups under Team Heads (Level 5) or Managers (Level 4-6)
    // For Team Leaders (Level 5), ALWAYS create department nodes horizontally
    // For other managers, only create if there are no manager-employee relationships to preserve
    const shouldGroupByDepartment = managerLevel >= 4 && managerLevel <= 6;
    const isTeamLeader = managerLevel === 5;

    if (!shouldGroupByDepartment) {
      // Recursively process children
      node.children.forEach(child => groupByDepartment(child as OrgNode & { orgUnitId?: string }));
      return;
    }
    
    // ✅ CRITICAL: For Team Leaders (Level 5), always create department nodes horizontally
    // This matches the target structure: Team Leader → Departments (horizontally) → Employees
    // For other managers, check if they have direct employee reports that should be preserved
    if (!isTeamLeader) {
      const hasManagersWithReports = node.children.some(child => 
        child.nodeType !== 'department' && 
        child.children && 
        child.children.length > 0
      );
      
      // If manager has direct employee reports (not just other managers), 
      // don't create department nodes - let the direct reporting structure show
      if (hasManagersWithReports) {
        // Recursively process children but don't group by department at this level
        node.children.forEach(child => groupByDepartment(child as OrgNode & { orgUnitId?: string }));
        return;
      }
    }

    // Separate managers from individual contributors
    // For Team Leaders, we want to include managers in their departments
    // For other managers, keep managers separate
    const managerChildren: (OrgNode & { orgUnitId?: string })[] = [];
    const employeeChildren: (OrgNode & { orgUnitId?: string })[] = [];
    const managersInDepartments: (OrgNode & { orgUnitId?: string })[] = []; // Managers that should be in departments

    node.children.forEach(child => {
      if (child.nodeType === 'department') {
        managerChildren.push(child as OrgNode & { orgUnitId?: string });
      } else {
        const childLevel = child.hierarchyLevel ?? 999;
        const hasSubordinates = (child.children && child.children.length > 0) || 
                               (child.subordinatesCount && child.subordinatesCount > 0);
        const isManager = hasSubordinates || childLevel < managerLevel;

        if (isManager) {
          // For Team Leaders, include managers in their departments
          // For other managers, keep managers separate
          if (isTeamLeader && (child.orgUnitId || child.departmentId)) {
            managersInDepartments.push(child as OrgNode & { orgUnitId?: string });
          } else {
            managerChildren.push(child as OrgNode & { orgUnitId?: string });
          }
        } else {
          employeeChildren.push(child as OrgNode & { orgUnitId?: string });
        }
      }
    });

    // ✅ CRITICAL FIX: For Team Leaders (Level 5), always create department nodes
    // This matches the target structure: Team Leader → Departments (horizontally) → Employees/Managers
    // Combine managers in departments with employees for grouping
    const allNodesToGroup = [...managersInDepartments, ...employeeChildren];
    
    if (allNodesToGroup.length === 0) {
      // No employees or managers to group - just process manager children
      managerChildren.forEach(child => groupByDepartment(child));
      return;
    }
    
    // For Team Leaders, include managers in their departments
    // For other managers, only group standalone employees (not already under managers)
    let nodesToGroup = allNodesToGroup;
    
    if (!isTeamLeader && managerChildren.length > 0) {
      // For non-Team-Leader managers, filter out employees already under managers
      const employeesUnderManagers = new Set<string>();
      managerChildren.forEach(manager => {
        if (manager.children && manager.children.length > 0) {
          manager.children.forEach(child => {
            employeesUnderManagers.add(child.id);
          });
        }
      });
      
      nodesToGroup = allNodesToGroup.filter(emp => !employeesUnderManagers.has(emp.id));
      
      if (nodesToGroup.length === 0) {
        managerChildren.forEach(child => groupByDepartment(child));
        return;
      }
    }

    // Group nodes (employees and managers) by department
    const nodesByDepartment = new Map<string, (OrgNode & { orgUnitId?: string })[]>();
    const nodesWithoutDepartment: (OrgNode & { orgUnitId?: string })[] = [];

    nodesToGroup.forEach(emp => {
      const deptId = emp.orgUnitId || emp.departmentId;
      if (deptId && orgUnits.has(deptId)) {
        const orgUnit = orgUnits.get(deptId);
        
        // ⚠️ VALIDATION: Check if employee role matches department name
        // This helps identify data issues where employees are assigned to wrong departments
        const empRole = (emp.role || emp.designation || '').toUpperCase();
        const deptName = (orgUnit?.name || '').toUpperCase();
        
        // Check for potential mismatches (e.g., "Sales Executive" in "Marketing Executive" department)
        const roleWords = empRole.split(/\s+/).filter(w => w.length > 3); // Get meaningful words
        const deptWords = deptName.split(/\s+/).filter(w => w.length > 3);
        const hasCommonWord = roleWords.some(rw => deptWords.includes(rw));
        
        // If role and department don't share meaningful words, it might be a mismatch
        // (Silently handled - data validation should be done at data entry level)
        
        
        if (!nodesByDepartment.has(deptId)) {
          nodesByDepartment.set(deptId, []);
        }
        nodesByDepartment.get(deptId)!.push(emp);
      } else {
        nodesWithoutDepartment.push(emp);
      }
    });

    // Build new children array
    const newChildren: (OrgNode & { orgUnitId?: string })[] = [];

    // 1. Add manager children first
    newChildren.push(...managerChildren);

    // 2. Create department nodes (horizontally - as siblings, not nested)
    // Use a Set to prevent duplicate departments
    const createdDepartments = new Set<string>();
    
    nodesByDepartment.forEach((nodes, deptId) => {
      // Skip if already created (prevent duplicates)
      if (createdDepartments.has(deptId)) {
        return;
      }
      
      const orgUnit = orgUnits.get(deptId);
      if (!orgUnit) return;

      // Skip if department name matches manager role
      const managerRole = (node.role || node.designation || '').toUpperCase();
      const departmentName = orgUnit.name.toUpperCase();
      if (managerRole === departmentName || 
          managerRole.includes(departmentName) || 
          departmentName.includes(managerRole)) {
        newChildren.push(...nodes);
        return;
      }

      // Sort nodes within department by hierarchy level (senior first, then junior)
      // Also ensure managers (like Senior Developer) appear before their direct reports (like Junior Developers)
      nodes.sort((a, b) => {
        const levelA = a.hierarchyLevel ?? 999;
        const levelB = b.hierarchyLevel ?? 999;
        
        // First sort by hierarchy level (lower level = higher rank)
        if (levelA !== levelB) {
          return levelA - levelB;
        }
        
        // If same level, check for Senior/Junior in role name
        const roleA = (a.role || a.designation || '').toUpperCase();
        const roleB = (b.role || b.designation || '').toUpperCase();
        const isSeniorA = roleA.includes('SENIOR');
        const isSeniorB = roleB.includes('SENIOR');
        const isJuniorA = roleA.includes('JUNIOR');
        const isJuniorB = roleB.includes('JUNIOR');
        
        // Senior should come before Junior
        if (isSeniorA && isJuniorB) return -1;
        if (isJuniorA && isSeniorB) return 1;
        
        // Check if one employee reports to another (manager-employee relationship)
        // Managers should appear before their direct reports
        const aReportsToB = a.managerId === b.id;
        const bReportsToA = b.managerId === a.id;
        if (aReportsToB) return 1; // A reports to B, so B should come first
        if (bReportsToA) return -1; // B reports to A, so A should come first
        
        // Otherwise sort alphabetically by name
        return (a.name || '').localeCompare(b.name || '');
      });

      const departmentNode: OrgNode & { orgUnitId?: string } = {
        id: orgUnit.id,
        name: orgUnit.name,
        role: orgUnit.description || 'Department',
        email: '',
        nodeType: 'department',
        departmentId: orgUnit.id,
        orgUnitId: orgUnit.id,
        children: nodes, // Nodes (employees and managers) are children of department (for UI grouping)
        subordinatesCount: nodes.length,
        level: managerLevel + 1,
        hierarchyLevel: managerLevel + 1,
      };

      createdDepartments.add(deptId);
      newChildren.push(departmentNode);
    });

    // 3. Add nodes without departments
    newChildren.push(...nodesWithoutDepartment);

    // Update node children
    node.children = newChildren;

    // Recursively process all children (but skip department nodes - they are leaf grouping nodes)
    newChildren.forEach(child => {
      // Don't recursively group inside department nodes - they are UI grouping only
      if (child.nodeType !== 'department') {
        groupByDepartment(child as OrgNode & { orgUnitId?: string });
      }
    });
  };

  // Step 6: Calculate subordinates count
  // User requirement: 
  // - CEO shows "1 User" (COO only - direct report, not recursive)
  // - COO shows "1 User" (Team Head only - direct report, not recursive)
  // - Team Head shows "4 Users" (count only direct employees under each department, NOT recursive)
  const calculateSubordinates = (node: OrgNode & { orgUnitId?: string }): number => {
    if (!node.children || node.children.length === 0) {
      node.subordinatesCount = 0;
      return 0;
    }

    const nodeLevel = node.hierarchyLevel ?? 999;
    
    // For executives (CEO Level 0, COO Level 0-1): Count ONLY direct people reports (not departments, not recursive)
    if (nodeLevel <= 1) {
      let directPeopleCount = 0;
      node.children.forEach(child => {
        // Only count direct people nodes, NOT department nodes
        if (child.nodeType !== 'department') {
          directPeopleCount += 1;
        }
      });
      node.subordinatesCount = directPeopleCount;
      
      // Recursively calculate for children (for internal tracking)
      node.children.forEach(child => {
        calculateSubordinates(child as OrgNode & { orgUnitId?: string });
      });
      
      return directPeopleCount;
    }
    
    // For Team Head (Level 5): Count only direct employees under each department (NOT recursive)
    // Example: If Developer department has SANTHOSH (Senior) with 2 Juniors under him,
    // count only SANTHOSH (1), not the 2 Juniors
    if (nodeLevel === 5) {
      let directEmployeesCount = 0;
      
      node.children.forEach(child => {
        if (child.nodeType === 'department') {
          // Count only direct employees in the department, not their subordinates
          if (child.children && child.children.length > 0) {
            child.children.forEach(emp => {
              if (emp.nodeType !== 'department') {
                directEmployeesCount += 1; // Count only the direct employee, not recursively
              }
            });
          }
        } else {
          // If not a department, count as direct report
          directEmployeesCount += 1;
        }
      });
      
      node.subordinatesCount = directEmployeesCount;
      
      // Recursively calculate for children (for internal tracking)
      node.children.forEach(child => {
        calculateSubordinates(child as OrgNode & { orgUnitId?: string });
      });
      
      return directEmployeesCount;
    }
    
    // For other levels: Count employees within departments (recursive)
    let totalPeopleCount = 0;
    
    node.children.forEach(child => {
      if (child.nodeType === 'department') {
        // For departments, count all employees inside (recursively count people, not departments)
        const countPeopleInDepartment = (deptNode: OrgNode, depth: number = 0): number => {
          // Safety: Prevent infinite recursion (max depth 50 levels)
          if (depth > 50) {
            return 0;
          }
          if (!deptNode.children || deptNode.children.length === 0) {
            return 0;
          }
          let count = 0;
          deptNode.children.forEach(emp => {
            if (emp.nodeType !== 'department') {
              count += 1; // Count the person
              // Recursively count their subordinates too
              if (emp.children && emp.children.length > 0) {
                count += countPeopleInDepartment(emp, depth + 1);
              }
            }
          });
          return count;
        };
        totalPeopleCount += countPeopleInDepartment(child, 0);
      } else {
        // For direct people reports, count them + their subordinates
        totalPeopleCount += 1;
        if (child.children && child.children.length > 0) {
          totalPeopleCount += calculateSubordinates(child as OrgNode & { orgUnitId?: string });
        }
      }
    });

    node.subordinatesCount = totalPeopleCount;
    
    // Recursively calculate for children (for internal tracking)
    node.children.forEach(child => {
      calculateSubordinates(child as OrgNode & { orgUnitId?: string });
    });
    
    return totalPeopleCount;
  };

  // Step 7: Sort children for consistent display
  const sortChildren = (node: OrgNode & { orgUnitId?: string }) => {
    if (!node.children || node.children.length === 0) return;

    node.children.sort((a, b) => {
      // Managers first (by hierarchy level)
      const aIsManager = (a.hierarchyLevel ?? 999) < (node.hierarchyLevel ?? 999);
      const bIsManager = (b.hierarchyLevel ?? 999) < (node.hierarchyLevel ?? 999);

      if (aIsManager && !bIsManager) return -1;
      if (!aIsManager && bIsManager) return 1;

      if (aIsManager && bIsManager) {
        const levelA = a.hierarchyLevel ?? 999;
        const levelB = b.hierarchyLevel ?? 999;
        return levelA - levelB;
      }

      // Departments alphabetically (appear horizontally under Team Leader)
      if (a.nodeType === 'department' && b.nodeType === 'department') {
        return a.name.localeCompare(b.name);
      }
      if (a.nodeType === 'department') return -1; // Departments before individual employees
      if (b.nodeType === 'department') return 1;

      // Employees by hierarchy level (senior first, then junior)
      const levelA = a.hierarchyLevel ?? 999;
      const levelB = b.hierarchyLevel ?? 999;
      if (levelA !== levelB) {
        return levelA - levelB; // Lower level = higher rank = appears first
      }
      
      // If same level, check for Senior/Junior in role name
      const roleA = (a.role || a.designation || '').toUpperCase();
      const roleB = (b.role || b.designation || '').toUpperCase();
      const isSeniorA = roleA.includes('SENIOR');
      const isSeniorB = roleB.includes('SENIOR');
      const isJuniorA = roleA.includes('JUNIOR');
      const isJuniorB = roleB.includes('JUNIOR');
      
      // Senior should come before Junior
      if (isSeniorA && isJuniorB) return -1;
      if (isJuniorA && isSeniorB) return 1;
      
      // Otherwise sort alphabetically by name
      return (a.name || '').localeCompare(b.name || '');
    });

    node.children.forEach(child => {
      sortChildren(child as OrgNode & { orgUnitId?: string });
    });
  };

  // Apply grouping, calculation, and sorting
  rootEmployees.forEach(root => {
    groupByDepartment(root);
    calculateSubordinates(root);
    sortChildren(root);
  });

  // Return single root or multiple roots (for multi-CEO display)
  if (rootEmployees.length === 1) {
    return rootEmployees[0];
  } else if (rootEmployees.length > 1) {
    // For multiple CEOs (2-3), create a special node that will be rendered as a multi-person card
    // We'll mark this with a special property so the UI knows to render it differently
    const allChildren: (OrgNode & { orgUnitId?: string })[] = [];
    const childrenIds = new Set<string>();
    
    // Combine all children from all CEOs, avoiding duplicates
    rootEmployees.forEach(ceo => {
      if (ceo.children && ceo.children.length > 0) {
        ceo.children.forEach(child => {
          if (!childrenIds.has(child.id)) {
            childrenIds.add(child.id);
            allChildren.push(child);
          }
        });
      }
    });
    
    // Calculate total subordinates count (sum of unique direct reports)
    const totalSubordinates = rootEmployees.reduce((sum, ceo) => {
      // Count unique direct reports (not recursive)
      if (ceo.children && ceo.children.length > 0) {
        const uniqueDirectReports = new Set<string>();
        ceo.children.forEach(child => {
          uniqueDirectReports.add(child.id);
        });
        return sum + uniqueDirectReports.size;
      }
      return sum + (ceo.subordinatesCount || 0);
    }, 0);
    
    const multiCEONode: OrgNode & { orgUnitId?: string; isMultiCEO?: boolean; ceoNodes?: (OrgNode & { orgUnitId?: string })[] } = {
      ...rootEmployees[0], // Use first CEO as base
      id: 'multi-ceo-root',
      name: rootEmployees.map(ceo => ceo.name).join(', '),
      role: 'CEO',
      isMultiCEO: true,
      ceoNodes: rootEmployees, // Store all CEO nodes
      children: allChildren,
      subordinatesCount: totalSubordinates,
    };
    return multiCEONode;
  }

  return null;
}

/**
 * Convert org unit tree to organization node
 */
export function convertOrgUnitTreeToOrgNode(
  orgUnitTree: OrgUnitTreeItem[]
): OrgNode | null {
  if (!orgUnitTree || orgUnitTree.length === 0) {
    return null;
  }

  // Extract employees
  const employees = extractEmployeesFromOrgUnits(orgUnitTree);

  if (employees.size === 0) {
    // No employees - return simple org unit structure
    const roots = orgUnitTree.filter(unit => !unit.parent_org_unit_id);
    if (roots.length === 1) {
      return {
        id: roots[0].id,
        name: roots[0].name,
        role: roots[0].description || 'Organization',
        email: '',
        nodeType: 'department',
        departmentId: roots[0].id,
        orgUnitId: roots[0].id,
        children: [],
        subordinatesCount: 0,
        level: roots[0].hierarchy_level ?? 0,
        hierarchyLevel: roots[0].hierarchy_level ?? 0,
      };
    }
    return null;
  }

  // Build org units map
  const orgUnitsMap = new Map<string, OrgUnitTreeItem>();
  const collectOrgUnits = (units: OrgUnitTreeItem[]) => {
    units.forEach(unit => {
      orgUnitsMap.set(unit.id, unit);
      if (unit.children && Array.isArray(unit.children)) {
        const childUnits = unit.children.filter((child: any) => 
          child.parent_org_unit_id || child.id?.startsWith('org-')
        ) as OrgUnitTreeItem[];
        if (childUnits.length > 0) {
          collectOrgUnits(childUnits);
        }
      }
    });
  };
  collectOrgUnits(orgUnitTree);

  // Build tree
  return buildOrgTree(employees, orgUnitsMap);
}
