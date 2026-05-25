/**
 * Organization Units Service
 * Handles API calls for org units (organizational structure)
 */

import { API_ENDPOINTS, AUTH_CONFIG } from '../constants/api';

import { apiService } from './api';

export interface OrgUnit {
  id: string;
  name: string;
  description?: string | null;
  parent_org_unit_id?: string | null;
  unit_type?: string;
  display_as_person_card?: boolean;
  hierarchy_level?: number;
  metadata?: object;
  is_active?: boolean;
  is_deleted?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface OrgUnitTreeItem extends OrgUnit {
  children: OrgUnitTreeItem[];
}

export interface CreateOrgUnitPayload {
  name: string;
  description?: string;
  parentOrgUnitId?: string | null;
  unitType?: string;
  displayAsPersonCard?: boolean;
  hierarchyLevel?: number;
  metadata?: object;
}

export interface UpdateOrgUnitPayload {
  name?: string;
  description?: string;
  parentOrgUnitId?: string | null;
  is_active?: boolean;
}

export interface OrgUnitListResponse {
  page: OrgUnit[];
  count: number;
  limit: number;
  offset: number;
}

export interface OrgUnitTreeResponse {
  data: OrgUnitTreeItem[];
  meta: {
    message: string;
  };
}

/**
 * Get list of org units with pagination
 */
export async function fetchOrgUnits(
  offset: number = 0,
  limit: number = 100,
  search?: string
): Promise<OrgUnitListResponse> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';

    const params: any = {
      offset,
      limit,
    };

    if (search) {
      params.search = search;
    }

    const response = await apiService.get<any>(API_ENDPOINTS.ORG_UNITS.LIST, {
      headers: {
        Authorization: `Bearer ${token}`,
        'x-workspace-id': workspaceId,
      },
      params,
    });

    if (response.success && response.data) {
      // Backend returns: { data: { page: [...], count, ... } }
      // apiService extracts it, so response.data could be:
      // - Direct: { page: [...], count, ... }
      // - Wrapped: { data: { page: [...], count, ... } }
      const data = response.data.data || response.data;

      // Ensure it has the expected structure
      if (data && (data.page || Array.isArray(data))) {
        return {
          page: Array.isArray(data.page)
            ? data.page
            : Array.isArray(data)
              ? data
              : [],
          count: data.count || (Array.isArray(data) ? data.length : 0),
          limit: data.limit || limit,
          offset: data.offset || offset,
        };
      }

      return data as OrgUnitListResponse;
    }

    throw new Error(response.message || 'Failed to fetch org units');
  } catch (error: any) {
    throw error;
  }
}

/**
 * Get org unit by ID
 */
export async function fetchOrgUnitById(id: string): Promise<OrgUnit> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';

    const response = await apiService.get<{ data: OrgUnit }>(
      API_ENDPOINTS.ORG_UNITS.VIEW(id),
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-workspace-id': workspaceId,
        },
      }
    );

    if (response.success && response.data) {
      return (response.data as any).data || response.data;
    }

    throw new Error(response.message || 'Failed to fetch org unit');
  } catch (error: any) {
    throw error;
  }
}

/**
 * Get org unit tree (hierarchical structure)
 */
export async function fetchOrgUnitTree(): Promise<OrgUnitTreeItem[]> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';

    const response = await apiService.get<OrgUnitTreeResponse>(
      API_ENDPOINTS.ORG_UNITS.TREE,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-workspace-id': workspaceId,
        },
      }
    );

    if (response.success && response.data) {
      // Handle both direct array and wrapped response
      let data: any;

      // If response.data is already an array, use it directly
      if (Array.isArray(response.data)) {
        data = response.data;
      }
      // If response.data is an object, check for nested data property
      else if (typeof response.data === 'object' && response.data !== null) {
        data = (response.data as any).data;

        // If still not an array, check if the object itself contains array-like structure
        if (!Array.isArray(data)) {
          // Check for common response wrapper patterns
          if (
            (response.data as any).page &&
            Array.isArray((response.data as any).page)
          ) {
            data = (response.data as any).page;
          } else if (
            (response.data as any).items &&
            Array.isArray((response.data as any).items)
          ) {
            data = (response.data as any).items;
          } else if (
            (response.data as any).results &&
            Array.isArray((response.data as any).results)
          ) {
            data = (response.data as any).results;
          } else {
            // Last resort: try to extract any array from the object
            const keys = Object.keys(response.data as any);
            for (const key of keys) {
              const value = (response.data as any)[key];
              if (Array.isArray(value)) {
                data = value;
                break;
              }
            }
          }
        }
      }

      const treeData = Array.isArray(data) ? data : [];

      return treeData;
    }

    throw new Error(response.message || 'Failed to fetch org unit tree');
  } catch (error: any) {
    throw error;
  }
}

