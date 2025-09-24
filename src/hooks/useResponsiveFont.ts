// src/hooks/useResponsiveFont.ts
import { useMediaQuery, Theme } from '@mui/material';

const useResponsiveFont = () => {
  const isMobile = useMediaQuery((theme: Theme) =>
    theme.breakpoints.down('sm')
  );
  const isTablet = useMediaQuery((theme: Theme) =>
    theme.breakpoints.between('sm', 'md')
  );

  const heading = isMobile ? 16 : isTablet ? 18 : 18; // slightly larger desktop heading
  const button = isMobile ? 12 : isTablet ? 14 : 16;
  const text = isMobile ? 12 : isTablet ? 13 : 14;
  const icon = isMobile ? 16 : isTablet ? 18 : 20;

  return { heading, button, text, icon };
};

export default useResponsiveFont;
