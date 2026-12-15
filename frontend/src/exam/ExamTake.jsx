import React, { useEffect, useState, useRef, useCallback } from 'react';
import { Box, Typography, Button, CircularProgress, Alert, LinearProgress, Chip } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useExam } from './ExamContext';

const C = {
  gold: '#d4974a', goldLight: '#f0c07a', goldGlow: 'rgba(212,151,74,0.4)',
  muted: '#9e8268', text: '#f0e6d6', border: 'rgba(210,170,120,0.14)',
  surface: 'rgba(255,240,220,0.04)',
};

export default function ExamTake() {
  const { examApi } = useExam();
  const navigate = useNavigate();
  const [attemptId, setAttemptId] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [current, setCurrent] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const saveTimer = useRef(null);
  const duration = useRef(60);

  const submitExam = useCallback(async (ans, aId) => {
    setSubmitting(true);
    try {
      const { data } = await examApi({ method: 'POST', url: '/api/exam/submit', data: { attemptId: aId, answers: ans } });
      navigate(`/dashboard/exam/result?score=${data.score}&total=${data.total}&passed=${data.passed}&cert=${data.certificate_no || ''}`);
    } catch {
      setError('Submission failed. Please try again.');
      setSubmitting(false);
    }
  }, [examApi, navigate]);

  useEffect(() => {
    async function init() {
      try {
        const { data: startData } = await examApi({ method: 'POST', url: '/api/exam/start' });
        const aId = startData.attemptId;
        setAttemptId(aId);
        const { data } = await examApi({ method: 'GET', url: `/api/exam/questions?attemptId=${aId}` });
        setQuestions(data.questions);
        setAnswers(data.savedAnswers || {});
        duration.current = data.duration;
        const elapsed = Math.floor((Date.now() - new Date(data.startedAt).getTime()) / 1000);
        const remaining = data.duration * 60 - elapsed;
        setTimeLeft(remaining > 0 ? remaining : 0);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to start exam');
      } finally {
        setLoading(false);
      }
    }
    init();
  }, [examApi]);

  // Timer
  useEffect(() => {
    if (timeLeft <= 0 || loading || !attemptId) return;
    const t = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(t);
          submitExam(answers, attemptId);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [timeLeft, loading, attemptId, answers, submitExam]);

  // Auto-save every 30s
  useEffect(() => {
    if (!attemptId) return;
    saveTimer.current = setInterval(() => {
      examApi({ method: 'POST', url: '/api/exam/save', data: { attemptId, answers } }).catch(() => {});
    }, 30000);
    return () => clearInterval(saveTimer.current);
  }, [attemptId, answers, examApi]);

  const selectAnswer = (qId, opt) => setAnswers(prev => ({ ...prev, [String(qId)]: opt }));

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', pt: 8 }}><CircularProgress sx={{ color: C.gold }} /></Box>;
  if (error) return (
    <Box sx={{ p: 4, textAlign: 'center' }}>
      <Alert severity="error" sx={{ maxWidth: 400, mx: 'auto', mb: 3 }}>{error}</Alert>
      <Button onClick={() => navigate('/dashboard/exam')} variant="outlined" sx={{ color: C.gold, borderColor: C.gold }}>Back to Dashboard</Button>
    </Box>
  );

  const q = questions[current];
  const answered = Object.keys(answers).length;
  const progress = (answered / questions.length) * 100;
  const isLowTime = timeLeft < 300;

  return (
    <Box sx={{ minHeight: '80vh', p: { xs: 2, md: 4 }, maxWidth: 860, mx: 'auto' }}>
      {/* Header bar */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, background: C.surface, border: `1px solid ${C.border}`, borderRadius: '12px', px: 3, py: 2, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="caption" sx={{ color: C.muted, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Question</Typography>
          <Typography variant="h6" sx={{ color: C.text, fontWeight: 700 }}>{current + 1} of {questions.length}</Typography>
        </Box>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="caption" sx={{ color: C.muted }}>Answered</Typography>
          <Typography variant="subtitle1" sx={{ color: C.goldLight, fontWeight: 700 }}>{answered}/{questions.length}</Typography>
        </Box>
        <Box sx={{ textAlign: 'right' }}>
          <Typography variant="caption" sx={{ color: C.muted }}>Time Remaining</Typography>
          <Typography variant="h6" sx={{ color: isLowTime ? '#e08880' : C.gold, fontWeight: 800, fontFamily: 'monospace' }}>
            {formatTime(timeLeft)}
          </Typography>
        </Box>
      </Box>

      <LinearProgress variant="determinate" value={progress}
        sx={{ mb: 3, height: 5, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.06)', '& .MuiLinearProgress-bar': { backgroundColor: C.gold } }} />

      {/* Question */}
      <Box sx={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: '14px', p: { xs: 2.5, md: 4 }, mb: 3 }}>
        <Typography variant="body1" sx={{ color: C.text, fontWeight: 600, lineHeight: 1.7, mb: 3, fontSize: '1.05rem' }}>
          {q.question}
        </Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {['A', 'B', 'C', 'D'].map(opt => {
            const val = q[`option_${opt.toLowerCase()}`];
            const selected = answers[String(q.id)] === opt;
            return (
              <Box key={opt} onClick={() => selectAnswer(q.id, opt)}
                sx={{
                  display: 'flex', alignItems: 'center', gap: 2, p: 2, borderRadius: '10px', cursor: 'pointer',
                  border: selected ? `1px solid ${C.gold}` : `1px solid ${C.border}`,
                  background: selected ? 'rgba(212,151,74,0.1)' : 'rgba(0,0,0,0.2)',
                  transition: 'all 0.15s',
                  '&:hover': { border: `1px solid ${C.gold}`, background: 'rgba(212,151,74,0.06)' },
                }}>
                <Box sx={{ width: 28, height: 28, borderRadius: '50%', border: `1.5px solid ${selected ? C.gold : C.border}`, background: selected ? 'rgba(212,151,74,0.2)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Typography variant="caption" sx={{ color: selected ? C.gold : C.muted, fontWeight: 700 }}>{opt}</Typography>
                </Box>
                <Typography variant="body2" sx={{ color: selected ? C.goldLight : C.text, fontWeight: selected ? 600 : 400 }}>{val}</Typography>
              </Box>
            );
          })}
        </Box>
      </Box>

      {/* Navigation */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Button disabled={current === 0} onClick={() => setCurrent(c => c - 1)} variant="outlined"
          sx={{ color: C.muted, borderColor: C.border, textTransform: 'none', '&:hover': { borderColor: C.gold } }}>
          ← Previous
        </Button>

        {/* Quick nav */}
        <Box sx={{ display: 'flex', gap: 0.6, flexWrap: 'wrap', justifyContent: 'center', maxWidth: 320 }}>
          {questions.slice(0, 20).map((qq, i) => (
            <Box key={qq.id} onClick={() => setCurrent(i)}
              sx={{
                width: 26, height: 26, borderRadius: '5px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.65rem', fontWeight: 700,
                background: i === current ? C.gold : answers[String(qq.id)] ? 'rgba(212,151,74,0.2)' : 'rgba(255,255,255,0.05)',
                color: i === current ? '#1a0e00' : answers[String(qq.id)] ? C.goldLight : C.muted,
                border: `1px solid ${i === current ? C.gold : answers[String(qq.id)] ? 'rgba(212,151,74,0.3)' : C.border}`,
              }}>
              {i + 1}
            </Box>
          ))}
          {questions.length > 20 && <Typography variant="caption" sx={{ color: C.muted, alignSelf: 'center' }}>+{questions.length - 20}</Typography>}
        </Box>

        {current < questions.length - 1 ? (
          <Button onClick={() => setCurrent(c => c + 1)} variant="outlined"
            sx={{ color: C.gold, borderColor: C.gold, textTransform: 'none', '&:hover': { background: 'rgba(212,151,74,0.08)' } }}>
            Next →
          </Button>
        ) : (
          <Button onClick={() => submitExam(answers, attemptId)} disabled={submitting} variant="contained"
            sx={{ background: `linear-gradient(135deg, ${C.gold}, #b8761e)`, color: '#1a0e00', fontWeight: 700, borderRadius: '10px', textTransform: 'none', '&:hover': { background: `linear-gradient(135deg, ${C.goldLight}, ${C.gold})` } }}>
            {submitting ? <CircularProgress size={18} /> : 'Submit Exam'}
          </Button>
        )}
      </Box>
    </Box>
  );
}
