import { API_ENDPOINTS, AUTH_CONFIG } from '../constants/api';
import { logger } from '../utils/logger';

import { apiService } from './api';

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

// Project View Response - matches backend response structure
export interface ProjectViewResponse {
  id: string;
  projectName: string; // camelCase from backend
  clientName?: string | null; // camelCase from backend
  projectValue?: number | null;
  startDate?: string | null; // camelCase from backend
  endDate?: string | null; // camelCase from backend
  deadline?: string | null;
  description?: string | null;
  completion?: number;
  createdBy?: string | null; // camelCase from backend (employee ID)
  createdByName?: string | null; // Employee name who created the project
  createdByProfilePic?: string | null; // Employee profile picture who created the project
  created_at?: string | null;
  updatedBy?: string | null; // camelCase from backend (employee ID)
  updated_at?: string | null;
  currency?: string | null;
  status?: string | null; // e.g., "On Going", "Completed", etc.
  priority?: string | null; // e.g., "High", "Medium", "Low"
  currencyDetails?: { id: number; name: string; description: string } | null;
  statusDetails?: { id: number; name: string; description: string } | null;
  priorityDetails?: { id: number; name: string; description: string } | null;
  teamMembers?: Array<{
    id: string | null;
    name: string | null;
    email: string | null;
    profilePic?: string | null;
  }>; // Array of objects with profile pictures
  teamHeads?: Array<{
    id: string | null;
    name: string | null;
    email: string | null;
    profilePic?: string | null;
  }>; // Array of objects with profile pictures
  projectManagers?: Array<{
    id: string | null;
    name: string | null;
    email: string | null;
    profilePic?: string | null;
  }>; // Array of objects with profile pictures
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

    // Backend returns: { data: { projectName, clientName, ... }, meta: {...} }
    // apiService.get() returns: { data: { data: {...}, success: true }, success: true }
    // So we need to extract from data.data or handle nested structure
    const responseData = (data as any)?.data || data; // Handle potential double-nesting from responseHandler

    // Return the mapped data - backend uses camelCase
    return responseData as ProjectViewResponse;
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
  },
  signal?: AbortSignal
): Promise<ProjectListResponse> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';

    if (!token || !workspaceId) {
      return {};
    }

    const offset = Math.max(0, (Number(page) - 1) * Number(limit));

    // Build query parameters using bracket notation for filter object (same pattern as employee API)
    const params = new URLSearchParams();
    params.set('offset', String(offset));
    params.set('limit', String(limit));

    if (filters?.search) params.set('search', String(filters.search));
    if (filters?.sort) params.set('sort', String(filters.sort));

    // Send filters using bracket notation: filter[status]=...&filter[priority]=... (same pattern as employee API)
    // Backend expects: filter: { status: string[], priority: string[] }
    // Send status/priority names as arrays (like employee filter does with departments)
    // Send status/priority names as-is from the API (e.g., "On Going", "Yet to Start", "High", "Medium")
    // Backend will resolve these names to IDs from master tables
    if (filters?.status && filters.status !== 'All') {
      // Send status name as array (e.g., ["On Going"] or ["Yet to Start"])
      // Backend service will normalize and query master_project_status table to resolve to IDs
      logger.log('[fetchProjects] Sending status filter:', filters.status);
      // Use append to create array (same pattern as employee filter)
      params.append('filter[status]', filters.status);
    }
    if (filters?.priority && filters.priority !== 'All') {
      // Send priority name as array (e.g., ["High"] or ["Medium"])
      // Backend service will query master_project_priority table to resolve to IDs
      logger.log('[fetchProjects] Sending priority filter:', filters.priority);
      // Use append to create array (same pattern as employee filter)
      params.append('filter[priority]', filters.priority);
    }

    logger.log('[fetchProjects] Final URL params:', params.toString());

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

// =====================
// 🔹 Project Notes APIs
// =====================

export interface ProjectNote {
  id: string;
  project_id: string;
  title: string;
  description?: string;
  date?: string;
  created_at?: string;
  created_by?: string;
  created_by_name?: string;
}

export interface CreateNotePayload {
  title: string;
  description?: string;
}

export interface UpdateNotePayload {
  title?: string;
  description?: string;
}

