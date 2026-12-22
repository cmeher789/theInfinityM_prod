import React, { useEffect, useState } from 'react';
import { Box, CircularProgress, Alert, Button } from '@mui/material';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { ExamProvider, useExam } from '../exam/ExamContext';
import ExamDashboard from '../exam/ExamDashboard';
import ExamTake from '../exam/ExamTake';
import ExamResult from '../exam/ExamResult';
import ExamAdmin from '../exam/ExamAdmin';
import ExamInternships from '../exam/ExamInternships';

const C = { gold: '#d4974a' };

function ExamPortalInner() {
  const { examApi } = useExam();
  const navigate = useNavigate();
  const [status, setStatus] = useState('checking');
  const [userRole, setUserRole] = useState('user');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) { setStatus('unauth'); return; }
    examApi({ method: 'GET', url: '/api/exam/me' })
      .then(r => { setUserRole(r.data?.role || 'user'); setStatus('ok'); })
      .catch(err => {
        if (err.response?.status === 401) setStatus('unauth');
        else setStatus('ok');
      });
  }, [examApi]);

  if (status === 'checking') {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', pt: 8 }}>
        <CircularProgress sx={{ color: C.gold }} />
      </Box>
    );
  }

  if (status === 'unauth') {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Alert severity="warning" sx={{ maxWidth: 400, mx: 'auto', mb: 3 }}>
          You need to be logged in to access the Exam Portal.
        </Alert>
        <Button variant="contained" onClick={() => navigate('/signin')}
          sx={{ background: 'linear-gradient(135deg, #38bdf8, #0284c7)', textTransform: 'none', borderRadius: '8px' }}>
          Sign In
        </Button>
      </Box>
    );
  }

  return (
    <Routes>
      <Route index element={userRole === 'admin' ? <ExamAdmin /> : <ExamDashboard />} />
      <Route path="admin" element={<ExamAdmin />} />
      <Route path="take" element={<ExamTake />} />
      <Route path="result" element={<ExamResult />} />
      <Route path="internships" element={<ExamInternships />} />
    </Routes>
  );
}

export default function ExamPortal() {
  return (
    <ExamProvider>
      <ExamPortalInner />
    </ExamProvider>
  );
}
