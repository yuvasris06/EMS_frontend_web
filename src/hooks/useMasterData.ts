import { useState, useCallback, useEffect, useRef } from 'react';
import { toast } from 'react-toastify';

import { API_ENDPOINTS } from '../constants/api';
import { apiService } from '../services/api';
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
  const isFetchingRef = useRef(false);
  const lastFetchTimeRef = useRef<number>(0);
  const lastFetchedEndpointRef = useRef<string | null>(null);

  const fetchData = useCallback(async () => {
    const now = Date.now();
    const timeSinceLastFetch = now - lastFetchTimeRef.current;

    // Prevent duplicate concurrent calls
    if (isFetchingRef.current) {
      console.log(`⏸️ ${entityName} fetch already in progress, skipping...`);
      return;
    }

    // Prevent fetching the same endpoint within 500ms (React StrictMode protection)
    if (
      lastFetchedEndpointRef.current === fetchEndpoint &&
      timeSinceLastFetch < 500
    ) {
      console.log(
        `⏸️ ${entityName} fetch skipped (duplicate call within ${timeSinceLastFetch}ms)`
      );
      return;
    }

    try {
      isFetchingRef.current = true;
      lastFetchedEndpointRef.current = fetchEndpoint;
      lastFetchTimeRef.current = now;
      setLoading(true);
      const workspaceId = localStorage.getItem('workspaceId');

      console.log(`📋 Fetching ${entityName} list from:`, fetchEndpoint);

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

      console.log(`📋 ${entityName} list response:`, response);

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
      // Reset the refs on error so we can retry
      lastFetchedEndpointRef.current = null;
      lastFetchTimeRef.current = 0;
    } finally {
      setLoading(false);
      isFetchingRef.current = false;
    }
  }, [fetchEndpoint, transformResponse, entityName]);

  const deleteRecord = useCallback(
    async (workspaceId: string) => {
      try {
        const workspaceIdHeader = localStorage.getItem('workspaceId');
        const deleteUrl = deleteEndpoint(workspaceId);

        console.log(`🗑️ Deleting ${entityName} with ID:`, workspaceId);
        console.log(`🗑️ Delete URL:`, deleteUrl);

        const response = await apiService.delete(deleteUrl, {
          headers: workspaceIdHeader
            ? { 'x-workspace-id': workspaceIdHeader }
            : undefined,
        });

        if (response.success) {
          toast.success(`${entityName} removed successfully`);
          await fetchData(); // Refresh list
        } else {
          toast.error(
            response.message || `Failed to remove ${entityName.toLowerCase()}`
          );
        }
      } catch (error: any) {
        console.error(`❌ Error deleting ${entityName}:`, error);
        toast.error(
          error.message || `Failed to remove ${entityName.toLowerCase()}`
        );
        throw error;
      }
    },
    [deleteEndpoint, entityName, fetchData]
  );

  useEffect(() => {
    // Fetch data on mount or when endpoint changes
    // The fetchData function has built-in protection against duplicate calls
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchEndpoint]); // Only depend on fetchEndpoint, not fetchData

  return {
    records,
    loading,
    fetchData,
    deleteRecord,
  };
}