/**
 * Get all notes for a project
 */
export async function getProjectNotes(
  projectId: string
): Promise<ProjectNote[]> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';

    if (!token || !workspaceId) {
      return [];
    }

    const { data, success } = await apiService.get(
      `/api/v1/private/projects/${projectId}/notes`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-workspace-id': workspaceId,
        },
      }
    );

    if (!success || !data) {
      logger.warn('[getProjectNotes] No data or unsuccessful response:', {
        success,
        data,
      });
      return [];
    }

    // Handle nested data structure: { data: { data: [...] } } or { data: [...] }
    let notesArray: ProjectNote[] = [];
    if (Array.isArray(data)) {
      notesArray = data;
    } else if (data && typeof data === 'object' && 'data' in data) {
      if (Array.isArray(data.data)) {
        notesArray = data.data;
      } else if (
        data.data &&
        typeof data.data === 'object' &&
        'data' in data.data &&
        Array.isArray(data.data.data)
      ) {
        // Handle double nested: { data: { data: [...] } }
        notesArray = data.data.data;
      }
    }

    logger.log(
      '[getProjectNotes] Extracted notes array:',
      notesArray.length,
      'notes'
    );
    return notesArray;
  } catch (error: unknown) {
    logger.error('[getProjectNotes] Error fetching notes:', error);
    return [];
  }
}

/**
 * Create a new note for a project
 */
export async function createProjectNote(
  projectId: string,
  payload: CreateNotePayload
): Promise<{ success: boolean; message?: string; noteId?: string }> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';

    if (!token || !workspaceId) {
      return { success: false, message: 'Authentication required' };
    }

    const {
      success,
      message,
      data: respData,
    } = await apiService.post(
      `/api/v1/private/projects/${projectId}/notes`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-workspace-id': workspaceId,
        },
      }
    );

    const serverMessage =
      message || (respData as any)?.message || (respData as any)?.meta?.message;
    const createdId = (respData as any)?.noteId || (respData as any)?.id;

    return { success, message: serverMessage, noteId: createdId };
  } catch (error: any) {
    const errorMessage =
      error?.response?.data?.message || error?.message || 'Request failed';
    return { success: false, message: errorMessage };
  }
}

/**
 * Update a note
 */
export async function updateProjectNote(
  projectId: string,
  noteId: string,
  payload: UpdateNotePayload
): Promise<{ success: boolean; message?: string }> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';

    if (!token || !workspaceId) {
      return { success: false, message: 'Authentication required' };
    }

    const {
      success,
      message,
      data: resp,
    } = await apiService.put(
      `/api/v1/private/projects/${projectId}/notes/${noteId}`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-workspace-id': workspaceId,
        },
      }
    );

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
 * Get a single note by ID
 */