/**
 * Create a new org unit
 */
export async function createOrgUnit(
  payload: CreateOrgUnitPayload
): Promise<{ orgUnitId: string; message: string }> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';

    // Build request body - only include parentOrgUnitId if it's a valid UUID (not null/empty)
    const requestBody: any = {
      name: payload.name,
    };

    if (payload.unitType) {
      requestBody.unitType = payload.unitType;
    }
    if (payload.displayAsPersonCard !== undefined) {
      requestBody.displayAsPersonCard = payload.displayAsPersonCard;
    }
    if (payload.hierarchyLevel !== undefined) {
      requestBody.hierarchyLevel = payload.hierarchyLevel;
    }
    if (payload.metadata) {
      requestBody.metadata = payload.metadata;
    }

    if (payload.description) {
      requestBody.description = payload.description;
    }

    // Only include parentOrgUnitId if it's a valid UUID string (not null or empty)
    if (payload.parentOrgUnitId && payload.parentOrgUnitId.trim() !== '') {
      requestBody.parentOrgUnitId = payload.parentOrgUnitId;
    }

    const response = await apiService.post<{
      data: { orgUnitId: string };
      meta: { message: string };
    }>(API_ENDPOINTS.ORG_UNITS.CREATE, requestBody, {
      headers: {
        Authorization: `Bearer ${token}`,
        'x-workspace-id': workspaceId,
      },
    });

    if (response.success && response.data) {
      // Backend returns: { meta: {...}, orgUnitId: "...", message: "..." }
      // apiService extracts response.data, so response.data is the full response body
      const responseBody = response.data as any;

      // Check for orgUnitId in various possible locations
      const orgUnitId =
        responseBody.orgUnitId ||
        responseBody.data?.orgUnitId ||
        responseBody.data?.id ||
        responseBody.id;

      if (orgUnitId) {
        return {
          orgUnitId: String(orgUnitId),
          message:
            responseBody.meta?.message ||
            responseBody.message ||
            'Org unit created successfully',
        };
      }

      // If no orgUnitId found but response is successful, check if it's in a different structure
      // Sometimes the response might be wrapped differently
      if (responseBody && typeof responseBody === 'object') {
        // If response has a message saying success, but no orgUnitId,
        // it might be that the backend created it but didn't return the ID
        // In this case, we should still consider it a success
        const hasSuccessMessage =
          responseBody.message?.toLowerCase().includes('success') ||
          responseBody.meta?.message?.toLowerCase().includes('success');

        if (hasSuccessMessage) {
          // Return a success response even without orgUnitId
          // The UI will refresh and show the new org unit
          return {
            orgUnitId: '', // Empty but success
            message:
              responseBody.meta?.message ||
              responseBody.message ||
              'Org unit created successfully',
          };
        }
      }
    }

    // Only throw error if response was not successful
    if (!response.success) {
      const errorMessage =
        (response.data as any)?.error?.message ||
        (response.data as any)?.message ||
        response.message ||
        'Failed to create org unit';

      throw new Error(errorMessage);
    }

    // If we get here, response was successful but we couldn't parse orgUnitId
    // This shouldn't happen, but return a success response anyway
    return {
      orgUnitId: '',
      message: 'Org unit created successfully (ID not returned)',
    };
  } catch (error: any) {
    // Extract error message from various possible locations
    const errorMessage =
      error?.response?.data?.error?.message ||
      error?.response?.data?.message ||
      error?.message ||
      'Failed to create org unit. Please try again.';

    throw new Error(errorMessage);
  }
}

/**
 * Update an org unit
 */
