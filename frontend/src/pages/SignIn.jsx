import React, { useState } from 'react';
import { Container, Typography, Box, Card, TextField, Button, Alert, Link } from '@mui/material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import LoginIcon from '@mui/icons-material/Login';
import axios from 'axios';


export default function SignIn() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data } = await axios.post('/api/auth/login', form);
      if (data.token) {
        localStorage.setItem('token', data.token);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ background: '#0b0f19', minHeight: '100vh', display: 'flex', alignItems: 'center', py: 8 }}>
      <Container maxWidth="xs">
        <Card
          sx={{
            p: 4,
            backgroundColor: '#1e293b',
            border: '1px solid #334155',
            borderRadius: '16px',
            boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)',
            textAlign: 'center',
          }}
        >
          <Box sx={{ display: 'inline-flex', p: 1.5, borderRadius: '12px', backgroundColor: 'rgba(56, 189, 248, 0.1)', color: '#38bdf8', mb: 2 }}>
            <LoginIcon fontSize="large" />
          </Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: '#f8fafc', mb: 1, fontFamily: '"Outfit", sans-serif' }}>
            Welcome Back
          </Typography>
          <Typography variant="body2" sx={{ color: '#94a3b8', mb: 3 }}>
            Sign in to access your dashboard
          </Typography>

          {error && <Alert severity="error" sx={{ mb: 3, borderRadius: '8px' }}>{error}</Alert>}

          <Box component="form" onSubmit={handleSubmit} noValidate>
            <TextField
              margin="normal"
              required
              fullWidth
              id="email"
              label="Email Address"
              name="email"
              autoComplete="email"
              autoFocus
              value={form.email}
              onChange={handleChange}
              InputProps={{
                sx: {
                  backgroundColor: '#0f172a',
                  color: '#f1f5f9',
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: '#334155' }
                }
              }}
              InputLabelProps={{ sx: { color: '#64748b' } }}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              name="password"
              label="Password"
              type="password"
              id="password"
              autoComplete="current-password"
              value={form.password}
              onChange={handleChange}
              InputProps={{
                sx: {
                  backgroundColor: '#0f172a',
                  color: '#f1f5f9',
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: '#334155' }
                }
              }}
              InputLabelProps={{ sx: { color: '#64748b' } }}
            />

            <Button
              type="submit"
              disabled={loading}
              fullWidth
              variant="contained"
              sx={{
                mt: 3,
                mb: 2,
                py: 1.5,
                borderRadius: '8px',
                fontWeight: 700,
                textTransform: 'none',
                background: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
                }
              }}
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </Button>

            <Typography variant="body2" sx={{ color: '#94a3b8', mt: 2 }}>
              Don't have an account?{' '}
              <Link component={RouterLink} to="/signup" sx={{ color: '#38bdf8', textDecoration: 'none', fontWeight: 600, '&:hover': { textDecoration: 'underline' } }}>
                Sign Up
              </Link>
            </Typography>
          </Box>
        </Card>
      </Container>
    </Box>
  );
}
