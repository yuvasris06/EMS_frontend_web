import { Box, Button, Typography } from '@mui/material';
import React, { Component, ErrorInfo, ReactNode } from 'react';

import { logger } from '../../utils/logger';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

class ProjectErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    logger.error('Project Error Boundary caught an error:', error, errorInfo);
    this.setState({ errorInfo });
    // In production, send to error tracking service (e.g., Sentry)
    // if (window.Sentry) {
    //   window.Sentry.captureException(error, { contexts: { react: { componentStack: errorInfo.componentStack } } });
    // }
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.href = '/projects';
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <Box
          sx={{
            p: 4,
            textAlign: 'center',
            minHeight: '400px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <Typography
            variant='h5'
            gutterBottom
            sx={{ fontWeight: 600, color: '#1A165B' }}
          >
            Something went wrong
          </Typography>
          <Typography
            variant='body2'
            color='text.secondary'
            sx={{ mb: 3, maxWidth: '500px', mx: 'auto' }}
          >
            {this.state.error?.message ||
              'An unexpected error occurred while loading projects. Please try again.'}
          </Typography>
          <Button
            variant='contained'
            onClick={this.handleReset}
            sx={{
              backgroundColor: '#1A165B',
              '&:hover': {
                backgroundColor: '#15124A',
              },
            }}
          >
            Return to Projects
          </Button>
        </Box>
      );
    }

    return this.props.children;
  }
}

export default ProjectErrorBoundary;