export async function getProjectNote(
  projectId: string,
  noteId: string
): Promise<ProjectNote | null> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';

    if (!token || !workspaceId) {
      return null;
    }

    const { data, success } = await apiService.get(
      `/api/v1/private/projects/${projectId}/notes/${noteId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-workspace-id': workspaceId,
        },
      }
    );

    if (!success || !data) {
      return null;
    }

    return data as ProjectNote;
  } catch (error: unknown) {
    logger.error('Error fetching note:', error);
    return null;
  }
}

/**
 * Delete a note
 */
export async function deleteProjectNote(
  projectId: string,
  noteId: string
): Promise<boolean> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';

    if (!token || !workspaceId) {
      return false;
    }

    const { success } = await apiService.delete(
      `/api/v1/private/projects/${projectId}/notes/${noteId}`,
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

// =====================
// 🔹 Master Data APIs for Projects
// =====================

export interface Currency {
  id: number;
  name: string;
  description?: string;
  is_active: boolean;
}

export interface ProjectStatus {
  id: number;
  name: string;
  description?: string;
  is_active: boolean;
}

export interface ProjectPriority {
  id: number;
  name: string;
  description?: string;
  is_active: boolean;
}

export interface TeamMember {
  id: string;
  project_id: string;
  project_name?: string | null;
  employee_id: string;
  employee_name?: string | null;
  employee_code?: string | null;
  employee_email?: string | null;
  is_active: boolean;
  created_at?: string | null;
}

export interface TeamHead {
  id: string;
  project_id: string;
  project_name?: string | null;
  employee_id: string;
  employee_name?: string | null;
  employee_code?: string | null;
  employee_email?: string | null;
  is_active: boolean;
  created_at?: string | null;
}

export interface ProjectManager {
  id: string;
  project_id: string;
  project_name?: string | null;
  employee_id: string;
  employee_name?: string | null;
  employee_code?: string | null;
  employee_email?: string | null;
  is_active: boolean;
  created_at?: string | null;
}

/**
 * Fetch all currencies
 */
export async function fetchCurrencies(): Promise<Currency[]> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';

    if (!token || !workspaceId) {
      return [];
    }

    const { data, success } = await apiService.get(
      API_ENDPOINTS.MASTER_DATA.CURRENCIES,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-workspace-id': workspaceId,
        },
      }
    );

    if (!success || !data) {
      return [];
    }

    return (data as any).masterCurrencies || [];
  } catch (error: unknown) {
    logger.error('Error fetching currencies:', error);
    return [];
  }
}

/**
 * Fetch all project statuses
 */
export async function fetchProjectStatuses(): Promise<ProjectStatus[]> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';

    if (!token || !workspaceId) {
      return [];
    }

    const { data, success } = await apiService.get(
      API_ENDPOINTS.MASTER_DATA.PROJECT_STATUSES,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-workspace-id': workspaceId,
        },
      }
    );

    if (!success || !data) {
      return [];
    }

    return (data as any).masterProjectStatuses || [];
  } catch (error: unknown) {
    logger.error('Error fetching project statuses:', error);
    return [];
  }
}

/**
 * Fetch all project priorities
 */
export async function fetchProjectPriorities(): Promise<ProjectPriority[]> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';

    if (!token || !workspaceId) {
      return [];
    }

    const { data, success } = await apiService.get(
      API_ENDPOINTS.MASTER_DATA.PROJECT_PRIORITIES,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-workspace-id': workspaceId,
        },
      }
    );

    if (!success || !data) {
      return [];
    }

    return (data as any).masterProjectPriorities || [];
  } catch (error: unknown) {
    logger.error('Error fetching project priorities:', error);
    return [];
  }
}

/**
 * Fetch task statuses (separate from project statuses)
 */
export async function fetchTaskStatuses(): Promise<ProjectStatus[]> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';

    if (!token || !workspaceId) {
      return [];
    }

    const { data, success } = await apiService.get(
      API_ENDPOINTS.MASTER_DATA.TASK_STATUSES,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-workspace-id': workspaceId,
        },
      }
    );

    if (!success || !data) {
      return [];
    }

    // Backend response structure: { data: { masterTaskStatuses: [...] }, meta: { message: ... } }
    // Handle both nested (data.data.masterTaskStatuses) and flat (data.masterTaskStatuses) structures
    return (
      (data as any)?.data?.masterTaskStatuses ||
      (data as any).masterTaskStatuses ||
      []
    );
  } catch (error: unknown) {
    logger.error('Error fetching task statuses:', error);
    return [];
  }
}

/**
 * Fetch task priorities (same as project priorities)
 * For now, using project priority endpoint. If separate endpoint exists, update here.
 */
export async function fetchTaskPriorities(): Promise<ProjectPriority[]> {
  // Tasks use the same priority master data as projects
  return fetchProjectPriorities();
}

/**
 * Fetch team members (optionally filtered by projectId)
 */
export async function fetchTeamMembers(
  projectId?: string
): Promise<TeamMember[]> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';

    if (!token || !workspaceId) {
      return [];
    }

    const url = projectId
      ? `${API_ENDPOINTS.PROJECT_TEAM.MEMBERS}?projectId=${projectId}`
      : API_ENDPOINTS.PROJECT_TEAM.MEMBERS;

    const { data, success } = await apiService.get(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        'x-workspace-id': workspaceId,
      },
    });

    if (!success || !data) {
      return [];
    }

    return (data as any).projectTeamMembers || [];
  } catch (error: unknown) {
    logger.error('Error fetching team members:', error);
    return [];
  }
}

/**
 * Fetch team heads (optionally filtered by projectId)
 */
export async function fetchTeamHeads(projectId?: string): Promise<TeamHead[]> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';

    if (!token || !workspaceId) {
      return [];
    }

    const url = projectId
      ? `${API_ENDPOINTS.PROJECT_TEAM.HEADS}?projectId=${projectId}`
      : API_ENDPOINTS.PROJECT_TEAM.HEADS;

    const { data, success } = await apiService.get(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        'x-workspace-id': workspaceId,
      },
    });

    if (!success || !data) {
      return [];
    }

    return (data as any).projectTeamHeads || [];
  } catch (error: unknown) {
    logger.error('Error fetching team heads:', error);
    return [];
  }
}

/**
 * Fetch project managers (optionally filtered by projectId)
 */
export async function fetchProjectManagers(
  projectId?: string
): Promise<ProjectManager[]> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';

    if (!token || !workspaceId) {
      return [];
    }

    const url = projectId
      ? `${API_ENDPOINTS.PROJECT_TEAM.MANAGERS}?projectId=${projectId}`
      : API_ENDPOINTS.PROJECT_TEAM.MANAGERS;

    const { data, success } = await apiService.get(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        'x-workspace-id': workspaceId,
      },
    });

    if (!success || !data) {
      return [];
    }

    return (data as any).projectManagers || [];
  } catch (error: unknown) {
    logger.error('Error fetching project managers:', error);
    return [];
  }
}

// =====================
// 🔹 Employee Basic Info API
// =====================

export interface EmployeeBasicInfo {
  id: string;
  name: string | null;
  profile_pic: string | null;
  employee_code: string | null;
  email: string | null;
}

/**
 * Fetch employee basic information (name, profile pic) by workspace
 */
export async function fetchEmployeeBasicInfo(): Promise<EmployeeBasicInfo[]> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';

    if (!token || !workspaceId) {
      return [];
    }

    const { data, success } = await apiService.get(
      API_ENDPOINTS.EMPLOYEES.BASIC_INFO,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-workspace-id': workspaceId,
        },
      }
    );

    if (!success || !data) {
      return [];
    }

    return (data as any).employees || [];
  } catch (error: unknown) {
    logger.error('Error fetching employee basic info:', error);
    return [];
  }
}

// =====================
// 🔹 Project Tasks APIs
// =====================

export interface ProjectTask {
  id: string;
  project_id: string;
  title: string;
  description?: string;
  status: string; // Backend returns actual status name from master_task_status (e.g., "Yet to Start", "On Going")
  status_name?: string; // Alias for status
  status_id?: number;
  priority: string; // Backend returns actual priority name from master_project_priority (e.g., "High", "Medium")
  priority_name?: string; // Alias for priority
  priority_id?: number;
  estimated_hr?: string;
  actual_hr?: string;
  assigned_to?: string; // Single assignee ID
  assigned_to_name?: string; // Single assignee name (backend returns this)
  assigned_to_profile_pic?: string | null; // Single assignee profile picture (backend returns this)
  assignee_ids?: string[]; // Legacy - for compatibility
  assignee_names?: string[]; // Frontend expects array, will be populated from assigned_to_name
  created_at?: string;
  created_by?: string;
}

export interface CreateTaskPayload {
  title: string;
  description?: string;
  status: string; // Accept any string - backend will normalize and match against master_task_status table
  priority: string; // Accept any string - backend will normalize and match against master_project_priority table
  estimatedHr?: string;
  actualHr?: string;
  assignedTo?: string; // Single employee ID (UUID) - backend expects singular, not array
  assigneeIds?: string[]; // Deprecated - use assignedTo instead
}

export interface UpdateTaskPayload {
  title?: string;
  description?: string;
  status?: string; // Accept any string - backend will normalize and match against master_task_status table
  priority?: string; // Accept any string - backend will normalize and match against master_project_priority table
  estimatedHr?: string;
  actualHr?: string;
  assignedTo?: string; // Single employee ID (UUID) - backend expects singular, not array
  assigneeIds?: string[]; // Deprecated - use assignedTo instead
}

/**
 * Get all tasks for a project
 */
export async function getProjectTasks(
  projectId: string
): Promise<ProjectTask[]> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';

    if (!token || !workspaceId) {
      return [];
    }

    const { data, success } = await apiService.get(
      `/api/v1/private/projects/${projectId}/tasks`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-workspace-id': workspaceId,
        },
      }
    );

    if (!success || !data) {
      return [];
    }

    // Backend returns: { data: { data: [...] }, meta: {...} }
    // Handle nested structure like notes API
    let tasksArray: ProjectTask[] = [];
    if (Array.isArray(data)) {
      tasksArray = data;
    } else if (data && typeof data === 'object' && 'data' in data) {
      if (Array.isArray(data.data)) {
        tasksArray = data.data;
      } else if (
        data.data &&
        typeof data.data === 'object' &&
        'data' in data.data &&
        Array.isArray(data.data.data)
      ) {
        // Handle double nested: { data: { data: [...] } }
        tasksArray = data.data.data;
      }
    }

    logger.log(
      '[getProjectTasks] Extracted tasks array:',
      tasksArray.length,
      'tasks'
    );
    return tasksArray;
  } catch (error: unknown) {
    logger.error('[getProjectTasks] Error fetching tasks:', error);
    return [];
  }
}

/**
 * Get a single task by ID
 */
export async function getProjectTask(
  projectId: string,
  taskId: string
): Promise<ProjectTask | null> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';

    if (!token || !workspaceId) {
      return null;
    }

    const { data, success } = await apiService.get(
      `/api/v1/private/projects/${projectId}/tasks/${taskId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-workspace-id': workspaceId,
        },
      }
    );

    if (!success || !data) {
      return null;
    }

    // Backend returns: { data: task, meta: {...} }
    // Handle nested structure similar to list API
    let taskData: ProjectTask | null = null;
    if (data && typeof data === 'object') {
      if ('data' in data) {
        // Handle nested: { data: {...} }
        const innerData = (data as any).data;
        // Check if it's double nested: { data: { data: {...} } }
        if (innerData && typeof innerData === 'object' && 'data' in innerData) {
          taskData = innerData.data as ProjectTask;
        } else {
          taskData = innerData as ProjectTask;
        }
      } else {
        // Direct task object
        taskData = data as ProjectTask;
      }
    }

    // Log only for debugging if needed
    if (taskData && taskData.assigned_to && !taskData.assigned_to_name) {
      logger.warn(
        '[getProjectTask] Task has assigned_to but no assignee name found:',
        {
          taskId: taskData.id,
          assigned_to: taskData.assigned_to,
        }
      );
    }

    return taskData;
  } catch (error: unknown) {
    logger.error('[getProjectTask] Error fetching task:', error);
    return null;
  }
}

