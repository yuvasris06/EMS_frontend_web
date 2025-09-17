import type { SxProps, Theme } from '@mui/material/styles';

const PRIMARY_COLOR = '#3F51B5';

export const COMMON_STYLES = {
  field: {
    mb: { xs: 1.1, sm: 2 },
    '& .MuiOutlinedInput-root': {
      borderRadius: { xs: 2, sm: 3 },
      transition: 'all 0.3s ease',
      backgroundColor: '#fafafa',
      fontSize: { xs: 13.5, sm: 16 },
      '&:hover .MuiOutlinedInput-notchedOutline': {
        borderColor: '#3F51B5',
      },
      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
        borderColor: '#6a8ee0',
        boxShadow: '0 0 4px rgba(106,142,224,0.2)',
      },
    },
    '& .MuiInputBase-input': {
      padding: { xs: '10px 11px', sm: '12px 14px' },
      fontSize: { xs: 13.5, sm: 16 },
      fontWeight: 500,
      '::placeholder': {
        fontSize: { xs: 12, sm: 13 },
        fontWeight: 500,
        color: '#888',
        opacity: 1,
      },
    },
    '& .MuiInputLabel-root': {
      fontSize: { xs: 13.2, sm: 16 },
      fontWeight: 500,
      color: '#000',
    },
    '& .MuiInputLabel-root.Mui-focused': { color: '#6a8ee0' },
  },

  // ✅ UPDATED: Base button styles
  button: {
    py: { xs: 1.1, sm: 1.5 },
    mt: { xs: 1.5, sm: 2 },
    borderRadius: 2,
    fontWeight: 700,
    fontSize: { xs: 15, sm: 16 },
    minHeight: { xs: 40, sm: 48 },
    textTransform: 'none',
    boxShadow: '0px 6px 16px #3F51B580',
    transition: 'all 0.3s ease',
  },

  // ✅ ADDED: Static button variants
  buttonDisabled: {
    py: { xs: 1.1, sm: 1.5 },
    mt: { xs: 1.5, sm: 2 },
    borderRadius: 2,
    fontWeight: 700,
    fontSize: { xs: 15, sm: 16 },
    minHeight: { xs: 40, sm: 48 },
    textTransform: 'none',
    transition: 'all 0.3s ease',
    backgroundColor: '#ccc',
    color: '#fff',
    boxShadow: 'none',
    '&:hover': {
      backgroundColor: '#bbb',
    },
    '&:disabled': {
      backgroundColor: '#ccc',
      color: '#999',
      opacity: 0.6,
    },
  },

  buttonEnabled: {
    py: { xs: 1.1, sm: 1.5 },
    mt: { xs: 1.5, sm: 2 },
    borderRadius: 2,
    fontWeight: 700,
    fontSize: { xs: 15, sm: 16 },
    minHeight: { xs: 40, sm: 48 },
    textTransform: 'none',
    transition: 'all 0.3s ease',
    backgroundColor: PRIMARY_COLOR,
    color: '#fff',
    boxShadow: '0px 6px 16px #3F51B580',
    '&:hover': {
      backgroundColor: '#303F9F',
      boxShadow: '0px 8px 20px #3F51B5A0',
    },
    '&:disabled': {
      backgroundColor: PRIMARY_COLOR,
      color: '#fff',
      opacity: 1,
    },
  },

  buttonLoading: {
    py: { xs: 1.1, sm: 1.5 },
    mt: { xs: 1.5, sm: 2 },
    borderRadius: 2,
    fontWeight: 700,
    fontSize: { xs: 15, sm: 16 },
    minHeight: { xs: 40, sm: 48 },
    textTransform: 'none',
    transition: 'all 0.3s ease',
    backgroundColor: PRIMARY_COLOR,
    color: '#fff',
    boxShadow: '0px 6px 16px #3F51B580',
    '&:disabled': {
      backgroundColor: PRIMARY_COLOR,
      color: '#fff',
      opacity: 1,
    },
  },
};

// ✅ ADDED: Dynamic button style function
export const getButtonStyles = (
  isEmailValid: boolean,
  hasEmail: boolean,
  isLoading: boolean
): SxProps<Theme> => {
  if (isLoading) {
    return COMMON_STYLES.buttonLoading;
  }

  if (hasEmail && isEmailValid) {
    return COMMON_STYLES.buttonEnabled;
  }

  return COMMON_STYLES.buttonDisabled;
};

// ✅ ADDED: Loading spinner container styles
export const LOADING_STYLES = {
  container: {
    display: 'flex',
    alignItems: 'center',
  },
  spinner: {
    color: '#fff',
    mr: 1,
  },
  text: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 600,
  },
};

// ✅ ADDED: Error text styles
export const ERROR_STYLES = {
  text: {
    color: '#d32f2f',
    mt: 0.5,
    fontSize: 13,
  },
};

// ✅ ADDED: Container and layout styles (if you want to move more styles here)
export const LAYOUT_STYLES = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    px: 3,
  },
  paper: {
    width: '100%',
    maxWidth: 900,
    display: 'flex',
    flexDirection: { xs: 'column', md: 'row' },
    borderRadius: 4,
    overflow: 'hidden',
    boxShadow: '0 12px 24px rgba(0,0,0,0.12)',
    backgroundColor: '#fff',
  },
  leftSection: {
    flex: { xs: '1 1 100%', md: '0 0 45%' },
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    px: { xs: 0.5, md: 1 },
    py: { xs: 2, md: 3 },
    backgroundColor: '#fff',
  },
  rightSection: {
    flex: { xs: '1 1 100%', md: '0 0 55%' },
    p: { xs: 3, md: 5 },
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
  },
  illustration: {
    width: 280,
    mb: 1,
    filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.1))',
    borderRadius: 2,
    outlineOffset: '2px',
  },
  title: {
    fontSize: { xs: 20, sm: 22, md: 24 },
    fontWeight: 700,
    color: '#000',
    textAlign: 'center',
    mb: 1,
  },
  subtitle: {
    fontSize: { xs: 14, sm: 15, md: 16 },
    fontWeight: 500,
    color: '#666',
    textAlign: 'center',
    maxWidth: 280,
    overflowWrap: 'break-word',
  },
  formTitle: {
    mb: 2,
    fontWeight: 700,
    color: '#000',
    alignSelf: 'flex-start',
    textAlign: 'left',
    fontSize: { xs: 20, sm: 22, md: 24 },
  },
  formSubtitle: {
    fontSize: { xs: 12, sm: 14, md: 16 },
    fontWeight: 500,
    color: '#555',
    mb: 3,
    lineHeight: 1.5,
  },
  loginLink: {
    mt: 3,
    fontWeight: 700,
    textAlign: 'center',
  },
};
