import { apiService } from './api';
import { API_ENDPOINTS, AUTH_CONFIG } from '../constants/api';
import { AssetRecord, AssetViewResponse } from '../types/asset';

// =====================
// 🔹 Types
// =====================

// Create Asset Payload (Backend Contract)
// Note: createdBy and workspaceId are extracted from token/headers by backend
export type CreateAssetPayload = {
  assetName: string;
  modelName?: string;
  category?: string;
  assetType?: string;
  uniqueId: string;
  assignedFrom?: string;
  amount?: number;
  identificationName?: string;
  identificationType?: string;
  assignedTo?: string;
  maintainedBy?: string;
  assignedBy?: string;
  remark?: string;
  images?: {
    documentUrl: string;
    metaData?: object;
  }[];
};

// Update Asset Payload (can be partial)
export type UpdateAssetPayload = {
  assetName?: string;
  modelName?: string;
  category?: string;
  assetType?: string;
  uniqueId?: string;
  assignedFrom?: string;
  amount?: number;
  identificationName?: string;
  identificationType?: string;
  assignedTo?: string;
  maintainedBy?: string;
  assignedBy?: string;
  remark?: string;
  images?: {
    documentUrl: string;
    metaData?: object;
  }[];
  updatedBy?: string;
};

// Asset List Response (matches backend pagination structure)
export interface AssetListResponse {
  page?: AssetRecord[];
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
 * Create a new asset
 */
export async function createAsset(
  data: CreateAssetPayload
): Promise<{ success: boolean; message?: string; assetId?: string }> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';

    if (!token || !workspaceId) {
      return { success: false, message: 'Authentication required' };
    }

    // Backend extracts workspaceId from headers and createdBy from token
    // So we don't include them in the payload
    const { success, message, data: respData } = await apiService.post(
      API_ENDPOINTS.ASSETS.CREATE,
      data,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-workspace-id': workspaceId,
        },
      }
    );

    // Backend returns: { assetId, assetTag, workspaceId, message, meta: { message } }
    const serverMessage =
      message ||
      (respData as any)?.message ||
      (respData as any)?.meta?.message;
    const createdId =
      (respData as any)?.assetId ||
      (respData as any)?.id;
    
    return { success, message: serverMessage, assetId: createdId };
  } catch (error: any) {
    const errorMessage = error?.response?.data?.message || error?.message || 'Request failed';
    return { success: false, message: errorMessage };
  }
}

/**
 * Get asset by ID
 * Backend returns: { employeeBasicDetails, images, ...assetDetails, allocationHistory }
 */
export async function getAssetById(id: string): Promise<AssetViewResponse | null> {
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

    const { data, success } = await apiService.get(API_ENDPOINTS.ASSETS.VIEW(id), { headers });

    if (!success || !data) {
      return null;
    }

    // Backend returns: { employeeBasicDetails, images, ...assetDetails, allocationHistory }
    // The handleResponse wraps it, so response.data should be the full object
    return data as AssetViewResponse;
  } catch (error: unknown) {
    return null;
  }
}

/**
 * Update an asset
 */
export async function updateAsset(
  id: string,
  data: UpdateAssetPayload
): Promise<{ success: boolean; message?: string }> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';
    const userId = localStorage.getItem('userId') ?? '';

    // Ensure updatedBy is set
    const payload: UpdateAssetPayload = {
      ...data,
      updatedBy: data.updatedBy || userId,
    };

    const { success, message, data: resp } = await apiService.put(
      API_ENDPOINTS.ASSETS.UPDATE(id),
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
      message: message || (resp as any)?.message || (resp as any)?.meta?.message 
    };
  } catch (error) {
    return { success: false, message: 'Request failed' };
  }
}

/**
 * Delete an asset
 */
export async function deleteAsset(id: string): Promise<boolean> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';
    const userId = localStorage.getItem('userId') ?? '';

    const { success } = await apiService.deleteWithBody(
      API_ENDPOINTS.ASSETS.DELETE(id),
      { workspaceId, deleted_by: userId },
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
 * Fetch assets list with pagination and filters
 * Returns the full response object (like employee service) for flexibility
 */
export async function fetchAssets(
  page = 1,
  limit = 10,
  filters?: { 
    search?: string; 
    sort?: string;
    category?: string;
    assetType?: string;
    status?: string;
  }
): Promise<any> {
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
    if (filters?.category) params.set('category', String(filters.category));
    if (filters?.assetType) params.set('assetType', String(filters.assetType));
    if (filters?.status) params.set('status', String(filters.status));

    const url = `${API_ENDPOINTS.ASSETS.LIST}?${params.toString()}`;

    const { data, success } = await apiService.get(
      url,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-workspace-id': workspaceId,
        },
      }
    );

    if (!success) {
      return {};
    }

    // Backend returns: { page: [...], count, totalCount, ...pagination fields, meta: { message } }
    // The handleResponse wraps it, so response.data should be the full object
    // Components should handle: data?.page || data?.assets || []
    return data ?? {};
  } catch (error: any) {
    return {};
  }
}

