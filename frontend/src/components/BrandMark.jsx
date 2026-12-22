import React from 'react';
import { Box, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import logoSymbol from '../resourses/logo-symbol.png';

// Chrome/silver finish matching the lettering in the logo.
export const SILVER_TEXT = {
  background: 'linear-gradient(180deg, #ffffff 0%, #dfe3e8 40%, #9aa1ab 58%, #e4e7eb 100%)',
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  color: '#d7dbe0',
};

/**
 * Logo symbol + "THE INFINITY M" wordmark, linking home.
 * size: logo height in px; the text scales with it.
 * hideTextOnMobile: show only the symbol on extra-small screens.
 */
export default function BrandMark({ size = 28, hideTextOnMobile = false, sx }) {
  return (
    <Box
      component={RouterLink}
      to="/"
      aria-label="The Infinity M — home"
      sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.5, textDecoration: 'none', flexShrink: 0, ...sx }}
    >
      <Box component="img" src={logoSymbol} alt="" sx={{ height: size, width: 'auto', display: 'block' }} />
      <Typography
        noWrap
        component="span"
        sx={{
          display: hideTextOnMobile ? { xs: 'none', sm: 'block' } : 'block',
          fontFamily: '"Outfit", "Inter", sans-serif',
          fontWeight: 600,
          fontSize: `${size * 0.041}rem`,
          letterSpacing: '0.18em',
          textTransform: 'uppercase',
          lineHeight: 1,
          ...SILVER_TEXT,
        }}
      >
        The Infinity M
      </Typography>
    </Box>
  );
}
