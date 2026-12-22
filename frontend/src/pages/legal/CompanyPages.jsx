import React, { useState } from 'react';
import {
  Alert, Box, Button, Card, CircularProgress, Grid, Link, TextField, Typography,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import axios from 'axios';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import PhoneIcon from '@mui/icons-material/Phone';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import SendIcon from '@mui/icons-material/Send';
import QuizIcon from '@mui/icons-material/Quiz';
import WorkOutlineIcon from '@mui/icons-material/WorkOutline';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import LegalLayout, { Info, P, UL, H2 } from './LegalLayout';
import { BUSINESS as B } from '../../config/businessInfo';

const cardSx = { backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '14px', p: 3, height: '100%' };

/* ─────────────────────────────── About Us ─────────────────────────────── */
export function AboutUs() {
  const offerings = [
    { icon: QuizIcon, color: '#d4974a', title: 'Certification exams', text: 'Timed online assessments across basic, intermediate and advanced levels, with digitally verifiable certificates.' },
    { icon: WorkOutlineIcon, color: '#34d399', title: 'Internship programmes', text: 'Real tasks with deadlines, submissions and reviewer feedback that build job-ready skills.' },
    { icon: Inventory2Icon, color: '#38bdf8', title: 'Product directory', text: 'A curated directory of SaaS products and digital tools across categories.' },
  ];
  return (
    <LegalLayout title="About Us" subtitle="Helping learners become job-ready through assessment, real work and the right tools." showUpdated={false}>
      <P>
        {B.brandName} is a digital learning and discovery platform operated by <Info value={B.legalName} />, a{' '}
        <Info value={B.entityType} /> registered in India. We help students and early-career professionals prove their skills,
        gain practical experience and discover the tools used in the industry.
      </P>

      <H2>What we offer</H2>
      <Grid container spacing={2.5} sx={{ mb: 2 }}>
        {offerings.map(({ icon: Icon, color, title, text }) => (
          <Grid item xs={12} md={4} key={title}>
            <Card sx={cardSx}>
              <Icon sx={{ color, fontSize: 30, mb: 1.5 }} />
              <Typography sx={{ color: '#f8fafc', fontWeight: 700, mb: 1 }}>{title}</Typography>
              <Typography sx={{ color: '#94a3b8', fontSize: '0.9rem', lineHeight: 1.7 }}>{text}</Typography>
            </Card>
          </Grid>
        ))}
      </Grid>

      <H2>Our mission</H2>
      <P>
        To close the gap between learning and employment by giving every learner a fair, transparent way to demonstrate their skills
        and a clear path to IT job-role readiness.
      </P>

      <H2>Company information</H2>
      <UL items={[
        <>Legal name: <Info value={B.legalName} /></>,
        <>Entity type: <Info value={B.entityType} /></>,
        <>CIN / registration number: <Info value={B.cin} /></>,
        <>GSTIN: <Info value={B.gstin} /></>,
        <>Registered address: {B.addressLines.map((l, i) => <React.Fragment key={i}>{i > 0 && ', '}<Info value={l} /></React.Fragment>)}</>,
      ]} />
      <P>
        Questions? Visit our <Link component={RouterLink} to="/contact" sx={{ color: '#38bdf8' }}>Contact Us</Link> page.
      </P>
    </LegalLayout>
  );
}

/* ─────────────────────────────── Contact Us ─────────────────────────────── */
export function ContactUs() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState({ sending: false, ok: '', error: '' });

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const onSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setStatus({ sending: false, ok: '', error: 'Please fill in your name, email and message.' });
      return;
    }
    setStatus({ sending: true, ok: '', error: '' });
    try {
      await axios.post('/api/contact', form);
      setForm({ name: '', email: '', subject: '', message: '' });
      setStatus({ sending: false, ok: 'Thank you! Your message has been sent. We usually reply within 1 working day.', error: '' });
    } catch {
      setStatus({ sending: false, ok: '', error: `Could not send your message. Please email us at ${B.supportEmail}.` });
    }
  };

  const details = [
    { icon: LocationOnIcon, label: 'Registered address', value: B.addressLines.map((l, i) => <Box key={i}><Info value={l} /></Box>) },
    { icon: PhoneIcon, label: 'Phone', value: <Info value={B.phone} /> },
    { icon: MailOutlineIcon, label: 'Email', value: <Link href={`mailto:${B.supportEmail}`} sx={{ color: '#38bdf8' }}>{B.supportEmail}</Link> },
    { icon: AccessTimeIcon, label: 'Support hours', value: B.supportHours },
  ];
  const fieldSx = {
    '& .MuiOutlinedInput-root': { color: '#f1f5f9', backgroundColor: '#0f172a' },
    '& .MuiOutlinedInput-notchedOutline': { borderColor: '#334155' },
    '& .MuiInputLabel-root': { color: '#64748b' },
  };

  return (
    <LegalLayout title="Contact Us" subtitle="We're here to help with exams, internships, payments and refunds." showUpdated={false}>
      <Grid container spacing={3}>
        <Grid item xs={12} md={5}>
          <Card sx={{ ...cardSx, p: 3.5 }}>
            <Typography sx={{ color: '#f8fafc', fontWeight: 700, mb: 2.5 }}><Info value={B.legalName} /></Typography>
            {details.map(({ icon: Icon, label, value }) => (
              <Box key={label} sx={{ display: 'flex', gap: 1.5, mb: 2.5 }}>
                <Icon sx={{ color: '#38bdf8', fontSize: 20, mt: 0.3 }} />
                <Box>
                  <Typography sx={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</Typography>
                  <Box sx={{ color: '#e2e8f0', fontSize: '0.95rem', lineHeight: 1.6 }}>{value}</Box>
                </Box>
              </Box>
            ))}
            {B.grievanceOfficer?.name && (
              <Typography sx={{ color: '#94a3b8', fontSize: '0.85rem' }}>
                Grievance officer: <Info value={B.grievanceOfficer.name} />
                {B.grievanceOfficer.email && <> (<Info value={B.grievanceOfficer.email} />)</>}
              </Typography>
            )}
          </Card>
        </Grid>
        <Grid item xs={12} md={7}>
          <Card sx={{ ...cardSx, p: 3.5 }}>
            <Typography sx={{ color: '#f8fafc', fontWeight: 700, mb: 2 }}>Send us a message</Typography>
            {status.ok && <Alert severity="success" sx={{ mb: 2 }}>{status.ok}</Alert>}
            {status.error && <Alert severity="error" sx={{ mb: 2 }}>{status.error}</Alert>}
            <Box component="form" onSubmit={onSubmit} noValidate>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}><TextField fullWidth required label="Name" name="name" value={form.name} onChange={onChange} inputProps={{ maxLength: 100 }} sx={fieldSx} /></Grid>
                <Grid item xs={12} sm={6}><TextField fullWidth required type="email" label="Email" name="email" value={form.email} onChange={onChange} inputProps={{ maxLength: 150 }} sx={fieldSx} /></Grid>
                <Grid item xs={12}><TextField fullWidth label="Subject (e.g. payment, refund, exam)" name="subject" value={form.subject} onChange={onChange} inputProps={{ maxLength: 200 }} sx={fieldSx} /></Grid>
                <Grid item xs={12}><TextField fullWidth required multiline minRows={5} label="Message" name="message" value={form.message} onChange={onChange} inputProps={{ maxLength: 2000 }} sx={fieldSx} /></Grid>
                <Grid item xs={12}>
                  <Button type="submit" variant="contained" disabled={status.sending}
                    endIcon={status.sending ? <CircularProgress size={16} color="inherit" /> : <SendIcon />}
                    sx={{ background: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)', px: 3 }}>
                    {status.sending ? 'Sending…' : 'Send message'}
                  </Button>
                </Grid>
              </Grid>
            </Box>
          </Card>
        </Grid>
      </Grid>
    </LegalLayout>
  );
}

