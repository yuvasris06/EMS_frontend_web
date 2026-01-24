import { useState, useCallback, useMemo, useEffect } from 'react';

export interface UsePaginationOptions {
  rowsPerPage?: number;
  totalItems: number;
  onPageChange?: (page: number) => void;
}

export interface UsePaginationReturn {
  page: number;
  totalPages: number;
  setPage: (page: number) => void;
  handlePageChange: (event: React.ChangeEvent<unknown>, value: number) => void;
  displayedFrom: number;
  displayedTo: number;
  resetPage: () => void;
}

/**
 * Custom hook for pagination logic
 */
export function usePagination({
  rowsPerPage = 10,
  totalItems,
  onPageChange,
}: UsePaginationOptions): UsePaginationReturn {
  const [page, setPageState] = useState(1);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(totalItems / rowsPerPage)),
    [totalItems, rowsPerPage]
  );

  const setPage = useCallback(
    (newPage: number) => {
      const validPage = Math.max(1, Math.min(newPage, totalPages));
      setPageState(validPage);
      onPageChange?.(validPage);
    },
    [totalPages, onPageChange]
  );

  const handlePageChange = useCallback(
    (_event: React.ChangeEvent<unknown>, value: number) => {
      setPage(value);
    },
    [setPage]
  );

  const displayedFrom = useMemo(
    () => (totalItems === 0 ? 0 : (page - 1) * rowsPerPage + 1),
    [totalItems, page, rowsPerPage]
  );

  const displayedTo = useMemo(
    () => Math.min(page * rowsPerPage, totalItems),
    [page, rowsPerPage, totalItems]
  );

  const resetPage = useCallback(() => {
    setPageState(1);
  }, []);

  // Reset to page 1 if current page exceeds total pages
  useEffect(() => {
    if (page > totalPages && totalPages > 0) {
      setPageState(1);
    }
  }, [page, totalPages]);

  return {
    page: Math.min(page, totalPages),
    totalPages,
    setPage,
    handlePageChange,
    displayedFrom,
    displayedTo,
    resetPage,
  };
}
