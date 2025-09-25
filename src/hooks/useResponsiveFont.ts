// src/hooks/useResponsiveFont.ts
import { useMediaQuery, Theme } from '@mui/material';

const useResponsiveFont = () => {
  const isMobile = useMediaQuery((theme: Theme) =>
    theme.breakpoints.down('sm')
  );
  const isTablet = useMediaQuery((theme: Theme) =>
    theme.breakpoints.between('sm', 'md')
  );
  const isDesktop = useMediaQuery((theme: Theme) => theme.breakpoints.up('lg'));

  // Font sizes based on screen size
  const heading = isMobile ? 16 : isTablet ? 18 : isDesktop ? 20 : 18;
  const button = isMobile ? 12 : isTablet ? 14 : isDesktop ? 16 : 14;
  const text = isMobile ? 12 : isTablet ? 13 : isDesktop ? 14 : 13;
  const icon = isMobile ? 16 : isTablet ? 18 : isDesktop ? 20 : 18;
  const smallText = isMobile ? 10 : isTablet ? 11 : isDesktop ? 12 : 11;

  // Spacing based on screen size
  const spacing = {
    xs: isMobile ? 1 : isTablet ? 1.5 : 2,
    sm: isMobile ? 1.5 : isTablet ? 2 : 2.5,
    md: isMobile ? 2 : isTablet ? 2.5 : 3,
    lg: isMobile ? 2.5 : isTablet ? 3 : 3.5,
  };

  // Card dimensions
  const cardHeight = {
    xs: isMobile ? 240 : isTablet ? 280 : 320,
    sm: isMobile ? 280 : isTablet ? 320 : 360,
    md: isMobile ? 320 : isTablet ? 360 : 400,
  };

  return {
    heading,
    button,
    text,
    icon,
    smallText,
    spacing,
    cardHeight,
    isMobile,
    isTablet,
    isDesktop,
  };
};

export default useResponsiveFont;
