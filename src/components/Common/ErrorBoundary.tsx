/**
 * Error Boundary Component
 * Catches JavaScript errors in React components and displays fallback UI
 */

import React, { Component, ReactNode, ErrorInfo } from 'react';
import {
  Box,
  Alert,
  Button,
  Typography,
  Paper,
  Stack,
  Collapse,
  IconButton,
} from '@mui/material';
import {
  ErrorOutline as ErrorIcon,
  Refresh as RefreshIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
} from '@mui/icons-material';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  showDetails: boolean;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      showDetails: false,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({
      error,
      errorInfo,
    });

    // Log error to monitoring service
    console.error('ErrorBoundary caught an error:', error, errorInfo);

    // Call custom error handler if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    // TODO: Send to error reporting service
    // Example: Sentry.captureException(error, { extra: errorInfo });
  }

  handleRetry = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      showDetails: false,
    });
  };

  handleReload = () => {
    window.location.reload();
  };

  toggleDetails = () => {
    this.setState(prev => ({ showDetails: !prev.showDetails }));
  };

  render() {
    if (this.state.hasError) {
      // Custom fallback UI
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default fallback UI
      return (
        <Box
          sx={{
            p: 3,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: 400,
            width: '100%',
          }}
        >
          <Paper
            elevation={3}
            sx={{
              p: 4,
              maxWidth: 600,
              width: '100%',
              textAlign: 'center',
            }}
          >
            <Stack spacing={3} alignItems='center'>
              <ErrorIcon
                sx={{
                  fontSize: 64,
                  color: 'error.main',
                  opacity: 0.7,
                }}
              />

              <Box>
                <Typography variant='h5' gutterBottom fontWeight={600}>
                  Oops! Something went wrong
                </Typography>
                <Typography variant='body1' color='text.secondary'>
                  We encountered an unexpected error while loading this
                  component. Please try refreshing the page or contact support
                  if the problem persists.
                </Typography>
              </Box>

              <Stack direction='row' spacing={2}>
                <Button
                  variant='contained'
                  startIcon={<RefreshIcon />}
                  onClick={this.handleRetry}
                  sx={{
                    backgroundColor: '#1E1B4B',
                    '&:hover': { backgroundColor: '#2D2A5B' },
                  }}
                >
                  Try Again
                </Button>
                <Button variant='outlined' onClick={this.handleReload}>
                  Reload Page
                </Button>
              </Stack>

              {/* Error Details (Development) */}
              {process.env.NODE_ENV === 'development' && this.state.error && (
                <Box sx={{ width: '100%', textAlign: 'left' }}>
                  <Button
                    variant='text'
                    size='small'
                    onClick={this.toggleDetails}
                    startIcon={
                      this.state.showDetails ? (
                        <ExpandLessIcon />
                      ) : (
                        <ExpandMoreIcon />
                      )
                    }
                    sx={{ mb: 1 }}
                  >
                    {this.state.showDetails ? 'Hide' : 'Show'} Technical Details
                  </Button>

                  <Collapse in={this.state.showDetails}>
                    <Alert severity='error' sx={{ textAlign: 'left' }}>
                      <Typography variant='subtitle2' gutterBottom>
                        Error: {this.state.error.name}
                      </Typography>
                      <Typography
                        variant='body2'
                        component='pre'
                        sx={{
                          fontSize: '0.75rem',
                          fontFamily: 'monospace',
                          whiteSpace: 'pre-wrap',
                          wordBreak: 'break-word',
                        }}
                      >
                        {this.state.error.message}
                      </Typography>
                      {this.state.errorInfo && (
                        <>
                          <Typography variant='subtitle2' sx={{ mt: 2, mb: 1 }}>
                            Stack Trace:
                          </Typography>
                          <Typography
                            variant='body2'
                            component='pre'
                            sx={{
                              fontSize: '0.75rem',
                              fontFamily: 'monospace',
                              whiteSpace: 'pre-wrap',
                              wordBreak: 'break-word',
                              maxHeight: 200,
                              overflow: 'auto',
                            }}
                          >
                            {this.state.errorInfo.componentStack}
                          </Typography>
                        </>
                      )}
                    </Alert>
                  </Collapse>
                </Box>
              )}
            </Stack>
          </Paper>
        </Box>
      );
    }

    return this.props.children;
  }
}

// Higher-Order Component wrapper for functional components
export function withErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  fallback?: ReactNode,
  onError?: (error: Error, errorInfo: ErrorInfo) => void
) {
  const WrappedComponent = (props: P) => (
    <ErrorBoundary fallback={fallback} onError={onError}>
      <Component {...props} />
    </ErrorBoundary>
  );

  WrappedComponent.displayName = `withErrorBoundary(${Component.displayName || Component.name})`;

  return WrappedComponent;
}

export default ErrorBoundary;
export { ErrorBoundary };
