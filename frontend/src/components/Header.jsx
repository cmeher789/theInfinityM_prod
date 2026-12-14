import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box, Container } from '@mui/material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import SpaceDashboardIcon from '@mui/icons-material/SpaceDashboard';
import LogoutIcon from '@mui/icons-material/Logout';
import LoginIcon from '@mui/icons-material/Login';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import HomeIcon from '@mui/icons-material/Home';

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
        <Toolbar disableGutters>
          <Typography
            variant="h5"
            noWrap
            component={RouterLink}
            to="/"
            sx={{
              mr: 2,
              display: 'flex',
              fontFamily: '"Outfit", "Inter", sans-serif',
              fontWeight: 800,
              letterSpacing: '.15rem',
              color: '#38bdf8',
              textDecoration: 'none',
              background: 'linear-gradient(45deg, #00f2fe 0%, #4facfe 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            The Infinity M
          </Typography>

          <Box sx={{ flexGrow: 1, display: 'flex', gap: 1, ml: 4 }}>
            <Button
              component={RouterLink}
              to="/"
              startIcon={<HomeIcon />}
              sx={{ color: '#94a3b8', '&:hover': { color: '#f1f5f9' }, textTransform: 'none', fontWeight: 600 }}
            >
              Explore
            </Button>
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
