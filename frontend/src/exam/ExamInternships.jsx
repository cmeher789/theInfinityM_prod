import React, { useEffect, useState } from 'react';
import {
  Box, Typography, Button, Card, Chip, CircularProgress, Alert,
  Collapse, TextField, Dialog, DialogTitle, DialogContent, DialogActions,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import AssignmentIcon from '@mui/icons-material/Assignment';
import { useExam } from './ExamContext';

const C = {
  gold: '#d4974a', goldLight: '#f0c07a', muted: '#9e8268',
  text: '#f0e6d6', border: 'rgba(210,170,120,0.14)', surface: 'rgba(255,240,220,0.04)',
};

const STATUS_MAP = {
  pending:         { label: 'Under Review',   color: 'warning' },
  approved:        { label: 'Approved',        color: 'success' },
  needs_revision:  { label: 'Needs Revision',  color: 'info'    },
  rejected:        { label: 'Rejected',        color: 'error'   },
};

export default function ExamInternships() {
  const { examApi } = useExam();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [expanded, setExpanded] = useState(null);
  const [submitDialog, setSubmitDialog] = useState(false);
  const [selTask, setSelTask] = useState(null);
  const [form, setForm] = useState({ submission_text: '', submission_url: '' });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const r = await examApi({ method: 'GET', url: '/api/exam/internships' });
      setTasks(r.data);
    } catch (e) {
      setErr(e.response?.data?.error || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTasks(); }, []);

  const openSubmit = (task) => {
    setSelTask(task);
    setForm({ submission_text: '', submission_url: '' });
    setSubmitDialog(true);
  };

  const handleSubmit = async () => {
    if (!form.submission_text && !form.submission_url) {
      alert('Please add your submission text or a link');
      return;
    }
    setSubmitting(true);
    try {
      await examApi({ method: 'POST', url: `/api/exam/internships/${selTask.id}/submit`, data: form });
      setSubmitDialog(false);
      setSuccess('Submission sent! Check back for feedback.');
      fetchTasks();
    } catch (e) {
      alert(e.response?.data?.error || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', pt: 8 }}><CircularProgress sx={{ color: C.gold }} /></Box>;

  return (
    <Box sx={{ p: { xs: 2, md: 4 } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
        <AssignmentIcon sx={{ color: C.gold, fontSize: 28 }} />
        <Typography variant="h5" sx={{ color: C.goldLight, fontWeight: 800 }}>Internship Tasks</Typography>
      </Box>

      {err && <Alert severity="error" sx={{ mb: 2 }}>{err}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>{success}</Alert>}

      {tasks.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 6 }}>
          <Typography sx={{ color: C.muted }}>No tasks assigned yet. Check back soon.</Typography>
        </Box>
      )}

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {tasks.map(task => (
          <Card key={task.id} sx={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: '14px', overflow: 'hidden' }}>
            <Box
              sx={{ p: 2.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', '&:hover': { background: 'rgba(212,151,74,0.04)' } }}
              onClick={() => setExpanded(expanded === task.id ? null : task.id)}
            >
              <Box sx={{ flexGrow: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                  <Typography variant="subtitle1" sx={{ color: C.text, fontWeight: 700 }}>{task.title}</Typography>
                  {task.my_status && (
                    <Chip
                      label={STATUS_MAP[task.my_status]?.label || task.my_status}
                      size="small"
                      color={STATUS_MAP[task.my_status]?.color || 'default'}
                      sx={{ fontWeight: 700, fontSize: '0.65rem' }}
                    />
                  )}
                </Box>
                {task.deadline && (
                  <Typography variant="caption" sx={{ color: C.muted }}>
                    Deadline: {new Date(task.deadline).toLocaleDateString('en-IN')}
                  </Typography>
                )}
              </Box>
              {expanded === task.id ? <ExpandLessIcon sx={{ color: C.muted }} /> : <ExpandMoreIcon sx={{ color: C.muted }} />}
            </Box>

            <Collapse in={expanded === task.id}>
              <Box sx={{ px: 2.5, pb: 2.5, borderTop: `1px solid ${C.border}` }}>
                {task.description && (
                  <Typography sx={{ color: C.text, fontSize: '0.9rem', mt: 2, mb: 1.5 }}>{task.description}</Typography>
                )}
                {task.instructions && (
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="caption" sx={{ color: C.muted, textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700 }}>Instructions</Typography>
                    <Typography sx={{ color: C.text, fontSize: '0.85rem', mt: 0.5, whiteSpace: 'pre-wrap' }}>{task.instructions}</Typography>
                  </Box>
                )}
                {task.resources && (
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="caption" sx={{ color: C.muted, textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700 }}>Resources</Typography>
                    <Typography sx={{ color: C.gold, fontSize: '0.85rem', mt: 0.5, whiteSpace: 'pre-wrap' }}>{task.resources}</Typography>
                  </Box>
                )}
                <Button
                  variant="contained"
                  onClick={() => openSubmit(task)}
                  sx={{ mt: 1, background: `linear-gradient(135deg, ${C.gold}, #b8761e)`, color: '#1a0e00', fontWeight: 700, borderRadius: '10px', textTransform: 'none' }}
                >
                  {task.my_status ? 'Resubmit' : 'Submit Work'}
                </Button>
              </Box>
            </Collapse>
          </Card>
        ))}
      </Box>

      {/* Submit Dialog */}
      <Dialog open={submitDialog} onClose={() => setSubmitDialog(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { background: '#160f08', border: `1px solid ${C.border}`, borderRadius: '16px' } }}>
        <DialogTitle sx={{ color: C.goldLight, fontWeight: 700 }}>
          Submit: {selTask?.title}
        </DialogTitle>
        <DialogContent>
          <TextField
            fullWidth multiline rows={5}
            label="Your Work / Answer"
            value={form.submission_text}
            onChange={e => setForm({ ...form, submission_text: e.target.value })}
            placeholder="Describe your work, paste code, write your answer..."
            sx={{ mb: 2, mt: 1, '& .MuiInputBase-input': { color: C.text }, '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: 'rgba(210,170,120,0.2)' } }, '& .MuiInputLabel-root': { color: C.muted } }}
          />
          <TextField
            fullWidth
            label="Link (GitHub / Drive / Portfolio, optional)"
            value={form.submission_url}
            onChange={e => setForm({ ...form, submission_url: e.target.value })}
            placeholder="https://..."
            sx={{ '& .MuiInputBase-input': { color: C.text }, '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: 'rgba(210,170,120,0.2)' } }, '& .MuiInputLabel-root': { color: C.muted } }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setSubmitDialog(false)} sx={{ color: C.muted }}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={submitting} variant="contained"
            sx={{ background: `linear-gradient(135deg, ${C.gold}, #b8761e)`, color: '#1a0e00', fontWeight: 700, borderRadius: '8px', textTransform: 'none' }}>
            {submitting ? 'Submitting...' : 'Submit'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