/* ─────────────────────────────── Pricing ─────────────────────────────── */
// Update amounts here. Gateways need prices in INR for every paid service.
const PLANS = [
  { service: 'Certification exam (Test for Internship)', includes: 'Up to 3 attempts, 60-minute timed exam, digital certificate with online verification', price: 'Free' },
  { service: 'Internship programme', includes: 'Assigned real-world tasks, reviewer feedback, completion record', price: '₹ 5999' },
  { service: 'Product directory (browsing)', includes: 'Browse and search all listed products', price: 'Free' },
];

export function Pricing() {
  return (
    <LegalLayout title="Pricing" subtitle="Transparent pricing for all our services. All prices are in Indian Rupees (INR).">
      <TableContainer sx={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px', mb: 3 }}>
        <Table>
          <TableHead sx={{ backgroundColor: '#0f172a' }}>
            <TableRow>
              {['Service', "What's included", 'Price (INR)'].map((h) => (
                <TableCell key={h} sx={{ color: '#94a3b8', fontWeight: 700, borderColor: '#334155' }}>{h}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {PLANS.map((p) => (
              <TableRow key={p.service}>
                <TableCell sx={{ color: '#f8fafc', fontWeight: 600, borderColor: '#334155' }}>{p.service}</TableCell>
                <TableCell sx={{ color: '#cbd5e1', borderColor: '#334155' }}>{p.includes}</TableCell>
                <TableCell sx={{ color: '#10b981', fontWeight: 700, borderColor: '#334155', whiteSpace: 'nowrap' }}><Info value={p.price} /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <UL items={[
        'Prices include applicable GST unless stated otherwise. A tax invoice is emailed after every successful payment.',
        'Payments are accepted via UPI, debit/credit cards, net banking and wallets through our secure payment partner.',
        <>Services are delivered digitally; see our <Link component={RouterLink} to="/shipping-policy" sx={{ color: '#38bdf8' }}>Shipping &amp; Delivery Policy</Link>.</>,
        <>Cancellations and refunds follow our <Link component={RouterLink} to="/refund-policy" sx={{ color: '#38bdf8' }}>Refund &amp; Cancellation Policy</Link>.</>,
      ]} />
    </LegalLayout>
  );
}
