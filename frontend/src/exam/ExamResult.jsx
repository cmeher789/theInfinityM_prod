import React, { useState } from 'react';
import { Box, Typography, Button, CircularProgress } from '@mui/material';
import { useNavigate, useSearchParams } from 'react-router-dom';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import DownloadIcon from '@mui/icons-material/Download';
import { useExam } from './ExamContext';

const C = {
  gold: '#d4974a', goldLight: '#f0c07a',
  green: '#80c99a', greenBg: 'rgba(106,177,135,0.12)', greenBorder: 'rgba(106,177,135,0.25)',
  red: '#e08880', redBg: 'rgba(192,86,74,0.08)', redBorder: 'rgba(192,86,74,0.2)',
  muted: '#9e8268', text: '#f0e6d6', border: 'rgba(210,170,120,0.14)',
};

export default function ExamResult() {
  const navigate = useNavigate();
  const { examApi } = useExam();
  const [params] = useSearchParams();
  const [downloading, setDownloading] = useState(false);

  const score = Number(params.get('score') || 0);
  const total = Number(params.get('total') || 20);
  const passed = params.get('passed') === 'true';
  const cert = params.get('cert');
  const percentage = ((score / total) * 100).toFixed(1);

  const downloadCert = async () => {
    setDownloading(true);
    try {
      const r = await examApi({ method: 'GET', url: `/api/exam/certificate/download/${cert}`, responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([r.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `certificate-${cert}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      alert('Download failed. Please try again from the dashboard.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Box sx={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center', p: 3 }}>
      <Box sx={{
        maxWidth: 480, width: '100%', textAlign: 'center',
        background: passed ? C.greenBg : C.redBg,
        border: `1px solid ${passed ? C.greenBorder : C.redBorder}`,
        borderRadius: '20px', p: { xs: 3, md: 5 },
      }}>
        {passed ? (
          <>
            <EmojiEventsIcon sx={{ color: C.gold, fontSize: 64, mb: 1 }} />
            <Typography variant="h4" sx={{ color: C.goldLight, fontWeight: 800, mb: 1 }}>Congratulations!</Typography>
            <Typography variant="body1" sx={{ color: C.text, mb: 3 }}>You passed the certification exam.</Typography>
          </>
        ) : (
          <>
            <CancelIcon sx={{ color: C.red, fontSize: 64, mb: 1 }} />
            <Typography variant="h4" sx={{ color: C.red, fontWeight: 800, mb: 1 }}>Not Passed</Typography>
            <Typography variant="body1" sx={{ color: C.muted, mb: 3 }}>Keep studying and try again.</Typography>
          </>
        )}

        {/* Score ring */}
        <Box sx={{ position: 'relative', display: 'inline-flex', mb: 3 }}>
          <CircularProgress variant="determinate" value={Number(percentage)} size={120}
            sx={{ color: passed ? C.green : C.red, '& .MuiCircularProgress-circle': { strokeLinecap: 'round' } }} />
          <Box sx={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <Typography variant="h5" sx={{ color: C.text, fontWeight: 800 }}>{percentage}%</Typography>
            <Typography variant="caption" sx={{ color: C.muted }}>{score}/{total}</Typography>
          </Box>
        </Box>

        {cert && (
          <Box sx={{ background: 'rgba(212,151,74,0.08)', border: '1px solid rgba(212,151,74,0.2)', borderRadius: '10px', p: 2, mb: 3 }}>
            <Typography variant="caption" sx={{ color: C.muted, display: 'block' }}>Certificate Number</Typography>
            <Typography variant="body1" sx={{ color: C.goldLight, fontWeight: 700, letterSpacing: '0.08em' }}>{cert}</Typography>
          </Box>
        )}

        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Button onClick={() => navigate('/dashboard/exam')} variant="contained"
            sx={{ background: `linear-gradient(135deg, ${C.gold}, #b8761e)`, color: '#1a0e00', fontWeight: 700, borderRadius: '10px', textTransform: 'none', '&:hover': { background: `linear-gradient(135deg, ${C.goldLight}, ${C.gold})` } }}>
            Back to Dashboard
          </Button>
          {passed && cert && (
            <Button onClick={downloadCert} disabled={downloading} startIcon={<DownloadIcon />} variant="outlined"
              sx={{ color: C.gold, borderColor: 'rgba(212,151,74,0.4)', borderRadius: '10px', textTransform: 'none', fontWeight: 700, '&:hover': { borderColor: C.gold, background: 'rgba(212,151,74,0.08)' } }}>
              {downloading ? 'Downloading...' : 'Download Certificate'}
            </Button>
          )}
        </Box>
      </Box>
    </Box>
  );
}
