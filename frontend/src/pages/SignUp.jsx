import React, { useState } from 'react';
import { Container, Typography, Box, Card, TextField, Button, Alert, Link, FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import axios from 'axios';

export default function SignUp() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '', role: 'visitor', full_name: '', gender: '', dob: '' });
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
      const { data } = await axios.post('/api/auth/signup', form);
      if (data.token) {
        localStorage.setItem('token', data.token);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Something went wrong. Please try again.');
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
            <PersonAddIcon fontSize="large" />
          </Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: '#f8fafc', mb: 1, fontFamily: '"Outfit", sans-serif' }}>
            Create Account
          </Typography>
          <Typography variant="body2" sx={{ color: '#94a3b8', mb: 3 }}>
            Join The Infinity M and explore our platform
          </Typography>

          {error && <Alert severity="error" sx={{ mb: 3, borderRadius: '8px' }}>{error}</Alert>}

          <Box component="form" onSubmit={handleSubmit} noValidate>
            <TextField
              margin="normal"
              required
              fullWidth
              id="full_name"
              label="Full Name"
              name="full_name"
              autoComplete="name"
              autoFocus
              value={form.full_name}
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
              id="email"
              label="Email Address"
              name="email"
              autoComplete="email"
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
              autoComplete="new-password"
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

            <FormControl fullWidth margin="normal" required>
              <InputLabel id="gender-label" sx={{ color: '#64748b' }}>Gender</InputLabel>
              <Select
                labelId="gender-label"
                id="gender"
                name="gender"
                value={form.gender}
                label="Gender"
                onChange={handleChange}
                sx={{
                  backgroundColor: '#0f172a',
                  color: '#f1f5f9',
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: '#334155' },
                  textAlign: 'left'
                }}
              >
                <MenuItem value="male">Male</MenuItem>
                <MenuItem value="female">Female</MenuItem>
                <MenuItem value="other">Other</MenuItem>
              </Select>
            </FormControl>

            <TextField
              margin="normal"
              fullWidth
              id="dob"
              label="Date of Birth"
              name="dob"
              type="date"
              InputLabelProps={{ shrink: true, sx: { color: '#64748b' } }}
              value={form.dob}
              onChange={handleChange}
              InputProps={{
                sx: {
                  backgroundColor: '#0f172a',
                  color: '#f1f5f9',
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: '#334155' }
                }
              }}
            />

            <FormControl fullWidth margin="normal">
              <InputLabel id="role-label" sx={{ color: '#64748b' }}>Account Role</InputLabel>
              <Select
                labelId="role-label"
                id="role"
                name="role"
                value={form.role}
                label="Account Role"
                onChange={handleChange}
                sx={{
                  backgroundColor: '#0f172a',
                  color: '#f1f5f9',
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: '#334155' },
                  textAlign: 'left'
                }}
              >
                <MenuItem value="visitor">Visitor</MenuItem>
                <MenuItem value="admin">Administrator</MenuItem>
              </Select>
            </FormControl>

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
              {loading ? 'Registering...' : 'Sign Up'}
            </Button>

            <Typography variant="body2" sx={{ color: '#94a3b8', mt: 2 }}>
              Already have an account?{' '}
              <Link component={RouterLink} to="/signin" sx={{ color: '#38bdf8', textDecoration: 'none', fontWeight: 600, '&:hover': { textDecoration: 'underline' } }}>
                Sign In
              </Link>
            </Typography>
          </Box>
        </Card>
      </Container>
    </Box>
  );
}
