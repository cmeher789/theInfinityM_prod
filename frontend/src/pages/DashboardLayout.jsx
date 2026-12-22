import React, { useState, useEffect } from 'react';
import {
  Box, Drawer, List, ListItemButton, ListItemIcon, ListItemText, Typography, Divider,
  IconButton, useMediaQuery, useTheme, Avatar, Chip,
} from '@mui/material';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import SpaceDashboardIcon from '@mui/icons-material/SpaceDashboard';
import SchoolIcon from '@mui/icons-material/School';
import AssignmentIcon from '@mui/icons-material/Assignment';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import axios from 'axios';
import logoSymbol from '../resourses/logo-symbol.png';

const DRAWER_WIDTH = 260;
const HEADER_HEIGHT = 64;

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
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const user = token ? parseJwt(token) : null;
    setIsAdmin(user?.role === 'admin');
    if (token) {
      axios.get('/api/auth/profile', { headers: { Authorization: `Bearer ${token}` } })
        .then(({ data }) => setProfile(data))
        .catch(() => setProfile(null));
    }
  }, []);

  const NAV_GROUPS = [
    {
      label: 'Overview',
      items: [{ label: 'Dashboard', icon: <SpaceDashboardIcon />, path: '/dashboard' }],
    },
    {
      label: 'Learning',
      items: [
        { label: 'Exam Portal', icon: <SchoolIcon />, path: '/dashboard/exam' },
        { label: 'Internship Tasks', icon: <AssignmentIcon />, path: '/dashboard/exam/internships' },
      ],
    },
    ...(isAdmin ? [{
      label: 'Administration',
      items: [{ label: 'Admin Panel', icon: <AdminPanelSettingsIcon />, path: '/dashboard/exam/admin' }],
    }] : []),
  ];

  const isActive = (path) => {
    const p = location.pathname.replace(/\/$/, '');
    if (path === '/dashboard') return p === '/dashboard';
    if (path === '/dashboard/exam') {
      // Exam Portal stays highlighted while taking an exam or viewing a result.
      return p.startsWith('/dashboard/exam')
        && !p.startsWith('/dashboard/exam/internships')
        && !p.startsWith('/dashboard/exam/admin');
    }
    return p.startsWith(path);
  };

  const currentLabel = NAV_GROUPS.flatMap((g) => g.items).find((i) => isActive(i.path))?.label || 'Dashboard';

  const go = (path) => { navigate(path); if (isMobile) setMobileOpen(false); };

  const displayName = profile?.full_name || profile?.email?.split('@')[0] || 'My account';
  const initials = displayName.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', backgroundColor: '#0f172a' }}>
      {/* Brand */}
      <Box sx={{ px: 2.5, py: 2.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Box
          component="img"
          src={logoSymbol}
          alt="The Infinity M logo"
          sx={{ height: 26, width: 'auto', flexShrink: 0 }}
        />
        <Box sx={{ minWidth: 0, flexGrow: 1 }}>
          <Typography noWrap sx={{ fontWeight: 800, color: '#f8fafc', fontFamily: '"Outfit", sans-serif', fontSize: '1.05rem', lineHeight: 1.2 }}>
            The Infinity M
          </Typography>
          <Typography variant="caption" noWrap component="div" sx={{ color: '#64748b', letterSpacing: '0.12em', textTransform: 'uppercase', fontSize: '0.6rem', fontWeight: 700 }}>
            Control Center
          </Typography>
        </Box>
        {isMobile && (
          <IconButton aria-label="Close menu" onClick={() => setMobileOpen(false)} sx={{ color: '#64748b' }}>
            <CloseIcon />
          </IconButton>
        )}
      </Box>

      <Divider sx={{ borderColor: '#1e293b' }} />

      {/* Navigation */}
      <Box component="nav" aria-label="Dashboard navigation" sx={{ flexGrow: 1, overflowY: 'auto', px: 1.5, py: 2 }}>
        {NAV_GROUPS.map((group) => (
          <Box key={group.label} sx={{ mb: 2 }}>
            <Typography sx={{ px: 1.5, mb: 0.75, color: '#475569', fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase' }}>
              {group.label}
            </Typography>
            <List disablePadding>
              {group.items.map((item) => {
                const active = isActive(item.path);
                return (
                  <ListItemButton
                    key={item.path}
                    onClick={() => go(item.path)}
                    aria-current={active ? 'page' : undefined}
                    sx={{
                      borderRadius: '10px', mb: 0.5, px: 1.5, py: 1.1,
                      backgroundColor: active ? 'rgba(56,189,248,0.12)' : 'transparent',
                      border: active ? '1px solid rgba(56,189,248,0.25)' : '1px solid transparent',
                      '&:hover': { backgroundColor: active ? 'rgba(56,189,248,0.16)' : 'rgba(255,255,255,0.04)' },
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        minWidth: 0, mr: 1.5, width: 32, height: 32, borderRadius: '8px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: active ? '#38bdf8' : '#64748b',
                        backgroundColor: active ? 'rgba(56,189,248,0.12)' : 'rgba(148,163,184,0.06)',
                        '& svg': { fontSize: 19 },
                      }}
                    >
                      {item.icon}
                    </ListItemIcon>
                    <ListItemText
                      primary={item.label}
                      primaryTypographyProps={{ fontSize: '0.875rem', fontWeight: active ? 700 : 500, color: active ? '#e0f2fe' : '#94a3b8' }}
                    />
                  </ListItemButton>
                );
              })}
            </List>
          </Box>
        ))}
      </Box>

      {/* Footer: back to site + account */}
      <Box sx={{ px: 1.5, pb: 1 }}>
        <ListItemButton
          onClick={() => go('/')}
          sx={{ borderRadius: '10px', px: 1.5, py: 1, '&:hover': { backgroundColor: 'rgba(255,255,255,0.04)' } }}
        >
          <ListItemIcon sx={{ minWidth: 0, mr: 1.5, color: '#64748b', '& svg': { fontSize: 20 } }}>
            <HomeOutlinedIcon />
          </ListItemIcon>
          <ListItemText primary="Back to website" primaryTypographyProps={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: 500 }} />
        </ListItemButton>
      </Box>

      <Divider sx={{ borderColor: '#1e293b' }} />

      <Box sx={{ px: 2, py: 2, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Avatar sx={{ width: 36, height: 36, fontSize: '0.85rem', fontWeight: 700, bgcolor: 'rgba(56,189,248,0.15)', color: '#38bdf8', border: '1px solid rgba(56,189,248,0.3)' }}>
          {initials || '?'}
        </Avatar>
        <Box sx={{ minWidth: 0, flexGrow: 1 }}>
          <Typography noWrap sx={{ color: '#e2e8f0', fontSize: '0.85rem', fontWeight: 700 }}>{displayName}</Typography>
          {profile?.email && (
            <Typography noWrap sx={{ color: '#64748b', fontSize: '0.72rem' }}>{profile.email}</Typography>
          )}
        </Box>
        <Chip
          size="small"
          label={isAdmin ? 'Admin' : 'User'}
          sx={{
            height: 20, fontSize: '0.65rem', fontWeight: 700,
            color: isAdmin ? '#38bdf8' : '#94a3b8',
            backgroundColor: isAdmin ? 'rgba(56,189,248,0.12)' : 'rgba(148,163,184,0.1)',
          }}
        />
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: '#0b0f19' }}>
      {!isMobile && (
        <Drawer
          variant="permanent"
          sx={{
            width: DRAWER_WIDTH, flexShrink: 0,
            '& .MuiDrawer-paper': {
              width: DRAWER_WIDTH, boxSizing: 'border-box', borderRight: '1px solid #1e293b',
              backgroundColor: '#0f172a', top: `${HEADER_HEIGHT}px`, height: `calc(100% - ${HEADER_HEIGHT}px)`,
            },
          }}
        >
          {drawerContent}
        </Drawer>
      )}

      {isMobile && (
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{ '& .MuiDrawer-paper': { width: 288, maxWidth: '86vw', backgroundColor: '#0f172a', borderRight: '1px solid #1e293b' } }}
        >
          {drawerContent}
        </Drawer>
      )}

      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        {/* Mobile: an in-flow bar instead of a floating button, so nothing is covered */}
        {isMobile && (
          <Box
            sx={{
              position: 'sticky', top: 0, zIndex: 10, display: 'flex', alignItems: 'center', gap: 1.5,
              px: 1.5, py: 1, backgroundColor: 'rgba(15,23,42,0.92)', backdropFilter: 'blur(8px)',
              borderBottom: '1px solid #1e293b',
            }}
          >
            <IconButton aria-label="Open menu" onClick={() => setMobileOpen(true)} sx={{ color: '#94a3b8', border: '1px solid #334155', borderRadius: '10px' }}>
              <MenuIcon />
            </IconButton>
            <Box component="img" src={logoSymbol} alt="" sx={{ height: 18, width: 'auto' }} />
            <Typography sx={{ color: '#e2e8f0', fontWeight: 700, fontSize: '0.95rem' }}>{currentLabel}</Typography>
          </Box>
        )}
        <Outlet />
      </Box>
    </Box>
  );
}
