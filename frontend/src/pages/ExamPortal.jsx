import React, { useEffect, useState } from 'react';
import { Box, CircularProgress, Alert, Button } from '@mui/material';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { ExamProvider, useExam } from '../exam/ExamContext';
import ExamDashboard from '../exam/ExamDashboard';
import ExamTake from '../exam/ExamTake';
import ExamResult from '../exam/ExamResult';

function ExamPortalInner() {
  const { examApi } = useExam();
  const navigate = useNavigate();
  const [status, setStatus] = useState('checking'); // checking | ok | unauth

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) { setStatus('unauth'); return; }
    examApi({ method: 'GET', url: '/api/exam/me' })
      .then(() => setStatus('ok'))
      .catch((err) => {
        if (err.response?.status === 401) setStatus('unauth');
        else setStatus('ok'); // allow through for other errors
      });
  }, [examApi]);

  if (status === 'checking') {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', pt: 8 }}>
        <CircularProgress sx={{ color: '#d4974a' }} />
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
      <Route index element={<ExamDashboard />} />
      <Route path="take" element={<ExamTake />} />
      <Route path="result" element={<ExamResult />} />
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
