import React from 'react';
import { Box, Card, CardActionArea, Grid, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import QuizIcon from '@mui/icons-material/Quiz';
import WorkOutlineIcon from '@mui/icons-material/WorkOutline';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

const SECTIONS = [
  {
    key: 'exam',
    title: 'Test for Internship',
    description: 'Take the certification exam: timed questions across basic, intermediate and advanced levels. Pass to unlock your certificate.',
    cta: 'Start or review exam',
    path: '/dashboard/exam',
    requiresLogin: true,
    icon: QuizIcon,
    color: '#d4974a',
  },
  {
    key: 'internship',
    title: 'Internship',
    description: 'See the internship tasks assigned to you, submit your work and track feedback from reviewers.',
    cta: 'View my tasks',
    path: '/dashboard/exam/internships',
    requiresLogin: true,
    icon: WorkOutlineIcon,
    color: '#34d399',
  },
  {
    key: 'products',
    title: 'Product List',
    description: 'Browse every product in the directory with categories, pricing and quick links to each website.',
    cta: 'Browse products',
    path: '/products',
    icon: Inventory2Icon,
    color: '#38bdf8',
  },
];

export default function QuickAccessCards() {
  const navigate = useNavigate();

  return (
    <Box component="section" aria-label="Get started">
      <Box sx={{ textAlign: 'center', mb: 6 }}>
        <Typography variant="overline" sx={{ color: '#38bdf8', fontWeight: 700, letterSpacing: '0.12em' }}>
          Get started
        </Typography>
        <Typography variant="h4" sx={{ fontWeight: 800, fontFamily: '"Outfit", sans-serif', mt: 1, mb: 1.5 }}>
          What would you like to do?
        </Typography>
        <Typography sx={{ color: '#94a3b8', maxWidth: 560, mx: 'auto' }}>
          Get certified, work on real internship tasks, or explore our curated product directory.
        </Typography>
      </Box>
      <Grid container spacing={4}>
        {SECTIONS.map(({ key, title, description, cta, path, requiresLogin, icon: Icon, color }) => (
          <Grid item xs={12} md={4} key={key}>
            <Card
              sx={{
                height: '100%',
                backgroundColor: '#1e293b',
                border: '1px solid #334155',
                borderRadius: '16px',
                transition: 'transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  borderColor: color,
                  boxShadow: `0 16px 32px -12px ${color}55`,
                },
              }}
            >
              <CardActionArea
                onClick={() => navigate(requiresLogin && !localStorage.getItem('token') ? '/signin' : path)}
                data-testid={`quick-access-${key}`}
                sx={{ height: '100%', p: 4, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start' }}
              >
                <Box
                  sx={{
                    width: 52, height: 52, borderRadius: '14px', mb: 2.5,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    backgroundColor: `${color}1f`, border: `1px solid ${color}40`,
                  }}
                >
                  <Icon sx={{ color, fontSize: 28 }} />
                </Box>
                <Typography variant="h6" sx={{ fontWeight: 800, color: '#f8fafc', fontFamily: '"Outfit", sans-serif', mb: 1 }}>
                  {title}
                </Typography>
                <Typography variant="body2" sx={{ color: '#94a3b8', mb: 3, flexGrow: 1, lineHeight: 1.6 }}>
                  {description}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color, fontWeight: 700, fontSize: '0.875rem' }}>
                  {requiresLogin && !localStorage.getItem('token') ? 'Sign in to continue' : cta}
                  <ArrowForwardIcon sx={{ fontSize: 18 }} />
                </Box>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
