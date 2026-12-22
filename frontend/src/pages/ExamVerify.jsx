import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Box, Typography, Card, Button, CircularProgress, Alert, Chip } from '@mui/material';
import VerifiedIcon from '@mui/icons-material/Verified';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import axios from 'axios';

const C = {
  gold: '#d4974a', goldLight: '#f0c07a', muted: '#9e8268',
  text: '#f0e6d6', border: 'rgba(210,170,120,0.14)', surface: 'rgba(255,240,220,0.04)',
};

export default function ExamVerify() {
  const { certNo } = useParams();
  const [cert, setCert] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!certNo) return;
    axios.get(`/api/exam/certificate/verify/${certNo}`)
      .then(r => setCert(r.data))
      .catch(e => setErr(e.response?.data?.error || 'Certificate not found'))
      .finally(() => setLoading(false));
  }, [certNo]);

  if (loading) return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh', background: '#0b0f19' }}>
      <CircularProgress sx={{ color: C.gold }} />
    </Box>
  );

  return (
    <Box sx={{ minHeight: '100vh', background: '#0b0f19', display: 'flex', alignItems: 'center', justifyContent: 'center', p: 3 }}>
      <Card sx={{ maxWidth: 520, width: '100%', background: C.surface, border: `1px solid ${C.border}`, borderRadius: '20px', p: { xs: 3, md: 5 }, textAlign: 'center' }}>

        {/* Logo mark */}
        <Box sx={{ width: 56, height: 56, borderRadius: '14px', background: 'rgba(212,151,74,0.12)', border: `1px solid rgba(212,151,74,0.3)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.6rem', color: C.gold, fontFamily: 'Georgia, serif', mx: 'auto', mb: 2 }}>∞</Box>
        <Typography variant="caption" sx={{ color: C.muted, textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 700 }}>Certificate Verification</Typography>
        <Typography variant="h6" sx={{ color: C.goldLight, fontWeight: 800, mt: 0.5, mb: 3 }}>Infinity M</Typography>

        {err && (
          <Box>
            <ErrorOutlineIcon sx={{ color: '#e08880', fontSize: 48, mb: 1 }} />
            <Alert severity="error" sx={{ mb: 2 }}>{err}</Alert>
            <Typography sx={{ color: C.muted, fontSize: '0.9rem' }}>
              The certificate number <strong style={{ color: C.text }}>{certNo}</strong> was not found in our records.
            </Typography>
          </Box>
        )}

        {cert && (
          <Box>
            <VerifiedIcon sx={{ color: '#80c99a', fontSize: 56, mb: 1 }} />
            <Typography variant="h6" sx={{ color: '#80c99a', fontWeight: 800, mb: 0.5 }}>Certificate Verified</Typography>
            <Typography sx={{ color: C.muted, fontSize: '0.85rem', mb: 3 }}>This certificate is authentic and was issued by Infinity M.</Typography>

            <Box sx={{ background: 'rgba(255,240,220,0.04)', border: `1px solid ${C.border}`, borderRadius: '14px', p: 3, textAlign: 'left', mb: 3 }}>
              <Row label="Certificate No" value={cert.certificate_no} highlight />
              <Row label="Recipient" value={cert.full_name} />
              <Row label="Program" value={cert.program} />
              <Row label="Score" value={`${cert.score}/50 (${cert.percentage?.toFixed(1)}%)`} />
              <Row label="Issued On" value={cert.issued_at ? new Date(cert.issued_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' }) : '—'} />
              <Box sx={{ mt: 2 }}>
                <Chip
                  label={cert.status === 'approved' ? 'Approved & Valid' : cert.status === 'pending' ? 'Pending Approval' : 'Rejected'}
                  color={cert.status === 'approved' ? 'success' : cert.status === 'pending' ? 'warning' : 'error'}
                  sx={{ fontWeight: 700 }}
                />
              </Box>
            </Box>

            <Typography sx={{ color: C.muted, fontSize: '0.75rem' }}>
              For any inquiries, contact <span style={{ color: C.gold }}>admin@infinitym.com</span>
            </Typography>
          </Box>
        )}
      </Card>
    </Box>
  );
}

function Row({ label, value, highlight }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 0.8, borderBottom: '1px solid rgba(210,170,120,0.08)', '&:last-child': { border: 'none' } }}>
      <Typography variant="caption" sx={{ color: '#9e8268', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 700 }}>{label}</Typography>
      <Typography sx={{ color: highlight ? '#f0c07a' : '#f0e6d6', fontWeight: highlight ? 700 : 500, fontSize: '0.85rem', letterSpacing: highlight ? '0.06em' : 0 }}>{value}</Typography>
    </Box>
  );
}
