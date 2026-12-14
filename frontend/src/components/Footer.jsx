import React from 'react';
import { Box, Container, Grid, Typography, Link, IconButton, Divider } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import FacebookIcon from '@mui/icons-material/Facebook';
import TwitterIcon from '@mui/icons-material/Twitter';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import GitHubIcon from '@mui/icons-material/GitHub';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import LocationOnIcon from '@mui/icons-material/LocationOn';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <Box
      component="footer"
      sx={{
        background: 'linear-gradient(180deg, #0f172a 0%, #020617 100%)',
        color: '#94a3b8',
        pt: 8,
        pb: 4,
        borderTop: '1px solid #1e293b',
      }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={4} sx={{ mb: 6 }}>
          {/* Brand Column */}
          <Grid item xs={12} md={4}>
            <Typography
              variant="h5"
              sx={{
                fontFamily: '"Outfit", "Inter", sans-serif',
                fontWeight: 800,
                mb: 2.5,
                background: 'linear-gradient(45deg, #38bdf8 0%, #a78bfa 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                display: 'inline-block'
              }}
            >
              The Infinity M
            </Typography>
            <Typography variant="body2" sx={{ lineHeight: 1.7, mb: 3, pr: { md: 4 } }}>
              A premium, curated directory showcasing top-tier SaaS applications, digital tools, and developer resources designed to optimize and accelerate your workflow.
            </Typography>
            <Box sx={{ display: 'flex', gap: 1.5 }}>
              <IconButton
                component="a"
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                sx={{
                  color: '#94a3b8',
                  bgcolor: '#1e293b',
                  '&:hover': { color: '#38bdf8', bgcolor: 'rgba(56,189,248,0.1)', transform: 'translateY(-3px)' },
                  transition: 'all 0.2s ease-in-out'
                }}
              >
                <FacebookIcon size="small" />
              </IconButton>
              <IconButton
                component="a"
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                sx={{
                  color: '#94a3b8',
                  bgcolor: '#1e293b',
                  '&:hover': { color: '#38bdf8', bgcolor: 'rgba(56,189,248,0.1)', transform: 'translateY(-3px)' },
                  transition: 'all 0.2s ease-in-out'
                }}
              >
                <TwitterIcon size="small" />
              </IconButton>
              <IconButton
                component="a"
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                sx={{
                  color: '#94a3b8',
                  bgcolor: '#1e293b',
                  '&:hover': { color: '#38bdf8', bgcolor: 'rgba(56,189,248,0.1)', transform: 'translateY(-3px)' },
                  transition: 'all 0.2s ease-in-out'
                }}
              >
                <LinkedInIcon size="small" />
              </IconButton>
              <IconButton
                component="a"
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                sx={{
                  color: '#94a3b8',
                  bgcolor: '#1e293b',
                  '&:hover': { color: '#38bdf8', bgcolor: 'rgba(56,189,248,0.1)', transform: 'translateY(-3px)' },
                  transition: 'all 0.2s ease-in-out'
                }}
              >
                <GitHubIcon size="small" />
              </IconButton>
            </Box>
          </Grid>

          {/* Quick Links Column */}
          <Grid item xs={6} sm={4} md={2.5}>
            <Typography variant="subtitle1" sx={{ color: '#f8fafc', fontWeight: 700, mb: 3 }}>
              Quick Links
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              <Link
                component={RouterLink}
                to="/"
                sx={{
                  color: '#94a3b8',
                  textDecoration: 'none',
                  '&:hover': { color: '#38bdf8', pl: 0.5 },
                  transition: 'all 0.2s ease-in-out',
                  fontSize: '0.9rem'
                }}
              >
                Explore Products
              </Link>
              <Link
                component={RouterLink}
                to="/signup"
                sx={{
                  color: '#94a3b8',
                  textDecoration: 'none',
                  '&:hover': { color: '#38bdf8', pl: 0.5 },
                  transition: 'all 0.2s ease-in-out',
                  fontSize: '0.9rem'
                }}
              >
                Join Community
              </Link>
              <Link
                component={RouterLink}
                to="/signin"
                sx={{
                  color: '#94a3b8',
                  textDecoration: 'none',
                  '&:hover': { color: '#38bdf8', pl: 0.5 },
                  transition: 'all 0.2s ease-in-out',
                  fontSize: '0.9rem'
                }}
              >
                Sign In
              </Link>
              <Link
                component={RouterLink}
                to="/dashboard"
                sx={{
                  color: '#94a3b8',
                  textDecoration: 'none',
                  '&:hover': { color: '#38bdf8', pl: 0.5 },
                  transition: 'all 0.2s ease-in-out',
                  fontSize: '0.9rem'
                }}
              >
                Dashboard
              </Link>
            </Box>
          </Grid>

          {/* Support / Features Column */}
          <Grid item xs={6} sm={4} md={2.5}>
            <Typography variant="subtitle1" sx={{ color: '#f8fafc', fontWeight: 700, mb: 3 }}>
              Sections
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              <Link
                href="#products-directory"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById('products-directory')?.scrollIntoView({ behavior: 'smooth' });
                }}
                sx={{
                  color: '#94a3b8',
                  textDecoration: 'none',
                  '&:hover': { color: '#38bdf8', pl: 0.5 },
                  transition: 'all 0.2s ease-in-out',
                  fontSize: '0.9rem'
                }}
              >
                Product Directory
              </Link>
              <Link
                href="#feedback-section"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById('feedback-section')?.scrollIntoView({ behavior: 'smooth' });
                }}
                sx={{
                  color: '#94a3b8',
                  textDecoration: 'none',
                  '&:hover': { color: '#38bdf8', pl: 0.5 },
                  transition: 'all 0.2s ease-in-out',
                  fontSize: '0.9rem'
                }}
              >
                User Feedback
              </Link>
              <Link
                href="#contact-section"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById('contact-section')?.scrollIntoView({ behavior: 'smooth' });
                }}
                sx={{
                  color: '#94a3b8',
                  textDecoration: 'none',
                  '&:hover': { color: '#38bdf8', pl: 0.5 },
                  transition: 'all 0.2s ease-in-out',
                  fontSize: '0.9rem'
                }}
              >
                Contact Us
              </Link>
            </Box>
          </Grid>

          {/* Contact Info Column */}
          <Grid item xs={12} sm={4} md={3}>
            <Typography variant="subtitle1" sx={{ color: '#f8fafc', fontWeight: 700, mb: 3 }}>
              Contact Us
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                <LocationOnIcon sx={{ color: '#38bdf8', fontSize: 20, mt: 0.5 }} />
                <Typography variant="body2" sx={{ lineHeight: 1.5 }}>
                  100 Tech Park, Suite 400<br />Silicon Valley, CA 94025
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <PhoneIcon sx={{ color: '#38bdf8', fontSize: 20 }} />
                <Typography variant="body2">+1 (555) 019-2834</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <EmailIcon sx={{ color: '#38bdf8', fontSize: 20 }} />
                <Typography variant="body2">
                  <Link href="mailto:support@theinfinitym.com" sx={{ color: '#94a3b8', textDecoration: 'none', '&:hover': { color: '#38bdf8' } }}>
                    support@theinfinitym.com
                  </Link>
                </Typography>
              </Box>
            </Box>
          </Grid>
        </Grid>

        <Divider sx={{ borderColor: '#1e293b', mb: 4 }} />

        {/* Footer Bottom */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 2,
          }}
        >
          <Typography variant="body2" sx={{ fontSize: '0.85rem' }}>
            &copy; {currentYear} The Infinity M. All rights reserved.
          </Typography>
          <Box sx={{ display: 'flex', gap: 3 }}>
            <Link href="#" sx={{ color: '#64748b', fontSize: '0.85rem', textDecoration: 'none', '&:hover': { color: '#94a3b8' } }}>
              Privacy Policy
            </Link>
            <Link href="#" sx={{ color: '#64748b', fontSize: '0.85rem', textDecoration: 'none', '&:hover': { color: '#94a3b8' } }}>
              Terms of Service
            </Link>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
