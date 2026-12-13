'use client';

import * as React from 'react';
import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';

interface ToastOptions {
  title?: string;
  description?: string;
  type?: 'error' | 'success' | 'warning' | 'info' | 'loading';
  duration?: number;
  action?: { label: string };
  closable?: boolean;
}

let toastListener: ((toast: ToastOptions) => void) | null = null;

export const toaster = {
  create(options: ToastOptions) {
    toastListener?.(options);
  },
};

export function Toaster() {
  const [toast, setToast] = React.useState<ToastOptions | null>(null);

  React.useEffect(() => {
    toastListener = setToast;
    return () => {
      toastListener = null;
    };
  }, []);

  return (
    <Snackbar
      open={Boolean(toast)}
      autoHideDuration={toast?.duration ?? 6000}
      onClose={() => setToast(null)}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
    >
      <Alert
        severity={toast?.type === 'loading' ? 'info' : toast?.type || 'info'}
        variant="filled"
        onClose={toast?.closable ? () => setToast(null) : undefined}
        sx={{ width: '100%' }}
      >
        {toast?.title || toast?.description || ''}
        {toast?.title && toast?.description ? ` - ${toast.description}` : null}
        {toast?.action ? ` (${toast.action.label})` : null}
      </Alert>
    </Snackbar>
  );
}
