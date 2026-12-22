import React from 'react';
import { Box, Container, Typography, Link, Divider } from '@mui/material';
import { BUSINESS, isPlaceholder } from '../../config/businessInfo';
import BrandMark from '../../components/BrandMark';

// Renders a business value; placeholders are highlighted so they are not missed.
export function Info({ value }) {
  if (!isPlaceholder(value)) return <>{value}</>;
  // Highlight only the [bracketed] parts, e.g. "[State], India".
  return (
    <>
      {value.split(/(\[[^\]]+\])/).filter(Boolean).map((part, i) => (
        /^\[[^\]]+\]$/.test(part) ? (
          <Box key={i} component="span" title="Placeholder: update src/config/businessInfo.js"
            sx={{ backgroundColor: 'rgba(245,158,11,0.15)', color: '#fbbf24', px: 0.5, borderRadius: '4px', fontWeight: 600 }}>
            {part}
          </Box>
        ) : <React.Fragment key={i}>{part}</React.Fragment>
      ))}
    </>
  );
}

export const P = ({ children }) => (
  <Typography sx={{ color: '#cbd5e1', lineHeight: 1.8, mb: 2 }}>{children}</Typography>
);

export const UL = ({ items }) => (
  <Box component="ul" sx={{ color: '#cbd5e1', lineHeight: 1.8, pl: 3, mt: 0, mb: 2 }}>
    {items.map((item, i) => <li key={i} style={{ marginBottom: 6 }}>{item}</li>)}
  </Box>
);

export const H2 = ({ id, children }) => (
  <Typography id={id} component="h2" sx={{ color: '#f8fafc', fontWeight: 700, fontSize: '1.3rem', fontFamily: '"Outfit", sans-serif', mt: 5, mb: 1.5, scrollMarginTop: '80px' }}>
    {children}
  </Typography>
);

export default function LegalLayout({ title, subtitle, showUpdated = true, children }) {
  return (
    <Box sx={{ background: '#0b0f19', minHeight: '100vh', py: { xs: 5, md: 8 } }}>
      <Container maxWidth="md">
        <BrandMark size={24} sx={{ mb: 2.5 }} />
        <Typography component="h1" sx={{ color: '#f8fafc', fontWeight: 800, fontSize: { xs: '2rem', md: '2.6rem' }, fontFamily: '"Outfit", sans-serif', mt: 0.5 }}>
          {title}
        </Typography>
        {subtitle && <Typography sx={{ color: '#94a3b8', mt: 1.5, fontSize: '1.05rem' }}>{subtitle}</Typography>}
        {showUpdated && (
          <Typography sx={{ color: '#64748b', mt: 1.5, fontSize: '0.85rem' }}>Last updated: {BUSINESS.lastUpdated}</Typography>
        )}

        <Divider sx={{ borderColor: '#1e293b', my: 4 }} />

        <Box component="article">{children}</Box>

      </Container>
    </Box>
  );
}

export function BusinessContactBlock() {
  return (
    <Box sx={{ backgroundColor: '#111827', border: '1px solid #1e293b', borderRadius: '12px', p: 3, mb: 2, color: '#cbd5e1', lineHeight: 1.9 }}>
      <Typography sx={{ color: '#f8fafc', fontWeight: 700 }}><Info value={BUSINESS.legalName} /></Typography>
      {BUSINESS.addressLines.map((l, i) => <Box key={i}><Info value={l} /></Box>)}
      <Box>Email: <Link href={`mailto:${BUSINESS.supportEmail}`} sx={{ color: '#38bdf8' }}>{BUSINESS.supportEmail}</Link></Box>
      <Box>Phone: <Info value={BUSINESS.phone} /></Box>
      <Box>Support hours: {BUSINESS.supportHours}</Box>
    </Box>
  );
}