export async function updateOrgUnit(
  id: string,
  payload: UpdateOrgUnitPayload
): Promise<{ message: string }> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';

    const response = await apiService.put<{ meta: { message: string } }>(
      API_ENDPOINTS.ORG_UNITS.UPDATE(id),
      {
        name: payload.name,
        description: payload.description,
        parentOrgUnitId: payload.parentOrgUnitId,
        is_active: payload.is_active,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-workspace-id': workspaceId,
        },
      }
    );

    if (response.success) {
      return {
        message:
          (response.data as any)?.meta?.message ||
          'Org unit updated successfully',
      };
    }

    throw new Error(response.message || 'Failed to update org unit');
  } catch (error: any) {
    throw error;
  }
}

/**
 * Add an employee to an org unit
 * @param orgUnitId - The org unit/department ID
 * @param employeeId - The employee ID (child)
 * @param isPrimary - Whether this is the primary org unit for the employee
 * @param managerId - Optional: The manager ID (parent) - creates employee_reporting relationship
 */
export async function addEmployeeToOrgUnit(
  orgUnitId: string,
  employeeId: string,
  isPrimary: boolean = false,
  managerId?: string
): Promise<{ orgUnitEmployeeId: string; message: string }> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';

    // ✅ Build request body - include managerId if provided
    const requestBody: any = {
      orgUnitId,
      employeeId,
      isPrimary,
    };

    // ✅ CRITICAL: Include managerId to create employee_reporting relationship
    // This is what builds the org chart hierarchy
    if (managerId) {
      requestBody.managerId = managerId;
    }

    const response = await apiService.post<{
      data: { orgUnitEmployeeId: string };
      meta: { message: string };
    }>(API_ENDPOINTS.ORG_UNITS.ADD_EMPLOYEE, requestBody, {
      headers: {
        Authorization: `Bearer ${token}`,
        'x-workspace-id': workspaceId,
      },
    });

    if (response.success && response.data) {
      const responseBody = response.data as any;

      // Check for orgUnitEmployeeId in various possible locations
      const orgUnitEmployeeId =
        responseBody.orgUnitEmployeeId ||
        responseBody.data?.orgUnitEmployeeId ||
        responseBody.data?.id ||
        responseBody.id;

      if (orgUnitEmployeeId) {
        return {
          orgUnitEmployeeId: String(orgUnitEmployeeId),
          message:
            responseBody.meta?.message ||
            responseBody.message ||
            'Employee added to org unit successfully',
        };
      }

      // If no orgUnitEmployeeId found but response is successful, check for success message
      const hasSuccessMessage =
        responseBody.message?.toLowerCase().includes('success') ||
        responseBody.meta?.message?.toLowerCase().includes('success');

      if (hasSuccessMessage) {
        // Return success even without orgUnitEmployeeId
        return {
          orgUnitEmployeeId: '', // Empty but success
          message:
            responseBody.meta?.message ||
            responseBody.message ||
            'Employee added to org unit successfully',
        };
      }
    }

    // Only throw error if response was not successful
    if (!response.success) {
      const errorMessage =
        (response.data as any)?.error?.message ||
        (response.data as any)?.message ||
        response.message ||
        'Failed to add employee to org unit';

      throw new Error(errorMessage);
    }

    // If we get here, response was successful but we couldn't parse orgUnitEmployeeId
    // Return success anyway since backend confirmed it worked
    return {
      orgUnitEmployeeId: '',
      message: 'Employee added to org unit successfully (ID not returned)',
    };
  } catch (error: any) {
    throw error;
  }
}

/**
 * Remove employee from org structure and soft delete employee
 * This removes the employee from both the org chart AND the employee list page
 */
export async function removeEmployeeFromOrgStructure(
  employeeId: string
): Promise<{ success: boolean; message?: string }> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';

    if (!token || !workspaceId) {
      throw new Error('Authentication required');
    }

    const response = await apiService.deleteWithBody<{
      success: boolean;
      data?: { employeeId: string; message: string };
      message?: string;
    }>(
      API_ENDPOINTS.ORG_UNITS.REMOVE_EMPLOYEE(employeeId),
      { workspaceId },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-workspace-id': workspaceId,
        },
      }
    );

    if (response.success && response.data) {
      return {
        success: true,
        message:
          response.data.message ||
          'Employee removed from org structure successfully',
      };
    }

    return {
      success: false,
      message:
        response.message || 'Failed to remove employee from org structure',
    };
  } catch (error: any) {
    const errorMessage =
      error?.response?.data?.error?.message ||
      error?.response?.data?.message ||
      error?.message ||
      'Failed to remove employee from org structure';
    return { success: false, message: errorMessage };
  }
}
