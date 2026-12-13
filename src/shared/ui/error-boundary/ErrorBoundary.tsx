'use client';

import { Component, type ReactNode, type ErrorInfo } from 'react';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

interface ErrorBoundaryProps {
  /** Optional custom fallback UI rendered when an error is caught */
  fallback?: ReactNode;
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

/**
 * Catches render and lifecycle errors in its subtree, displaying a fallback UI
 * instead of crashing the entire page.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
    this.reset = this.reset.bind(this);
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    // Log to console in development; swap for a monitoring service (e.g. Sentry) in production
    console.error('[ErrorBoundary] Uncaught error:', error, info.componentStack);
  }

  reset(): void {
    this.setState({ hasError: false, error: null });
  }

  render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    if (this.props.fallback !== undefined) {
      return this.props.fallback;
    }

    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 4,
          p: 6,
          maxWidth: 'md',
          mx: 'auto',
        }}
      >
        <Alert severity="error" sx={{ borderRadius: 2 }}>
          <AlertTitle>Something went wrong</AlertTitle>
          <Typography component="span">
            Something went wrong. Please refresh or try again later.
          </Typography>
        </Alert>
        <Button
          onClick={this.reset}
          color="error"
          variant="outlined"
          sx={{ alignSelf: 'flex-start' }}
          size="small"
          aria-label="Reset error boundary and try again"
        >
          Try again
        </Button>
      </Box>
    );
  }
}
