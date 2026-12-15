import React, { useState } from 'react';
import { Box, Typography, TextField, Button, Tabs, Tab, Alert, CircularProgress } from '@mui/material';
import axios from 'axios';
import { useExam } from './ExamContext';

const C = {
  gold: '#d4974a',
  goldLight: '#f0c07a',
  surface: 'rgba(255,240,220,0.04)',
  border: 'rgba(210,170,120,0.14)',
  text: '#f0e6d6',
  muted: '#9e8268',
};

export default function ExamAuth({ onSuccess }) {
  const { login } = useExam();
  const [tab, setTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [signupForm, setSignupForm] = useState({ full_name: '', email: '', phone: '', password: '', program: '' });

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const { data } = await axios.post('/api/exam/auth/login', loginForm);
      login(data.token, { full_name: data.full_name, role: data.role });
      onSuccess(data.role);
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const { data } = await axios.post('/api/exam/auth/signup', signupForm);
      login(data.token, { full_name: signupForm.full_name, role: data.role });
      onSuccess(data.role);
    } catch (err) {
      setError(err.response?.data?.error || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  const fieldSx = {
    '& .MuiOutlinedInput-root': {
      color: C.text,
      backgroundColor: 'rgba(0,0,0,0.3)',
      '& fieldset': { borderColor: C.border },
      '&:hover fieldset': { borderColor: C.gold },
      '&.Mui-focused fieldset': { borderColor: C.gold },
    },
    '& .MuiInputLabel-root': { color: C.muted },
    '& .MuiInputLabel-root.Mui-focused': { color: C.gold },
    mb: 2,
  };

  return (
    <Box sx={{ maxWidth: 420, mx: 'auto', mt: 4 }}>
      <Box sx={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: '16px', p: 4 }}>
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <Box sx={{
            width: 48, height: 48, borderRadius: '12px', mx: 'auto', mb: 1.5,
            background: 'rgba(212,151,74,0.15)', border: `1px solid rgba(212,151,74,0.3)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1.6rem', color: C.gold, fontFamily: 'Georgia, serif',
          }}>∞</Box>
          <Typography variant="h6" sx={{ color: C.text, fontWeight: 700 }}>Exam Portal</Typography>
          <Typography variant="caption" sx={{ color: C.muted }}>Infinity M Certification</Typography>
        </Box>

        <Tabs
          value={tab}
          onChange={(_, v) => { setTab(v); setError(''); }}
          sx={{
            mb: 3,
            '& .MuiTab-root': { color: C.muted, fontWeight: 600, textTransform: 'none' },
            '& .Mui-selected': { color: C.gold },
            '& .MuiTabs-indicator': { backgroundColor: C.gold },
          }}
        >
          <Tab label="Sign In" />
          <Tab label="Register" />
        </Tabs>

        {error && <Alert severity="error" sx={{ mb: 2, borderRadius: '8px', fontSize: '0.8rem' }}>{error}</Alert>}

        {tab === 0 ? (
          <Box component="form" onSubmit={handleLogin}>
            <TextField fullWidth label="Email" value={loginForm.email}
              onChange={e => setLoginForm({ ...loginForm, email: e.target.value })} sx={fieldSx} required />
            <TextField fullWidth label="Password" type="password" value={loginForm.password}
              onChange={e => setLoginForm({ ...loginForm, password: e.target.value })} sx={fieldSx} required />
            <Button type="submit" fullWidth variant="contained" disabled={loading}
              sx={{ mt: 1, background: `linear-gradient(135deg, ${C.gold}, #b8761e)`, color: '#1a0e00', fontWeight: 700, borderRadius: '10px', py: 1.2, textTransform: 'none', '&:hover': { background: `linear-gradient(135deg, ${C.goldLight}, ${C.gold})` } }}>
              {loading ? <CircularProgress size={20} /> : 'Sign In'}
            </Button>
          </Box>
        ) : (
          <Box component="form" onSubmit={handleSignup}>
            <TextField fullWidth label="Full Name" value={signupForm.full_name}
              onChange={e => setSignupForm({ ...signupForm, full_name: e.target.value })} sx={fieldSx} required />
            <TextField fullWidth label="Email" value={signupForm.email}
              onChange={e => setSignupForm({ ...signupForm, email: e.target.value })} sx={fieldSx} required />
            <TextField fullWidth label="Phone (optional)" value={signupForm.phone}
              onChange={e => setSignupForm({ ...signupForm, phone: e.target.value })} sx={fieldSx} />
            <TextField fullWidth label="Program / Course" value={signupForm.program}
              onChange={e => setSignupForm({ ...signupForm, program: e.target.value })} sx={fieldSx} required />
            <TextField fullWidth label="Password" type="password" value={signupForm.password}
              onChange={e => setSignupForm({ ...signupForm, password: e.target.value })} sx={fieldSx} required />
            <Button type="submit" fullWidth variant="contained" disabled={loading}
              sx={{ mt: 1, background: `linear-gradient(135deg, ${C.gold}, #b8761e)`, color: '#1a0e00', fontWeight: 700, borderRadius: '10px', py: 1.2, textTransform: 'none', '&:hover': { background: `linear-gradient(135deg, ${C.goldLight}, ${C.gold})` } }}>
              {loading ? <CircularProgress size={20} /> : 'Create Account'}
            </Button>
          </Box>
        )}
      </Box>
    </Box>
  );
}
