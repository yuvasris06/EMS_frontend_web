// src/hooks/useResponsiveFont.ts
import { useMediaQuery, Theme } from '@mui/material';
import {
  TYPOGRAPHY_TOKENS,
  SPACING_TOKENS,
  CARD_HEIGHT_TOKENS,
} from '../constants/typography';

const useResponsiveFont = () => {
  const isMobile = useMediaQuery((theme: Theme) =>
    theme.breakpoints.down('sm')
  );
  const isTablet = useMediaQuery((theme: Theme) =>
    theme.breakpoints.between('sm', 'md')
  );
  const isDesktop = useMediaQuery((theme: Theme) =>
    theme.breakpoints.up('lg')
  );

  const device = isMobile ? 'mobile' : isTablet ? 'tablet' : 'desktop';

  return {
    heading: TYPOGRAPHY_TOKENS.heading[device],
    button: TYPOGRAPHY_TOKENS.button[device],
    text: TYPOGRAPHY_TOKENS.text[device],
    icon: TYPOGRAPHY_TOKENS.icon[device],
    smallText: TYPOGRAPHY_TOKENS.smallText[device],
    spacing: {
      xs: SPACING_TOKENS.xs[device],
      sm: SPACING_TOKENS.sm[device],
      md: SPACING_TOKENS.md[device],
      lg: SPACING_TOKENS.lg[device],
    },
    cardHeight: {
      xs: CARD_HEIGHT_TOKENS.xs[device],
      sm: CARD_HEIGHT_TOKENS.sm[device],
      md: CARD_HEIGHT_TOKENS.md[device],
    },
    isMobile,
    isTablet,
    isDesktop,
  };
};

export default useResponsiveFont;