/**
 * Create a new task for a project
 */
export async function createProjectTask(
  projectId: string,
  payload: CreateTaskPayload
): Promise<{ success: boolean; message?: string; taskId?: string }> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';

    if (!token || !workspaceId) {
      return { success: false, message: 'Authentication required' };
    }

    const {
      success,
      message,
      data: respData,
    } = await apiService.post(
      `/api/v1/private/projects/${projectId}/tasks`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-workspace-id': workspaceId,
        },
      }
    );

    const serverMessage =
      message || (respData as any)?.message || (respData as any)?.meta?.message;
    const createdId = (respData as any)?.taskId || (respData as any)?.id;

    return { success, message: serverMessage, taskId: createdId };
  } catch (error: any) {
    const errorMessage =
      error?.response?.data?.message || error?.message || 'Request failed';
    return { success: false, message: errorMessage };
  }
}

/**
 * Update a task
 */
export async function updateProjectTask(
  projectId: string,
  taskId: string,
  payload: UpdateTaskPayload
): Promise<{ success: boolean; message?: string }> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';

    if (!token || !workspaceId) {
      return { success: false, message: 'Authentication required' };
    }

    const {
      success,
      message,
      data: resp,
    } = await apiService.put(
      `/api/v1/private/projects/${projectId}/tasks/${taskId}`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-workspace-id': workspaceId,
        },
      }
    );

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
 * Delete a task
 */
export async function deleteProjectTask(
  projectId: string,
  taskId: string
): Promise<boolean> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';

    if (!token || !workspaceId) {
      return false;
    }

    const { success } = await apiService.delete(
      `/api/v1/private/projects/${projectId}/tasks/${taskId}`,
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
