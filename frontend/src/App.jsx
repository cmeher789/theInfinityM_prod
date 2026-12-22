import React from 'react';
import { TermsAndConditions, PrivacyPolicy, RefundPolicy, ShippingPolicy } from './pages/legal/Policies';
import { AboutUs, ContactUs, Pricing } from './pages/legal/CompanyPages';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Box, ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import DashboardLayout from './pages/DashboardLayout';
import ExamPortal from './pages/ExamPortal';
import ProductList from './pages/ProductList';
import ScrollToTop from './components/ScrollToTop';
import ExamVerify from './pages/ExamVerify';
import SignUp from './pages/SignUp';
import SignIn from './pages/SignIn';

const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#38bdf8' },
    secondary: { main: '#a78bfa' },
    background: { default: '#0b0f19', paper: '#1e293b' },
    text: { primary: '#f8fafc', secondary: '#94a3b8' },
  },
  typography: {
    fontFamily: '"Inter", "Outfit", "Roboto", "Helvetica", "Arial", sans-serif',
    h2: { fontFamily: '"Outfit", sans-serif' },
    h4: { fontFamily: '"Outfit", sans-serif' },
    h5: { fontFamily: '"Outfit", sans-serif' },
  },
  components: {
    MuiButton: { styleOverrides: { root: { borderRadius: '8px', textTransform: 'none', fontWeight: 600 } } },
    MuiCard:   { styleOverrides: { root: { border: '1px solid #334155', borderRadius: '16px' } } },
  },
});

function App() {
  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      <Router>
        <ScrollToTop />
        <Routes>
          {/* Public certificate verify — no header/footer chrome */}
          <Route path="/verify/:certNo" element={<ExamVerify />} />

          {/* Everything else has the shared layout */}
          <Route path="*" element={
            <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: '#0b0f19' }}>
              <Header />
              <Box sx={{ flexGrow: 1 }}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/signup" element={<SignUp />} />
                  <Route path="/signin" element={<SignIn />} />
                  <Route path="/products" element={<ProductList />} />
                  <Route path="/about" element={<AboutUs />} />
                  <Route path="/contact" element={<ContactUs />} />
                  <Route path="/pricing" element={<Pricing />} />
                  <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
                  <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                  <Route path="/refund-policy" element={<RefundPolicy />} />
                  <Route path="/shipping-policy" element={<ShippingPolicy />} />
                  <Route path="/dashboard" element={<DashboardLayout />}>
                    <Route index element={<Dashboard />} />
                    <Route path="exam/*" element={<ExamPortal />} />
                  </Route>
                </Routes>
              </Box>
              <Footer />
            </Box>
          } />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
