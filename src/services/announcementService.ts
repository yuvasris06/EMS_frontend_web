import { API_ENDPOINTS, AUTH_CONFIG } from '../constants/api';
import { Announcement } from '../types/announcement';

import { apiService } from './api';

// =====================
// 🔹 Types
// =====================

// Create Announcement Payload (Backend Contract)
export type CreateAnnouncementPayload = {
  title: string;
  description?: string;
  scheduledDate?: string;
  targetType: 'all' | 'department' | 'employee';
  targetIds?: string[];
  attachments?: {
    documentUrl: string;
    fileName?: string;
    fileSize?: number;
    fileType?: string;
    metaData?: object;
  }[];
};

// Backend API Response Types
interface CreateAnnouncementResponse {
  announcementId?: string;
  workspaceId?: string;
  message?: string;
}

interface BackendAnnouncement {
  id: string;
  workspace_id?: string;
  title: string;
  description?: string;
  scheduled_date?: string | null;
  target_type: 'all' | 'department' | 'employee';
  target_ids?: string[];
  target_department_names?: string[];
  target_employee_names?: string[];
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
  announcement_attachments?: any[];
}

interface BackendAnnouncementListResponse {
  page?: BackendAnnouncement[];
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

// Announcement List Response (matches backend pagination structure)
export interface AnnouncementListResponse {
  page?: Announcement[];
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

// =====================
// 🔹 CRUD APIs
// =====================

/**
 * Create a new announcement
 */
export async function createAnnouncement(
  data: CreateAnnouncementPayload
): Promise<{ success: boolean; message?: string; announcementId?: string }> {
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
    } = await apiService.post<CreateAnnouncementResponse>(
      API_ENDPOINTS.ANNOUNCEMENTS.CREATE,
      data,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-workspace-id': workspaceId,
        },
      }
    );

    if (success && respData) {
      return {
        success: true,
        message:
          respData.message || message || 'Announcement created successfully',
        announcementId: respData.announcementId,
      };
    }

    return {
      success: false,
      message: message || 'Failed to create announcement',
    };
  } catch (error: unknown) {
    if (error instanceof Error) {
      return { success: false, message: error.message };
    }
    return { success: false, message: 'An unexpected error occurred' };
  }
}

/**
 * Get all announcements with pagination
 */
export async function getAnnouncements(params?: {
  offset?: number;
  limit?: number;
  search?: string;
  sort?: string;
}): Promise<AnnouncementListResponse | null> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';

    if (!token || !workspaceId) {
      return null;
    }

    const queryParams = new URLSearchParams();
    if (params?.offset !== undefined)
      queryParams.append('offset', params.offset.toString());
    if (params?.limit !== undefined)
      queryParams.append('limit', params.limit.toString());
    if (params?.search) queryParams.append('search', params.search);
    if (params?.sort) queryParams.append('sort', params.sort);

    const url = `${API_ENDPOINTS.ANNOUNCEMENTS.LIST}?${queryParams.toString()}`;

    const { success, data } =
      await apiService.get<BackendAnnouncementListResponse>(url, {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-workspace-id': workspaceId,
        },
      });

    if (success && data) {
      // Transform backend response to match frontend Announcement type
      const transformedPage: Announcement[] = (data.page || []).map(
        (ann: BackendAnnouncement) => {
          const assignedType: 'all' | 'department' | 'user' =
            ann.target_type === 'all'
              ? 'all'
              : ann.target_type === 'department'
                ? 'department'
                : 'user';

          // Resolve assigned value from backend-resolved names
          let assignedValue = 'All';
          if (
            ann.target_type === 'department' &&
            ann.target_department_names &&
            ann.target_department_names.length > 0
          ) {
            assignedValue = ann.target_department_names.join(', ');
          } else if (
            ann.target_type === 'employee' &&
            ann.target_employee_names &&
            ann.target_employee_names.length > 0
          ) {
            assignedValue = ann.target_employee_names.join(', ');
          } else if (ann.target_type !== 'all') {
            assignedValue =
              ann.target_type === 'department'
                ? 'No departments'
                : 'No employees';
          }

          return {
            id: ann.id,
            announcementName: ann.title,
            title: ann.title, // Preserve for consistency
            description: ann.description || '',
            createdAt: ann.created_at || new Date().toISOString(),
            scheduledDate: ann.scheduled_date || undefined,
            targetType: ann.target_type,
            targetIds: ann.target_ids || [],
            targetDepartmentNames: ann.target_department_names || [],
            targetEmployeeNames: ann.target_employee_names || [],
            assigned: {
              type: assignedType,
              value: assignedValue,
            },
            attachments: (ann.announcement_attachments || []).map(
              (att: any) => ({
                id: att.id,
                documentUrl: att.document_url,
                fileName: att.file_name,
                fileSize: att.file_size,
                fileType: att.file_type,
                metaData: att.meta_data,
              })
            ),
          };
        }
      );

      return {
        ...data,
        page: transformedPage,
      };
    }

    return null;
  } catch (error: unknown) {
    if (error instanceof Error) {
      console.error('Error fetching announcements:', error.message);
    }
    return null;
  }
}

