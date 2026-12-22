import React from 'react';
import { AppBar, Toolbar, Button, Box, Container } from '@mui/material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import SpaceDashboardIcon from '@mui/icons-material/SpaceDashboard';
import LogoutIcon from '@mui/icons-material/Logout';
import LoginIcon from '@mui/icons-material/Login';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import BrandMark from './BrandMark';

export default function Header() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/signin');
  };

  return (
    <AppBar position="sticky" sx={{ background: 'linear-gradient(90deg, #0f172a 0%, #1e293b 100%)', boxShadow: '0 4px 20px rgba(0,0,0,0.4)' }}>
      <Container maxWidth="xl">
        <Toolbar
          disableGutters
          sx={{
            // Keep button labels on one line; on phones drop the icons to save width.
            '& .MuiButton-root': { whiteSpace: 'nowrap', minWidth: 0, px: { xs: 1, sm: 2 } },
            '& .MuiButton-startIcon': { display: { xs: 'none', sm: 'inherit' } },
          }}
        >
          <BrandMark size={28} hideTextOnMobile sx={{ mr: 2 }} />

          <Box sx={{ flexGrow: 1, display: 'flex', gap: 1, ml: { xs: 1, md: 4 } }}>
            {token && (
              <Button
                component={RouterLink}
                to="/dashboard"
                startIcon={<SpaceDashboardIcon />}
                sx={{ color: '#94a3b8', '&:hover': { color: '#f1f5f9' }, textTransform: 'none', fontWeight: 600 }}
              >
                Dashboard
              </Button>
            )}
          </Box>

          <Box sx={{ display: 'flex', gap: 1.5 }}>
            {token ? (
              <Button
                variant="outlined"
                color="error"
                startIcon={<LogoutIcon />}
                onClick={handleLogout}
                sx={{ textTransform: 'none', borderRadius: '8px', fontWeight: 600 }}
              >
                Log Out
              </Button>
            ) : (
              <>
                <Button
                  component={RouterLink}
                  to="/signin"
                  startIcon={<LoginIcon />}
                  sx={{ color: '#38bdf8', textTransform: 'none', fontWeight: 600 }}
                >
                  Sign In
                </Button>
                <Button
                  component={RouterLink}
                  to="/signup"
                  variant="contained"
                  startIcon={<PersonAddIcon />}
                  sx={{
                    textTransform: 'none',
                    borderRadius: '8px',
                    fontWeight: 600,
                    background: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)',
                    boxShadow: '0 4px 14px rgba(56, 189, 248, 0.4)',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
                    }
                  }}
                >
                  Sign Up
                </Button>
              </>
            )}
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
}
