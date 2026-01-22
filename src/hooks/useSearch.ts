import { useState, useEffect, useMemo, useCallback } from 'react';

export interface UseSearchOptions<T> {
  data: T[];
  searchFields: (keyof T)[];
  onSearchChange?: (searchTerm: string) => void;
  debounceMs?: number;
}

export interface UseSearchReturn<T> {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  filteredData: T[];
  resetSearch: () => void;
}

/**
 * Custom hook for search functionality with debouncing
 */
export function useSearch<T extends Record<string, any>>({
  data,
  searchFields,
  onSearchChange,
  debounceMs = 300,
}: UseSearchOptions<T>): UseSearchReturn<T> {
  const [searchTerm, setSearchTermState] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');

  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
      onSearchChange?.(searchTerm);
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [searchTerm, debounceMs, onSearchChange]);

  const filteredData = useMemo(() => {
    if (!debouncedSearchTerm.trim()) {
      return data;
    }

    const normalized = debouncedSearchTerm.trim().toLowerCase();
    return data.filter((item) =>
      searchFields.some((field) => {
        const value = item[field];
        if (value === null || value === undefined) return false;
        return String(value).toLowerCase().includes(normalized);
      })
    );
  }, [data, debouncedSearchTerm, searchFields]);

  const setSearchTerm = useCallback((term: string) => {
    setSearchTermState(term);
  }, []);

  const resetSearch = useCallback(() => {
    setSearchTermState('');
    setDebouncedSearchTerm('');
  }, []);

  return {
    searchTerm,
    setSearchTerm,
    filteredData,
    resetSearch,
  };
}
