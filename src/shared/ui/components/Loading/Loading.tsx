import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';

interface LoadingProps {
  message?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export function Loading({ message = 'Loading...', size = 'xl' }: LoadingProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: 200,
        flexDirection: 'column',
        gap: 4,
      }}
    >
      <CircularProgress
        size={size === 'sm' ? 18 : size === 'lg' ? 40 : size === 'xl' ? 56 : 24}
        color="primary"
        aria-label={message}
      />
      <Typography color="text.secondary">{message}</Typography>
    </Box>
  );
}
