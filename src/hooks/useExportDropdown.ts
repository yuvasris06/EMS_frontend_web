import { useState, useCallback } from 'react';

export interface ExportOption {
  key: string;
  label: string;
  icon: React.ReactNode;
  handler: () => void | Promise<void>;
}

export interface UseExportDropdownProps {
  options: ExportOption[];
}

export interface UseExportDropdownReturn {
  exportMenuAnchor: null | HTMLElement;
  exportMenuOpen: boolean;
  handleExportClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
  handleExportClose: () => void;
  handleExportSelect: (key: string) => void;
}

/**
 * Common export dropdown hook that can be used across different pages
 * Each page can configure their own export options and handlers
 */
export const useExportDropdown = ({
  options,
}: UseExportDropdownProps): UseExportDropdownReturn => {
  const [exportMenuAnchor, setExportMenuAnchor] = useState<null | HTMLElement>(
    null
  );
  const exportMenuOpen = Boolean(exportMenuAnchor);

  const handleExportClick = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      setExportMenuAnchor(event.currentTarget);
    },
    []
  );

  const handleExportClose = useCallback(() => {
    setExportMenuAnchor(null);
  }, []);

  const handleExportSelect = useCallback(
    (key: string) => {
      const option = options.find(opt => opt.key === key);
      if (option) {
        // Execute the handler
        const result = option.handler();

        // Handle async handlers
        if (result && typeof result.then === 'function') {
          result.catch(console.error);
        }
      }
      handleExportClose();
    },
    [options, handleExportClose]
  );

  return {
    exportMenuAnchor,
    exportMenuOpen,
    handleExportClick,
    handleExportClose,
    handleExportSelect,
  };
};
