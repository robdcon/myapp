import type { ReactNode } from 'react';
import Link from 'next/link';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import MuiLink from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

interface PageHeaderProps {
  title: string;
  description?: ReactNode;
  breadcrumbs?: { label: string; href?: string }[];
  actions?: ReactNode;
}

export function PageHeader({
  title,
  description,
  breadcrumbs,
  actions,
}: PageHeaderProps) {
  return (
    <Stack spacing={2} sx={{ mb: 4 }}>
      {breadcrumbs && (
        <Breadcrumbs aria-label="Breadcrumb">
          {breadcrumbs.map((item) =>
            item.href ? (
              <MuiLink
                key={item.label}
                component={Link}
                href={item.href}
                color="inherit"
                underline="hover"
              >
                {item.label}
              </MuiLink>
            ) : (
              <Typography key={item.label} color="text.primary">
                {item.label}
              </Typography>
            )
          )}
        </Breadcrumbs>
      )}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' } }}
      >
        <Stack spacing={0.75} sx={{ minWidth: 0 }}>
          <Typography
            component="h1"
            variant="h4"
            sx={{ fontWeight: 700, overflowWrap: 'anywhere' }}
          >
            {title}
          </Typography>
          {description && <Typography color="text.secondary">{description}</Typography>}
        </Stack>
        {actions}
      </Stack>
    </Stack>
  );
}
