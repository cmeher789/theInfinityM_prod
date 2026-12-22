import React, { useEffect, useState, useCallback } from 'react';
import {
  Box, Typography, Button, Tabs, Tab, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, Chip, Alert, CircularProgress,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, Select,
  MenuItem, FormControl, InputLabel, IconButton, Tooltip,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ToggleOnIcon from '@mui/icons-material/ToggleOn';
import ToggleOffIcon from '@mui/icons-material/ToggleOff';
import DownloadIcon from '@mui/icons-material/Download';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import { useExam } from './ExamContext';

const C = {
  gold: '#d4974a', goldLight: '#f0c07a', muted: '#9e8268',
  text: '#f0e6d6', border: 'rgba(210,170,120,0.14)', surface: 'rgba(255,240,220,0.04)',
  bg: '#0f0a07',
};

const BLANK_Q = { question: '', option_a: '', option_b: '', option_c: '', option_d: '', correct_option: 'A', level: 'basic' };
const BLANK_TASK = { title: '', description: '', instructions: '', resources: '', deadline: '' };

export default function ExamAdmin() {
  const { examApi } = useExam();
  const [tab, setTab] = useState(0);
  const [stats, setStats] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [certs, setCerts] = useState([]);
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  // question dialog
  const [qDialog, setQDialog] = useState(false);
  const [qForm, setQForm] = useState(BLANK_Q);
  const [editQId, setEditQId] = useState(null);

  // task dialog
  const [tDialog, setTDialog] = useState(false);
  const [tForm, setTForm] = useState(BLANK_TASK);
  const [editTId, setEditTId] = useState(null);

  // submission dialog
  const [sDialog, setSDialog] = useState(false);
  const [selSub, setSelSub] = useState(null);
  const [subFeedback, setSubFeedback] = useState('');
  const [subStatus, setSubStatus] = useState('approved');

  const load = useCallback(async (which) => {
    setLoading(true); setErr('');
    try {
      if (which === 'stats' || which === 'all') {
        const r = await examApi({ method: 'GET', url: '/api/exam/admin/stats' });
        setStats(r.data);
      }
      if (which === 'questions' || which === 'all') {
        const r = await examApi({ method: 'GET', url: '/api/exam/admin/questions' });
        setQuestions(r.data);
      }
      if (which === 'submissions' || which === 'all') {
        const r = await examApi({ method: 'GET', url: '/api/exam/admin/submissions' });
        setSubmissions(r.data);
      }
      if (which === 'certs' || which === 'all') {
        const r = await examApi({ method: 'GET', url: '/api/exam/admin/certificates' });
        setCerts(r.data);
      }
      if (which === 'internships' || which === 'all') {
        const r = await examApi({ method: 'GET', url: '/api/exam/admin/internships' });
        setInternships(r.data);
      }
    } catch (e) {
      setErr(e.response?.data?.error || 'Load failed');
    } finally {
      setLoading(false);
    }
  }, [examApi]);

  useEffect(() => { load('all'); }, [load]);

  // Questions
  const openAddQ = () => { setQForm(BLANK_Q); setEditQId(null); setQDialog(true); };
  const openEditQ = async (q) => { setQForm({ ...q }); setEditQId(q.id); setQDialog(true); };
  const saveQ = async () => {
    try {
      if (editQId) {
        await examApi({ method: 'PUT', url: `/api/exam/admin/questions/${editQId}`, data: qForm });
      } else {
        await examApi({ method: 'POST', url: '/api/exam/admin/questions', data: qForm });
      }
      setQDialog(false); load('questions');
    } catch (e) { alert(e.response?.data?.error || 'Save failed'); }
  };
  const deleteQ = async (id) => {
    if (!window.confirm('Delete this question?')) return;
    await examApi({ method: 'DELETE', url: `/api/exam/admin/questions/${id}` });
    load('questions');
  };
  const toggleQ = async (id) => {
    await examApi({ method: 'POST', url: `/api/exam/admin/questions/${id}/toggle` });
    load('questions');
  };
  const handleCsvImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData(); fd.append('csv', file);
    try {
      const r = await examApi({ method: 'POST', url: '/api/exam/admin/questions/import', data: fd, headers: { 'Content-Type': 'multipart/form-data' } });
      alert(`Imported ${r.data.inserted} questions`); load('questions');
    } catch (ex) { alert(ex.response?.data?.error || 'Import failed'); }
    e.target.value = '';
  };

  // Internships
  const openAddT = () => { setTForm(BLANK_TASK); setEditTId(null); setTDialog(true); };
  const openEditT = (t) => { setTForm({ title: t.title, description: t.description || '', instructions: t.instructions || '', resources: t.resources || '', deadline: t.deadline || '' }); setEditTId(t.id); setTDialog(true); };
  const saveT = async () => {
    try {
      if (editTId) {
        await examApi({ method: 'PUT', url: `/api/exam/admin/internships/${editTId}`, data: tForm });
      } else {
        await examApi({ method: 'POST', url: '/api/exam/admin/internships', data: tForm });
      }
      setTDialog(false); load('internships');
    } catch (e) { alert(e.response?.data?.error || 'Save failed'); }
  };
  const deleteT = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    await examApi({ method: 'DELETE', url: `/api/exam/admin/internships/${id}` });
    load('internships');
  };
  const toggleT = async (id) => {
    await examApi({ method: 'POST', url: `/api/exam/admin/internships/${id}/toggle` });
    load('internships');
  };

  // Submissions
  const openSubReview = (s) => { setSelSub(s); setSubFeedback(s.admin_feedback || ''); setSubStatus('approved'); setSDialog(true); };
  const saveSubReview = async () => {
    await examApi({ method: 'PUT', url: `/api/exam/admin/submissions/${selSub.id}`, data: { status: subStatus, admin_feedback: subFeedback } });
    setSDialog(false); load('submissions');
  };

  // Certs
  const approveCert = async (id) => { await examApi({ method: 'POST', url: `/api/exam/admin/certificates/${id}/approve` }); load('certs'); };
  const rejectCert = async (id) => {
    const note = window.prompt('Rejection reason (optional):') || '';
    await examApi({ method: 'POST', url: `/api/exam/admin/certificates/${id}/reject`, data: { note } });
    load('certs');
  };

  const exportCsv = () => {
    const token = localStorage.getItem('token');
    const a = document.createElement('a');
    a.href = `/api/exam/admin/export`;
    a.setAttribute('download', '');
    // Need auth — fetch manually
    examApi({ method: 'GET', url: '/api/exam/admin/export', responseType: 'blob' }).then(r => {
      const url = URL.createObjectURL(new Blob([r.data]));
      const a2 = document.createElement('a'); a2.href = url;
      a2.download = `interns-${new Date().toISOString().slice(0, 10)}.csv`;
      a2.click(); URL.revokeObjectURL(url);
    });
  };

  const statusChip = (s, map) => {
    const { label, color } = map[s] || { label: s, color: 'default' };
    return <Chip label={label} size="small" color={color} sx={{ fontWeight: 700, fontSize: '0.65rem' }} />;
  };

  if (loading && !stats) return <Box sx={{ display: 'flex', justifyContent: 'center', pt: 8 }}><CircularProgress sx={{ color: C.gold }} /></Box>;

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" sx={{ color: C.goldLight, fontWeight: 800 }}>Exam Admin</Typography>
        <Button size="small" startIcon={<DownloadIcon />} onClick={exportCsv}
          sx={{ color: C.gold, border: `1px solid ${C.border}`, textTransform: 'none', borderRadius: '8px' }}>
          Export CSV
        </Button>
      </Box>

      {err && <Alert severity="error" sx={{ mb: 2 }}>{err}</Alert>}

      {/* Stats row */}
      {stats && (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1.5, mb: 3 }}>
          {[
            { label: 'Interns', value: stats.total_users },
            { label: 'Exams Taken', value: stats.total_attempts },
            { label: 'Passed', value: stats.total_passed },
            { label: 'Questions', value: stats.total_questions },
            { label: 'Active Tasks', value: stats.total_tasks },
            { label: 'Pending Subs', value: stats.pending_submissions },
            { label: 'Pending Certs', value: stats.pending_certs },
            { label: 'Pass Rate', value: stats.total_attempts ? `${Math.round((stats.total_passed / stats.total_attempts) * 100)}%` : '—' },
          ].map(s => (
            <Box key={s.label} sx={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: '12px', p: 2, textAlign: 'center' }}>
              <Typography variant="h5" sx={{ color: C.goldLight, fontWeight: 800 }}>{s.value}</Typography>
              <Typography variant="caption" sx={{ color: C.muted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{s.label}</Typography>
            </Box>
          ))}
        </Box>
      )}

      <Tabs value={tab} onChange={(_, v) => setTab(v)}
        sx={{ mb: 2, borderBottom: `1px solid ${C.border}`, '& .MuiTab-root': { color: C.muted, textTransform: 'none', fontWeight: 600 }, '& .Mui-selected': { color: C.goldLight } }}
        TabIndicatorProps={{ style: { backgroundColor: C.gold } }}>
        <Tab label="Questions" />
        <Tab label="Submissions" />
        <Tab label="Certificates" />
        <Tab label="Internships" />
      </Tabs>

      {/* ── Questions ── */}
      {tab === 0 && (
        <Box>
          <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
            <Button size="small" startIcon={<AddIcon />} onClick={openAddQ}
              sx={{ background: `linear-gradient(135deg, ${C.gold}, #b8761e)`, color: '#1a0e00', fontWeight: 700, borderRadius: '8px', textTransform: 'none' }}>
              Add Question
            </Button>
            <Button size="small" startIcon={<UploadFileIcon />} component="label"
              sx={{ color: C.gold, border: `1px solid ${C.border}`, textTransform: 'none', borderRadius: '8px' }}>
              Import CSV <input type="file" accept=".csv" hidden onChange={handleCsvImport} />
            </Button>
          </Box>
          <TableContainer component={Paper} sx={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: '12px' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  {['#', 'Question', 'Level', 'Answer', 'Active', 'Actions'].map(h => (
                    <TableCell key={h} sx={{ color: C.muted, fontWeight: 700, borderBottom: `1px solid ${C.border}`, fontSize: '0.75rem' }}>{h}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {questions.map((q, i) => (
                  <TableRow key={q.id} sx={{ '&:hover': { background: 'rgba(212,151,74,0.04)' } }}>
                    <TableCell sx={{ color: C.muted, fontSize: '0.75rem', borderBottom: `1px solid ${C.border}` }}>{i + 1}</TableCell>
                    <TableCell sx={{ color: C.text, maxWidth: 300, fontSize: '0.8rem', borderBottom: `1px solid ${C.border}` }}>
                      <Box sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 280 }}>{q.question}</Box>
                    </TableCell>
                    <TableCell sx={{ borderBottom: `1px solid ${C.border}` }}>
                      <Chip label={q.level} size="small" sx={{ fontSize: '0.65rem', background: q.level === 'advanced' ? 'rgba(192,86,74,0.15)' : q.level === 'intermediate' ? 'rgba(212,151,74,0.12)' : 'rgba(80,180,120,0.12)', color: q.level === 'advanced' ? '#e08880' : q.level === 'intermediate' ? C.gold : '#80c99a', fontWeight: 700 }} />
                    </TableCell>
                    <TableCell sx={{ color: C.goldLight, fontWeight: 700, borderBottom: `1px solid ${C.border}` }}>{q.correct_option}</TableCell>
                    <TableCell sx={{ borderBottom: `1px solid ${C.border}` }}>
                      <Chip label={q.is_active ? 'On' : 'Off'} size="small" color={q.is_active ? 'success' : 'default'} sx={{ fontSize: '0.65rem', fontWeight: 700 }} />
                    </TableCell>
                    <TableCell sx={{ borderBottom: `1px solid ${C.border}` }}>
                      <Tooltip title="Edit"><IconButton size="small" onClick={() => openEditQ(q)} sx={{ color: C.gold }}><EditIcon fontSize="small" /></IconButton></Tooltip>
                      <Tooltip title={q.is_active ? 'Disable' : 'Enable'}><IconButton size="small" onClick={() => toggleQ(q.id)} sx={{ color: C.muted }}>{q.is_active ? <ToggleOnIcon fontSize="small" /> : <ToggleOffIcon fontSize="small" />}</IconButton></Tooltip>
                      <Tooltip title="Delete"><IconButton size="small" onClick={() => deleteQ(q.id)} sx={{ color: '#e08880' }}><DeleteIcon fontSize="small" /></IconButton></Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {/* ── Submissions ── */}
      {tab === 1 && (
        <TableContainer component={Paper} sx={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: '12px' }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                {['Intern', 'Task', 'Submitted', 'Status', 'Actions'].map(h => (
                  <TableCell key={h} sx={{ color: C.muted, fontWeight: 700, borderBottom: `1px solid ${C.border}`, fontSize: '0.75rem' }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {submissions.map(s => (
                <TableRow key={s.id} sx={{ '&:hover': { background: 'rgba(212,151,74,0.04)' } }}>
                  <TableCell sx={{ borderBottom: `1px solid ${C.border}` }}>
                    <Typography variant="body2" sx={{ color: C.text, fontWeight: 600, fontSize: '0.8rem' }}>{s.full_name}</Typography>
                    <Typography variant="caption" sx={{ color: C.muted }}>{s.email}</Typography>
                  </TableCell>
                  <TableCell sx={{ color: C.text, fontSize: '0.8rem', borderBottom: `1px solid ${C.border}` }}>{s.task_title}</TableCell>
                  <TableCell sx={{ color: C.muted, fontSize: '0.75rem', borderBottom: `1px solid ${C.border}` }}>{s.submitted_at ? new Date(s.submitted_at).toLocaleDateString('en-IN') : '—'}</TableCell>
                  <TableCell sx={{ borderBottom: `1px solid ${C.border}` }}>
                    {statusChip(s.status, {
                      pending: { label: 'Pending', color: 'warning' },
                      approved: { label: 'Approved', color: 'success' },
                      needs_revision: { label: 'Needs Revision', color: 'info' },
                      rejected: { label: 'Rejected', color: 'error' },
                    })}
                  </TableCell>
                  <TableCell sx={{ borderBottom: `1px solid ${C.border}` }}>
                    <Button size="small" onClick={() => openSubReview(s)}
                      sx={{ color: C.gold, border: `1px solid ${C.border}`, textTransform: 'none', borderRadius: '6px', fontSize: '0.7rem' }}>
                      Review
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {submissions.length === 0 && (
                <TableRow><TableCell colSpan={5} sx={{ color: C.muted, textAlign: 'center', py: 3 }}>No submissions yet</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* ── Certificates ── */}
      {tab === 2 && (
        <TableContainer component={Paper} sx={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: '12px' }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                {['Cert No', 'Intern', 'Program', 'Score', 'Issued', 'Status', 'Actions'].map(h => (
                  <TableCell key={h} sx={{ color: C.muted, fontWeight: 700, borderBottom: `1px solid ${C.border}`, fontSize: '0.75rem' }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {certs.map(cert => (
                <TableRow key={cert.id} sx={{ '&:hover': { background: 'rgba(212,151,74,0.04)' } }}>
                  <TableCell sx={{ color: C.goldLight, fontWeight: 700, fontSize: '0.75rem', borderBottom: `1px solid ${C.border}` }}>{cert.certificate_no}</TableCell>
                  <TableCell sx={{ borderBottom: `1px solid ${C.border}` }}>
                    <Typography variant="body2" sx={{ color: C.text, fontWeight: 600, fontSize: '0.8rem' }}>{cert.full_name}</Typography>
                    <Typography variant="caption" sx={{ color: C.muted }}>{cert.email}</Typography>
                  </TableCell>
                  <TableCell sx={{ color: C.muted, fontSize: '0.75rem', borderBottom: `1px solid ${C.border}` }}>{cert.program}</TableCell>
                  <TableCell sx={{ color: C.gold, fontWeight: 700, fontSize: '0.8rem', borderBottom: `1px solid ${C.border}` }}>{cert.score}/50 ({cert.percentage?.toFixed(1)}%)</TableCell>
                  <TableCell sx={{ color: C.muted, fontSize: '0.75rem', borderBottom: `1px solid ${C.border}` }}>{cert.issued_at ? new Date(cert.issued_at).toLocaleDateString('en-IN') : '—'}</TableCell>
                  <TableCell sx={{ borderBottom: `1px solid ${C.border}` }}>
                    {statusChip(cert.status || 'approved', {
                      approved: { label: 'Approved', color: 'success' },
                      pending: { label: 'Pending', color: 'warning' },
                      rejected: { label: 'Rejected', color: 'error' },
                    })}
                  </TableCell>
                  <TableCell sx={{ borderBottom: `1px solid ${C.border}` }}>
                    {cert.status !== 'approved' && (
                      <Tooltip title="Approve"><IconButton size="small" onClick={() => approveCert(cert.id)} sx={{ color: '#80c99a' }}><CheckCircleIcon fontSize="small" /></IconButton></Tooltip>
                    )}
                    {cert.status !== 'rejected' && (
                      <Tooltip title="Reject"><IconButton size="small" onClick={() => rejectCert(cert.id)} sx={{ color: '#e08880' }}><CancelIcon fontSize="small" /></IconButton></Tooltip>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {certs.length === 0 && (
                <TableRow><TableCell colSpan={7} sx={{ color: C.muted, textAlign: 'center', py: 3 }}>No certificates yet</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* ── Internships ── */}
      {tab === 3 && (
        <Box>
          <Button size="small" startIcon={<AddIcon />} onClick={openAddT} sx={{ mb: 2, background: `linear-gradient(135deg, ${C.gold}, #b8761e)`, color: '#1a0e00', fontWeight: 700, borderRadius: '8px', textTransform: 'none' }}>
            New Task
          </Button>
          <TableContainer component={Paper} sx={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: '12px' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  {['Title', 'Deadline', 'Submissions', 'Pending', 'Active', 'Actions'].map(h => (
                    <TableCell key={h} sx={{ color: C.muted, fontWeight: 700, borderBottom: `1px solid ${C.border}`, fontSize: '0.75rem' }}>{h}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {internships.map(t => (
                  <TableRow key={t.id} sx={{ '&:hover': { background: 'rgba(212,151,74,0.04)' } }}>
                    <TableCell sx={{ color: C.text, fontWeight: 600, fontSize: '0.8rem', borderBottom: `1px solid ${C.border}` }}>{t.title}</TableCell>
                    <TableCell sx={{ color: C.muted, fontSize: '0.75rem', borderBottom: `1px solid ${C.border}` }}>{t.deadline || '—'}</TableCell>
                    <TableCell sx={{ color: C.text, fontSize: '0.8rem', borderBottom: `1px solid ${C.border}` }}>{t.submission_count}</TableCell>
                    <TableCell sx={{ borderBottom: `1px solid ${C.border}` }}>
                      {t.pending_count > 0 && <Chip label={t.pending_count} size="small" color="warning" sx={{ fontWeight: 700 }} />}
                      {t.pending_count === 0 && <Typography variant="caption" sx={{ color: C.muted }}>0</Typography>}
                    </TableCell>
                    <TableCell sx={{ borderBottom: `1px solid ${C.border}` }}>
                      <Chip label={t.is_active ? 'Active' : 'Hidden'} size="small" color={t.is_active ? 'success' : 'default'} sx={{ fontSize: '0.65rem', fontWeight: 700 }} />
                    </TableCell>
                    <TableCell sx={{ borderBottom: `1px solid ${C.border}` }}>
                      <Tooltip title="Edit"><IconButton size="small" onClick={() => openEditT(t)} sx={{ color: C.gold }}><EditIcon fontSize="small" /></IconButton></Tooltip>
                      <Tooltip title={t.is_active ? 'Hide' : 'Show'}><IconButton size="small" onClick={() => toggleT(t.id)} sx={{ color: C.muted }}>{t.is_active ? <ToggleOnIcon fontSize="small" /> : <ToggleOffIcon fontSize="small" />}</IconButton></Tooltip>
                      <Tooltip title="Delete"><IconButton size="small" onClick={() => deleteT(t.id)} sx={{ color: '#e08880' }}><DeleteIcon fontSize="small" /></IconButton></Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
                {internships.length === 0 && (
                  <TableRow><TableCell colSpan={6} sx={{ color: C.muted, textAlign: 'center', py: 3 }}>No tasks yet</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {/* Question Dialog */}
      <Dialog open={qDialog} onClose={() => setQDialog(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { background: '#160f08', border: `1px solid ${C.border}`, borderRadius: '16px' } }}>
        <DialogTitle sx={{ color: C.goldLight, fontWeight: 700 }}>{editQId ? 'Edit Question' : 'Add Question'}</DialogTitle>
        <DialogContent>
          <TextField fullWidth multiline rows={3} label="Question" value={qForm.question} onChange={e => setQForm({ ...qForm, question: e.target.value })} sx={tfSx} />
          {['option_a', 'option_b', 'option_c', 'option_d'].map(opt => (
            <TextField key={opt} fullWidth label={`Option ${opt.slice(-1).toUpperCase()}`} value={qForm[opt]} onChange={e => setQForm({ ...qForm, [opt]: e.target.value })} sx={tfSx} />
          ))}
          <Box sx={{ display: 'flex', gap: 2, mt: 1 }}>
            <FormControl fullWidth sx={tfSx}>
              <InputLabel sx={{ color: C.muted }}>Correct</InputLabel>
              <Select value={qForm.correct_option} label="Correct" onChange={e => setQForm({ ...qForm, correct_option: e.target.value })} sx={{ color: C.text }}>
                {['A', 'B', 'C', 'D'].map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
              </Select>
            </FormControl>
            <FormControl fullWidth sx={tfSx}>
              <InputLabel sx={{ color: C.muted }}>Level</InputLabel>
              <Select value={qForm.level} label="Level" onChange={e => setQForm({ ...qForm, level: e.target.value })} sx={{ color: C.text }}>
                {['basic', 'intermediate', 'advanced'].map(l => <MenuItem key={l} value={l}>{l}</MenuItem>)}
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setQDialog(false)} sx={{ color: C.muted }}>Cancel</Button>
          <Button onClick={saveQ} variant="contained" sx={{ background: `linear-gradient(135deg, ${C.gold}, #b8761e)`, color: '#1a0e00', fontWeight: 700, borderRadius: '8px', textTransform: 'none' }}>Save</Button>
        </DialogActions>
      </Dialog>

      {/* Task Dialog */}
      <Dialog open={tDialog} onClose={() => setTDialog(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { background: '#160f08', border: `1px solid ${C.border}`, borderRadius: '16px' } }}>
        <DialogTitle sx={{ color: C.goldLight, fontWeight: 700 }}>{editTId ? 'Edit Task' : 'New Internship Task'}</DialogTitle>
        <DialogContent>
          <TextField fullWidth label="Title" value={tForm.title} onChange={e => setTForm({ ...tForm, title: e.target.value })} sx={tfSx} />
          <TextField fullWidth multiline rows={2} label="Description" value={tForm.description} onChange={e => setTForm({ ...tForm, description: e.target.value })} sx={tfSx} />
          <TextField fullWidth multiline rows={3} label="Instructions" value={tForm.instructions} onChange={e => setTForm({ ...tForm, instructions: e.target.value })} sx={tfSx} />
          <TextField fullWidth multiline rows={2} label="Resources / Links" value={tForm.resources} onChange={e => setTForm({ ...tForm, resources: e.target.value })} sx={tfSx} />
          <TextField fullWidth type="date" label="Deadline" InputLabelProps={{ shrink: true }} value={tForm.deadline} onChange={e => setTForm({ ...tForm, deadline: e.target.value })} sx={tfSx} />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setTDialog(false)} sx={{ color: C.muted }}>Cancel</Button>
          <Button onClick={saveT} variant="contained" sx={{ background: `linear-gradient(135deg, ${C.gold}, #b8761e)`, color: '#1a0e00', fontWeight: 700, borderRadius: '8px', textTransform: 'none' }}>Save</Button>
        </DialogActions>
      </Dialog>

      {/* Submission Review Dialog */}
      <Dialog open={sDialog} onClose={() => setSDialog(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { background: '#160f08', border: `1px solid ${C.border}`, borderRadius: '16px' } }}>
        <DialogTitle sx={{ color: C.goldLight, fontWeight: 700 }}>Review Submission</DialogTitle>
        <DialogContent>
          {selSub && (
            <Box>
              <Typography sx={{ color: C.text, fontWeight: 600 }}>{selSub.full_name}</Typography>
              <Typography sx={{ color: C.muted, fontSize: '0.85rem', mb: 2 }}>{selSub.task_title}</Typography>
              {selSub.submission_text && <Box sx={{ background: 'rgba(255,240,220,0.04)', border: `1px solid ${C.border}`, borderRadius: '8px', p: 2, mb: 2 }}><Typography sx={{ color: C.text, fontSize: '0.85rem', whiteSpace: 'pre-wrap' }}>{selSub.submission_text}</Typography></Box>}
              {selSub.submission_url && <Typography sx={{ color: C.gold, fontSize: '0.85rem', mb: 2 }}><a href={selSub.submission_url} target="_blank" rel="noreferrer" style={{ color: 'inherit' }}>{selSub.submission_url}</a></Typography>}
              <FormControl fullWidth sx={{ ...tfSx, mb: 2 }}>
                <InputLabel sx={{ color: C.muted }}>Decision</InputLabel>
                <Select value={subStatus} label="Decision" onChange={e => setSubStatus(e.target.value)} sx={{ color: C.text }}>
                  <MenuItem value="approved">Approved</MenuItem>
                  <MenuItem value="needs_revision">Needs Revision</MenuItem>
                  <MenuItem value="rejected">Rejected</MenuItem>
                </Select>
              </FormControl>
              <TextField fullWidth multiline rows={2} label="Feedback (optional)" value={subFeedback} onChange={e => setSubFeedback(e.target.value)} sx={tfSx} />
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setSDialog(false)} sx={{ color: C.muted }}>Cancel</Button>
          <Button onClick={saveSubReview} variant="contained" sx={{ background: `linear-gradient(135deg, ${C.gold}, #b8761e)`, color: '#1a0e00', fontWeight: 700, borderRadius: '8px', textTransform: 'none' }}>Submit Review</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

const tfSx = {
  mb: 1.5,
  '& .MuiInputBase-input': { color: '#f0e6d6' },
  '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: 'rgba(210,170,120,0.2)' }, '&:hover fieldset': { borderColor: 'rgba(210,170,120,0.4)' } },
  '& .MuiInputLabel-root': { color: '#9e8268' },
};
