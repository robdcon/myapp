'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Stack from '@mui/material/Stack';
import Toolbar from '@mui/material/Toolbar';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import PeopleOutlineIcon from '@mui/icons-material/PeopleOutlined';
import MenuIcon from '@mui/icons-material/Menu';
import MenuOpenIcon from '@mui/icons-material/MenuOpen';
import ViewKanbanOutlinedIcon from '@mui/icons-material/ViewKanbanOutlined';
import { ColorModeButton } from '@/components/ui/color-mode';

const EXPANDED_WIDTH = 232;
const COLLAPSED_WIDTH = 72;

interface DashboardShellProps {
  children: ReactNode;
}

export function DashboardShell({ children }: DashboardShellProps) {
  const [expanded, setExpanded] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const width = expanded ? EXPANDED_WIDTH : COLLAPSED_WIDTH;

  const navigation = (compact: boolean) => (
    <Box component="nav" aria-label="Board navigation" sx={{ py: 2 }}>
      {!compact && (
        <Typography
          variant="overline"
          sx={{ px: 3, color: 'text.secondary', letterSpacing: '0.12em' }}
        >
          Workspace
        </Typography>
      )}
      <List sx={{ px: 1 }}>
        {[
          { label: 'My boards', href: '/#my-boards', icon: <DashboardOutlinedIcon /> },
          {
            label: 'Shared with me',
            href: '/#shared-boards',
            icon: <PeopleOutlineIcon />,
          },
        ].map((item) => (
          <Tooltip key={item.label} title={compact ? item.label : ''} placement="right">
            <ListItemButton
              component={Link}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              aria-label={compact ? item.label : undefined}
              sx={{
                minHeight: 46,
                borderRadius: 2,
                justifyContent: compact ? 'center' : 'flex-start',
                px: compact ? 1 : 2,
              }}
            >
              <ListItemIcon sx={{ minWidth: compact ? 0 : 40, color: 'primary.main' }}>
                {item.icon}
              </ListItemIcon>
              {!compact && <ListItemText primary={item.label} />}
            </ListItemButton>
          </Tooltip>
        ))}
      </List>
    </Box>
  );

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar
        position="sticky"
        color="inherit"
        elevation={0}
        sx={{
          borderBottom: 1,
          borderColor: 'divider',
          zIndex: (theme) => theme.zIndex.drawer + 1,
        }}
      >
        <Toolbar sx={{ gap: 1 }}>
          <IconButton
            aria-label="Open navigation"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(true)}
            sx={{ display: { xs: 'inline-flex', md: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          <IconButton
            aria-label={expanded ? 'Collapse navigation' : 'Expand navigation'}
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
            sx={{ display: { xs: 'none', md: 'inline-flex' } }}
          >
            {expanded ? <MenuOpenIcon /> : <MenuIcon />}
          </IconButton>
          <Stack
            component={Link}
            href="/"
            direction="row"
            spacing={1}
            sx={{ alignItems: 'center', color: 'text.primary', textDecoration: 'none' }}
          >
            <ViewKanbanOutlinedIcon color="primary" />
            <Typography variant="h6" component="span" sx={{ fontWeight: 700 }}>
              Board Manager
            </Typography>
          </Stack>
          <Box sx={{ flexGrow: 1 }} />
          <ColorModeButton />
          <Button href="/auth/logout" color="inherit" size="small">
            Log out
          </Button>
        </Toolbar>
      </AppBar>

      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { width: EXPANDED_WIDTH },
        }}
      >
        <Toolbar />
        {navigation(false)}
      </Drawer>

      <Box sx={{ display: 'flex', alignItems: 'stretch' }}>
        <Box
          sx={{
            display: { xs: 'none', md: 'block' },
            width,
            flexShrink: 0,
            borderRight: 1,
            borderColor: 'divider',
          }}
        >
          <Box sx={{ position: 'sticky', top: 64 }}>{navigation(!expanded)}</Box>
        </Box>
        <Box component="main" id="main-content" sx={{ flex: 1, minWidth: 0 }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
}
