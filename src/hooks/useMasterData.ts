import { useState, useCallback, useEffect } from 'react';
import { toast } from 'react-toastify';
import { apiService } from '../services/api';
import { API_ENDPOINTS } from '../constants/api';
import { formatTableDate } from '../utils/dateFormatter';

export interface MasterDataRecord {
  id: number;
  name: string;
  workspaceId: string;
  createdOn: string;
  updatedOn: string;
  description: string;
}

export interface UseMasterDataOptions<T extends MasterDataRecord> {
  fetchEndpoint: string;
  deleteEndpoint: (id: string) => string;
  transformResponse: (data: any) => T[];
  entityName: string;
}

export interface UseMasterDataReturn<T extends MasterDataRecord> {
  records: T[];
  loading: boolean;
  fetchData: () => Promise<void>;
  deleteRecord: (workspaceId: string) => Promise<void>;
}

/**
 * Custom hook for master data operations (Department, Designation, etc.)
 */
export function useMasterData<T extends MasterDataRecord>({
  fetchEndpoint,
  deleteEndpoint,
  transformResponse,
  entityName,
}: UseMasterDataOptions<T>): UseMasterDataReturn<T> {
  const [records, setRecords] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const workspaceId = localStorage.getItem('workspaceId');
      const response = await apiService.get<{
        [key: string]: Array<{
          id: number;
          name: string;
          description: string | null;
          workspaceDepartmentId?: string;
          workspaceDesignationId?: string;
          createdOn: string | null;
          updatedOn: string | null;
        }>;
      }>(fetchEndpoint, {
        headers: workspaceId ? { 'x-workspace-id': workspaceId } : undefined,
      });

      if (response.success && response.data) {
        const transformed = transformResponse(response.data);
        setRecords(transformed);
      } else {
        setRecords([]);
      }
    } catch (error: any) {
      toast.error(
        error.message || `Failed to load ${entityName.toLowerCase()}s`
      );
      setRecords([]);
    } finally {
      setLoading(false);
    }
  }, [fetchEndpoint, transformResponse, entityName]);

  const deleteRecord = useCallback(
    async (workspaceId: string) => {
      try {
        const response = await apiService.delete(deleteEndpoint(workspaceId));

        if (response.success) {
          toast.success(`${entityName} removed successfully`);
          await fetchData(); // Refresh list
        } else {
          toast.error(
            response.message || `Failed to remove ${entityName.toLowerCase()}`
          );
        }
      } catch (error: any) {
        toast.error(
          error.message || `Failed to remove ${entityName.toLowerCase()}`
        );
        throw error;
      }
    },
    [deleteEndpoint, entityName, fetchData]
  );

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    records,
    loading,
    fetchData,
    deleteRecord,
  };
}
