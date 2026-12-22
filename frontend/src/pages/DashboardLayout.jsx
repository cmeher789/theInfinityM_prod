import React, { useState, useEffect } from 'react';
import { Box, Drawer, List, ListItemButton, ListItemIcon, ListItemText, Typography, Divider, IconButton, useMediaQuery, useTheme } from '@mui/material';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import SpaceDashboardIcon from '@mui/icons-material/SpaceDashboard';
import SchoolIcon from '@mui/icons-material/School';
import AssignmentIcon from '@mui/icons-material/Assignment';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import MenuIcon from '@mui/icons-material/Menu';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';

const DRAWER_WIDTH = 240;

function parseJwt(token) {
  try { return JSON.parse(atob(token.split('.')[1])); } catch { return null; }
}

export default function DashboardLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const user = token ? parseJwt(token) : null;
    setIsAdmin(user?.role === 'admin');
  }, []);

  const NAV_ITEMS = [
    { label: 'Dashboard', icon: <SpaceDashboardIcon />, path: '/dashboard' },
    { label: 'Exam Portal', icon: <SchoolIcon />, path: '/dashboard/exam' },
    { label: 'Internship Tasks', icon: <AssignmentIcon />, path: '/dashboard/exam/internships' },
    ...(isAdmin ? [{ label: 'Admin Panel', icon: <AdminPanelSettingsIcon />, path: '/dashboard/exam/admin' }] : []),
  ];

  const isActive = (path) => {
    if (path === '/dashboard') return location.pathname === '/dashboard';
    if (path === '/dashboard/exam') return location.pathname === '/dashboard/exam';
    return location.pathname.startsWith(path);
  };

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', backgroundColor: '#0f172a' }}>
      <Box sx={{ px: 3, py: 2.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#f8fafc', fontFamily: '"Outfit", sans-serif', lineHeight: 1.2 }}>
            Infinity M
          </Typography>
          <Typography variant="caption" sx={{ color: '#475569', letterSpacing: '0.08em', textTransform: 'uppercase', fontSize: '0.6rem' }}>
            Control Center
          </Typography>
        </Box>
        {isMobile && (
          <IconButton onClick={() => setMobileOpen(false)} sx={{ color: '#64748b' }}>
            <ChevronLeftIcon />
          </IconButton>
        )}
      </Box>

      <Divider sx={{ borderColor: '#1e293b' }} />

      <List sx={{ px: 1.5, py: 1.5, flexGrow: 1 }}>
        {NAV_ITEMS.map((item) => (
          <ListItemButton
            key={item.path}
            onClick={() => { navigate(item.path); if (isMobile) setMobileOpen(false); }}
            sx={{
              borderRadius: '10px', mb: 0.5, px: 2, py: 1.2,
              backgroundColor: isActive(item.path) ? 'rgba(56,189,248,0.1)' : 'transparent',
              border: isActive(item.path) ? '1px solid rgba(56,189,248,0.2)' : '1px solid transparent',
              '&:hover': { backgroundColor: isActive(item.path) ? 'rgba(56,189,248,0.12)' : 'rgba(255,255,255,0.04)' },
            }}
          >
            <ListItemIcon sx={{ minWidth: 36, color: isActive(item.path) ? '#38bdf8' : '#64748b' }}>
              {item.icon}
            </ListItemIcon>
            <ListItemText
              primary={item.label}
              primaryTypographyProps={{ fontSize: '0.875rem', fontWeight: isActive(item.path) ? 700 : 500, color: isActive(item.path) ? '#38bdf8' : '#94a3b8' }}
            />
          </ListItemButton>
        ))}
      </List>

      <Divider sx={{ borderColor: '#1e293b' }} />
      <Box sx={{ px: 3, py: 2 }}>
        <Typography variant="caption" sx={{ color: '#334155', fontSize: '0.65rem' }}>
          © 2026 The Infinity M
        </Typography>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: '#0b0f19' }}>
      {isMobile && (
        <IconButton
          onClick={() => setMobileOpen(true)}
          sx={{ position: 'fixed', top: 70, left: 12, zIndex: 1300, color: '#94a3b8', backgroundColor: '#1e293b', border: '1px solid #334155', '&:hover': { backgroundColor: '#273549' } }}
        >
          <MenuIcon />
        </IconButton>
      )}

      {!isMobile && (
        <Drawer variant="permanent" sx={{ width: DRAWER_WIDTH, flexShrink: 0, '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box', borderRight: '1px solid #1e293b', backgroundColor: '#0f172a', top: '64px', height: 'calc(100% - 64px)' } }}>
          {drawerContent}
        </Drawer>
      )}

      {isMobile && (
        <Drawer variant="temporary" open={mobileOpen} onClose={() => setMobileOpen(false)} sx={{ '& .MuiDrawer-paper': { width: DRAWER_WIDTH, backgroundColor: '#0f172a', top: '64px' } }}>
          {drawerContent}
        </Drawer>
      )}

      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <Outlet />
      </Box>
    </Box>
  );
}
