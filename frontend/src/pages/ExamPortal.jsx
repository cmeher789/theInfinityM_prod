import React, { useEffect, useState } from 'react';
import { Box, CircularProgress } from '@mui/material';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { ExamProvider, useExam } from '../exam/ExamContext';
import ExamAuth from '../exam/ExamAuth';
import ExamDashboard from '../exam/ExamDashboard';
import ExamTake from '../exam/ExamTake';
import ExamResult from '../exam/ExamResult';

function ExamPortalInner() {
  const { examToken, examApi, logout } = useExam();
  const navigate = useNavigate();
  const [verified, setVerified] = useState(false);
  const [checking, setChecking] = useState(true);
  const [role, setRole] = useState(null);

  useEffect(() => {
    if (!examToken) { setChecking(false); return; }
    examApi({ method: 'GET', url: '/api/exam/auth/me' })
      .then(r => { setRole(r.data.role); setVerified(true); })
      .catch(() => { logout(); })
      .finally(() => setChecking(false));
  }, [examToken, examApi, logout]);

  if (checking) return (
    <Box sx={{ display: 'flex', justifyContent: 'center', pt: 8 }}>
      <CircularProgress sx={{ color: '#d4974a' }} />
    </Box>
  );

  if (!examToken || !verified) {
    return (
      <Box sx={{ p: { xs: 2, md: 4 } }}>
        <ExamAuth onSuccess={(r) => { setRole(r); setVerified(true); }} />
      </Box>
    );
  }

  const handleLogout = () => { logout(); setVerified(false); setRole(null); navigate('/dashboard/exam'); };

  return (
    <Routes>
      <Route index element={<ExamDashboard onLogout={handleLogout} />} />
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
