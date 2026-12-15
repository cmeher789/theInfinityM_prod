import React, { useEffect, useState } from 'react';
import { Box, Typography, Button, Grid, Card, Chip, CircularProgress, Alert, Divider, LinearProgress } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import { useExam } from './ExamContext';

const C = {
  gold: '#d4974a', goldLight: '#f0c07a',
  green: '#80c99a', greenBg: 'rgba(106,177,135,0.12)', greenBorder: 'rgba(106,177,135,0.25)',
  red: '#e08880', redBg: 'rgba(192,86,74,0.08)', redBorder: 'rgba(192,86,74,0.2)',
  muted: '#9e8268', text: '#f0e6d6', border: 'rgba(210,170,120,0.14)',
  surface: 'rgba(255,240,220,0.04)',
};

export default function ExamDashboard({ onLogout }) {
  const { examApi } = useExam();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    examApi({ method: 'GET', url: '/api/exam/dashboard' })
      .then(r => setData(r.data))
      .catch(() => setError('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, [examApi]);

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', pt: 8 }}><CircularProgress sx={{ color: C.gold }} /></Box>;
  if (error) return <Alert severity="error" sx={{ m: 3 }}>{error}</Alert>;
  if (!data) return null;

  const { user, settings, attempts, passed_attempt, certificate, can_attempt, attempts_left } = data;

  return (
    <Box sx={{ p: { xs: 2, md: 4 } }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
            <Box sx={{ width: 36, height: 36, borderRadius: '10px', background: 'rgba(212,151,74,0.15)', border: '1px solid rgba(212,151,74,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', color: C.gold, fontFamily: 'Georgia, serif' }}>∞</Box>
            <Typography variant="h5" sx={{ color: C.text, fontWeight: 800 }}>Exam Portal</Typography>
          </Box>
          <Typography variant="body2" sx={{ color: C.muted }}>Welcome back, <strong style={{ color: C.goldLight }}>{user.full_name}</strong></Typography>
        </Box>
        <Button onClick={onLogout} variant="outlined" size="small"
          sx={{ color: C.muted, borderColor: C.border, textTransform: 'none', '&:hover': { borderColor: C.gold, color: C.gold } }}>
          Log Out
        </Button>
      </Box>

      {/* Certificate banner */}
      {certificate && (
        <Box sx={{ background: 'rgba(212,151,74,0.08)', border: '1px solid rgba(212,151,74,0.25)', borderRadius: '12px', p: 3, mb: 4, display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
          <EmojiEventsIcon sx={{ color: C.gold, fontSize: 36 }} />
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="subtitle1" sx={{ color: C.goldLight, fontWeight: 700 }}>Certificate Issued</Typography>
            <Typography variant="body2" sx={{ color: C.muted }}>Certificate No: <strong style={{ color: C.text }}>{certificate.certificate_no}</strong></Typography>
          </Box>
        </Box>
      )}

      {/* Stat cards */}
      <Grid container spacing={2.5} sx={{ mb: 4 }}>
        {[
          { label: 'Attempts Used', value: `${attempts.length} / ${settings.max_attempts}` },
          { label: 'Pass Score', value: `${settings.pass_percentage}%` },
          { label: 'Questions', value: settings.questions_per_exam },
          { label: 'Duration', value: `${settings.exam_duration_minutes} min` },
        ].map(s => (
          <Grid item xs={6} sm={3} key={s.label}>
            <Card sx={{ p: 2.5, background: C.surface, border: `1px solid ${C.border}`, borderRadius: '12px' }}>
              <Typography variant="caption" sx={{ color: C.muted, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{s.label}</Typography>
              <Typography variant="h5" sx={{ color: C.text, fontWeight: 800, mt: 0.5 }}>{s.value}</Typography>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Start exam CTA */}
      {can_attempt && !passed_attempt && (
        <Box sx={{ background: 'rgba(212,151,74,0.06)', border: '1px solid rgba(212,151,74,0.2)', borderRadius: '14px', p: 3.5, mb: 4, textAlign: 'center' }}>
          <Typography variant="h6" sx={{ color: C.text, fontWeight: 700, mb: 1 }}>
            {attempts.length === 0 ? 'Ready to start your certification exam?' : `Attempt ${attempts.length + 1} of ${settings.max_attempts}`}
          </Typography>
          <Typography variant="body2" sx={{ color: C.muted, mb: 2.5 }}>
            {settings.questions_per_exam} questions · {settings.exam_duration_minutes} minutes · {settings.pass_percentage}% to pass
          </Typography>
          <Button variant="contained" size="large" onClick={() => navigate('/dashboard/exam/take')}
            sx={{ background: `linear-gradient(135deg, ${C.gold}, #b8761e)`, color: '#1a0e00', fontWeight: 700, borderRadius: '10px', px: 4, textTransform: 'none', '&:hover': { background: `linear-gradient(135deg, ${C.goldLight}, ${C.gold})` } }}>
            Start Exam
          </Button>
        </Box>
      )}

      {!can_attempt && !passed_attempt && (
        <Alert severity="warning" sx={{ mb: 4, borderRadius: '10px' }}>You have used all {settings.max_attempts} attempts. Contact admin for further assistance.</Alert>
      )}

      {/* Attempt history */}
      {attempts.length > 0 && (
        <Box>
          <Typography variant="subtitle1" sx={{ color: C.text, fontWeight: 700, mb: 2 }}>Attempt History</Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {attempts.map((a, i) => (
              <Box key={a.id} sx={{ background: a.passed ? C.greenBg : C.redBg, border: `1px solid ${a.passed ? C.greenBorder : C.redBorder}`, borderRadius: '12px', p: 2.5, display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                <Box sx={{ width: 32, height: 32, borderRadius: '50%', background: a.passed ? 'rgba(106,177,135,0.2)' : 'rgba(192,86,74,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {a.passed
                    ? <CheckCircleIcon sx={{ color: C.green, fontSize: 18 }} />
                    : <CancelIcon sx={{ color: C.red, fontSize: 18 }} />}
                </Box>
                <Box sx={{ flexGrow: 1 }}>
                  <Typography variant="body2" sx={{ color: C.text, fontWeight: 600 }}>Attempt {i + 1}</Typography>
                  {a.submitted_at ? (
                    <>
                      <LinearProgress variant="determinate" value={a.percentage || 0}
                        sx={{ height: 4, borderRadius: 2, mt: 0.5, backgroundColor: 'rgba(255,255,255,0.08)', '& .MuiLinearProgress-bar': { backgroundColor: a.passed ? C.green : C.red } }} />
                      <Typography variant="caption" sx={{ color: C.muted }}>
                        Score: {a.score} · {a.percentage?.toFixed(1)}% · {new Date(a.submitted_at).toLocaleDateString()}
                      </Typography>
                    </>
                  ) : (
                    <Typography variant="caption" sx={{ color: C.gold }}>In progress</Typography>
                  )}
                </Box>
                <Chip label={a.passed ? 'PASSED' : a.submitted_at ? 'FAILED' : 'IN PROGRESS'}
                  size="small" sx={{ fontWeight: 700, fontSize: '0.65rem', backgroundColor: a.passed ? 'rgba(106,177,135,0.15)' : a.submitted_at ? 'rgba(192,86,74,0.12)' : 'rgba(212,151,74,0.12)', color: a.passed ? C.green : a.submitted_at ? C.red : C.gold, border: `1px solid ${a.passed ? C.greenBorder : a.submitted_at ? C.redBorder : 'rgba(212,151,74,0.25)'}` }} />
              </Box>
            ))}
          </Box>
        </Box>
      )}
    </Box>
  );
}