/**
 * Get a single announcement by ID
 */
export async function getAnnouncementById(
  id: string
): Promise<Announcement | null> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';

    if (!token || !workspaceId) {
      return null;
    }

    const { success, data } = await apiService.get<BackendAnnouncement>(
      API_ENDPOINTS.ANNOUNCEMENTS.VIEW(id),
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-workspace-id': workspaceId,
        },
      }
    );

    if (success && data) {
      // Transform backend response to match frontend Announcement type
      const assignedType: 'all' | 'department' | 'user' =
        data.target_type === 'all'
          ? 'all'
          : data.target_type === 'department'
            ? 'department'
            : 'user';

      // Resolve assigned value from backend-resolved names
      let assignedValue = 'All';
      if (
        data.target_type === 'department' &&
        data.target_department_names &&
        data.target_department_names.length > 0
      ) {
        assignedValue = data.target_department_names.join(', ');
      } else if (
        data.target_type === 'employee' &&
        data.target_employee_names &&
        data.target_employee_names.length > 0
      ) {
        assignedValue = data.target_employee_names.join(', ');
      } else if (data.target_type !== 'all') {
        assignedValue =
          data.target_type === 'department' ? 'No departments' : 'No employees';
      }

      return {
        id: data.id,
        announcementName: data.title,
        title: data.title, // Preserve for consistency
        description: data.description || '',
        createdAt: data.created_at || new Date().toISOString(),
        scheduledDate: data.scheduled_date || undefined,
        targetType: data.target_type,
        targetIds: data.target_ids || [],
        targetDepartmentNames: data.target_department_names || [],
        targetEmployeeNames: data.target_employee_names || [],
        assigned: {
          type: assignedType,
          value: assignedValue,
        },
        attachments: (data.announcement_attachments || []).map((att: any) => ({
          id: att.id,
          documentUrl: att.document_url,
          fileName: att.file_name,
          fileSize: att.file_size,
          fileType: att.file_type,
          metaData: att.meta_data,
        })),
      };
    }

    return null;
  } catch (error: unknown) {
    if (error instanceof Error) {
      console.error('Error fetching announcement:', error.message);
    }
    return null;
  }
}

/**
 * Update an existing announcement
 */
export async function updateAnnouncement(
  id: string,
  data: Partial<CreateAnnouncementPayload>
): Promise<{ success: boolean; message?: string; announcementId?: string }> {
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
    } = await apiService.put<CreateAnnouncementResponse>(
      API_ENDPOINTS.ANNOUNCEMENTS.UPDATE(id),
      data,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-workspace-id': workspaceId,
        },
      }
    );

    if (success && respData) {
      return {
        success: true,
        message:
          respData.message || message || 'Announcement updated successfully',
        announcementId: respData.announcementId || id,
      };
    }

    return {
      success: false,
      message: message || 'Failed to update announcement',
    };
  } catch (error: unknown) {
    if (error instanceof Error) {
      return { success: false, message: error.message };
    }
    return { success: false, message: 'An unexpected error occurred' };
  }
}

/**
 * Delete an announcement
 */
export async function deleteAnnouncement(
  id: string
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
      data: respData,
    } = await apiService.delete<CreateAnnouncementResponse>(
      API_ENDPOINTS.ANNOUNCEMENTS.DELETE(id),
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
        message ||
        respData?.message ||
        (success
          ? 'Announcement deleted successfully'
          : 'Failed to delete announcement'),
    };
  } catch (error: unknown) {
    if (error instanceof Error) {
      return { success: false, message: error.message };
    }
    return { success: false, message: 'An unexpected error occurred' };
  }
}
