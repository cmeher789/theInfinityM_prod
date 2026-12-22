import React from 'react';
import { BUSINESS } from '../config/businessInfo';
import BrandMark from './BrandMark';
import { Box, Container, Grid, Typography, Link, IconButton, Divider } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import FacebookIcon from '@mui/icons-material/Facebook';
import TwitterIcon from '@mui/icons-material/Twitter';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import GitHubIcon from '@mui/icons-material/GitHub';
import EmailIcon from '@mui/icons-material/Email';

const FOOTER_COLUMNS = [
  {
    title: 'Company',
    links: [
      { label: 'About Us', to: '/about' },
      { label: 'Contact Us', to: '/contact' },
      { label: 'Pricing', to: '/pricing' },
      { label: 'Products', to: '/products' },
    ],
  },
  {
    title: 'Policies',
    links: [
      { label: 'Terms & Conditions', to: '/terms-and-conditions' },
      { label: 'Privacy Policy', to: '/privacy-policy' },
      { label: 'Refund & Cancellation', to: '/refund-policy' },
      { label: 'Shipping & Delivery', to: '/shipping-policy' },
    ],
  },
];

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
          <Grid item xs={12} md={6}>
            <BrandMark size={30} sx={{ mb: 2.5 }} />
            <Typography variant="body2" sx={{ lineHeight: 1.7, mb: 2, maxWidth: 420 }}>
              Get certified, gain real internship experience and discover the tools that make you job-ready.
            </Typography>
            <Link href={`mailto:${BUSINESS.supportEmail}`}
              sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, color: '#94a3b8', textDecoration: 'none', fontSize: '0.9rem', mb: 3, '&:hover': { color: '#38bdf8' } }}>
              <EmailIcon sx={{ color: '#38bdf8', fontSize: 18 }} />
              {BUSINESS.supportEmail}
            </Link>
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

          {FOOTER_COLUMNS.map((col) => (
            <Grid item xs={6} md={3} key={col.title}>
              <Typography variant="subtitle1" sx={{ color: '#f8fafc', fontWeight: 700, mb: 2.5 }}>
                {col.title}
              </Typography>
              <Box component="nav" aria-label={col.title} sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {col.links.map((l) => (
                  <Link key={l.to} component={RouterLink} to={l.to}
                    sx={{ color: '#94a3b8', textDecoration: 'none', fontSize: '0.9rem', transition: 'all 0.2s ease-in-out', '&:hover': { color: '#38bdf8', pl: 0.5 } }}>
                    {l.label}
                  </Link>
                ))}
              </Box>
            </Grid>
          ))}
        </Grid>

        <Divider sx={{ borderColor: '#1e293b', mb: 4 }} />

        {/* Footer Bottom */}
        <Typography variant="body2" sx={{ fontSize: '0.85rem', textAlign: 'center' }}>
          &copy; {currentYear} {BUSINESS.brandName}. All rights reserved.
        </Typography>
      </Container>
    </Box>
  );
}
