import { apiService } from './api';
import { API_ENDPOINTS, AUTH_CONFIG } from '../constants/api';

// =====================
// 🔹 Types
// =====================

// Create Project Payload (Backend Contract)
// Note: createdBy and workspaceId are extracted from token/headers by backend
export type CreateProjectPayload = {
  projectName: string;
  clientName?: string;
  projectValue?: number;
  priceType?: string;
  startDate?: string;
  endDate?: string;
  deadline?: string;
  status: 'on-going' | 'completed' | 'on-hold' | 'yet-to-start';
  priority: 'high' | 'medium' | 'low';
  description?: string;
  completion?: number;
  teamHeadIds?: string[];
  teamMemberIds?: string[];
  projectManagerIds?: string[];
};

// Update Project Payload (can be partial)
export type UpdateProjectPayload = {
  projectName?: string;
  clientName?: string;
  projectValue?: number;
  priceType?: string;
  startDate?: string;
  endDate?: string;
  deadline?: string;
  status?: 'on-going' | 'completed' | 'on-hold' | 'yet-to-start';
  priority?: 'high' | 'medium' | 'low';
  description?: string;
  completion?: number;
  teamHeadIds?: string[];
  teamMemberIds?: string[];
  projectManagerIds?: string[];
};

// Project List Response (matches backend pagination structure)
export interface ProjectListResponse {
  page?: any[];
  count?: number;
  limit?: number;
  offset?: number;
  totalPages?: number;
  totalCount?: number;
  previousPage?: number | null;
  currentPage?: number;
  nextPage?: number | null;
  meta?: {
    message?: string;
  };
}

// Project View Response
export interface ProjectViewResponse {
  id: string;
  project_name: string;
  client_name?: string;
  project_value?: number;
  price_type?: string;
  start_date?: string;
  end_date?: string;
  deadline?: string;
  status: 'on-going' | 'completed' | 'on-hold' | 'yet-to-start';
  priority: 'high' | 'medium' | 'low';
  description?: string;
  completion?: number;
  team_head_ids?: string[];
  team_member_ids?: string[];
  project_manager_ids?: string[];
  workspace_id: string;
  created_by: string;
  updated_by: string;
  created_at: string;
  updated_at: string;
  [key: string]: any; // Allow additional fields
}

// =====================
// 🔹 CRUD APIs
// =====================

/**
 * Create a new project
 */
export async function createProject(
  data: CreateProjectPayload
): Promise<{ success: boolean; message?: string; projectId?: string }> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';

    if (!token || !workspaceId) {
      return { success: false, message: 'Authentication required' };
    }

    // Backend extracts workspaceId from headers and createdBy from token
    // So we don't include them in the payload
    const {
      success,
      message,
      data: respData,
    } = await apiService.post(API_ENDPOINTS.PROJECTS.CREATE, data, {
      headers: {
        Authorization: `Bearer ${token}`,
        'x-workspace-id': workspaceId,
      },
    });

    // Backend returns: { projectId, workspaceId, message }
    const serverMessage =
      message || (respData as any)?.message || (respData as any)?.meta?.message;
    const createdId = (respData as any)?.projectId || (respData as any)?.id;

    return { success, message: serverMessage, projectId: createdId };
  } catch (error: any) {
    const errorMessage =
      error?.response?.data?.message || error?.message || 'Request failed';
    return { success: false, message: errorMessage };
  }
}

/**
 * Get project by ID
 */
export async function getProjectById(
  id: string
): Promise<ProjectViewResponse | null> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';

    if (!token || !workspaceId) {
      return null;
    }

    const headers = {
      Authorization: `Bearer ${token}`,
      'x-workspace-id': workspaceId,
    };

    const { data, success } = await apiService.get(
      API_ENDPOINTS.PROJECTS.VIEW(id),
      { headers }
    );

    if (!success || !data) {
      return null;
    }

    // Backend returns the project object
    // The handleResponse wraps it, so response.data should be the full object
    return data as ProjectViewResponse;
  } catch (error: unknown) {
    return null;
  }
}

/**
 * Update a project
 */
export async function updateProject(
  id: string,
  data: UpdateProjectPayload
): Promise<{ success: boolean; message?: string }> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';

    if (!token || !workspaceId) {
      return { success: false, message: 'Authentication required' };
    }

    // Backend extracts updatedBy from token and workspaceId from headers
    // So we don't include them in the payload
    const {
      success,
      message,
      data: resp,
    } = await apiService.put(API_ENDPOINTS.PROJECTS.UPDATE(id), data, {
      headers: {
        Authorization: `Bearer ${token}`,
        'x-workspace-id': workspaceId,
      },
    });

    return {
      success,
      message:
        message || (resp as any)?.message || (resp as any)?.meta?.message,
    };
  } catch (error: any) {
    const errorMessage =
      error?.response?.data?.message || error?.message || 'Request failed';
    return { success: false, message: errorMessage };
  }
}

/**
 * Delete a project (soft delete)
 */
export async function deleteProject(id: string): Promise<boolean> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';

    if (!token || !workspaceId) {
      return false;
    }

    // Backend expects DELETE request with workspaceId in headers
    // deleted_by is extracted from token
    const { success } = await apiService.delete(
      API_ENDPOINTS.PROJECTS.DELETE(id),
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-workspace-id': workspaceId,
        },
      }
    );

    return success || false;
  } catch (error) {
    return false;
  }
}

/**
 * Fetch projects list with pagination and filters
 * Returns the full response object for flexibility
 */
export async function fetchProjects(
  page = 1,
  limit = 10,
  filters?: {
    search?: string;
    sort?: string;
    status?: string;
    priority?: string;
  }
): Promise<ProjectListResponse> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';

    if (!token || !workspaceId) {
      return {};
    }

    const offset = Math.max(0, (Number(page) - 1) * Number(limit));

    // Build query parameters - backend schema requires offset and limit as numbers
    const params = new URLSearchParams();
    params.set('offset', String(offset));
    params.set('limit', String(limit));

    if (filters?.search) params.set('search', String(filters.search));
    if (filters?.sort) params.set('sort', String(filters.sort));
    if (filters?.status) params.set('status', String(filters.status));
    if (filters?.priority) params.set('priority', String(filters.priority));

    const url = `${API_ENDPOINTS.PROJECTS.LIST}?${params.toString()}`;

    const { data, success } = await apiService.get(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        'x-workspace-id': workspaceId,
      },
    });

    if (!success) {
      return {};
    }

    // Backend returns: { page: [...], count, totalCount, ...pagination fields, meta: { message } }
    // The handleResponse wraps it, so response.data should be the full object
    // Components should handle: data?.page || data?.projects || []
    return data ?? {};
  } catch (error: any) {
    return {};
  }
}

