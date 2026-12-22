import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box, Container } from '@mui/material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import SpaceDashboardIcon from '@mui/icons-material/SpaceDashboard';
import LogoutIcon from '@mui/icons-material/Logout';
import LoginIcon from '@mui/icons-material/Login';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import HomeIcon from '@mui/icons-material/Home';
import logoSymbol from '../resourses/logo-symbol.png';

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
          <Box
            component={RouterLink}
            to="/"
            aria-label="The Infinity M — home"
            sx={{ mr: 2, display: 'flex', alignItems: 'center', gap: 1.5, textDecoration: 'none', flexShrink: 0 }}
          >
            <Box component="img" src={logoSymbol} alt="" sx={{ height: { xs: 22, sm: 28 }, width: 'auto', display: 'block' }} />
            <Typography
              noWrap
              component="span"
              sx={{
                display: { xs: 'none', sm: 'block' },
                fontFamily: '"Outfit", "Inter", sans-serif',
                fontWeight: 600,
                fontSize: '1.15rem',
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                lineHeight: 1,
                color: '#d7dbe0',
                // Chrome/silver finish matching the logo lettering.
                background: 'linear-gradient(180deg, #ffffff 0%, #dfe3e8 40%, #9aa1ab 58%, #e4e7eb 100%)',
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              The Infinity M
            </Typography>
          </Box>

          <Box sx={{ flexGrow: 1, display: 'flex', gap: 1, ml: { xs: 1, md: 4 } }}>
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
