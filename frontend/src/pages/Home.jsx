import React, { useEffect, useState, useRef } from 'react';
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
  TextField,
  InputAdornment,
  Skeleton,
  Fade,
  Rating,
  Alert,
  Snackbar,
  CircularProgress,
  Avatar
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import LanguageIcon from '@mui/icons-material/Language';
import TouchAppIcon from '@mui/icons-material/TouchApp';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import SendIcon from '@mui/icons-material/Send';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import PhoneIcon from '@mui/icons-material/Phone';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import FeedbackIcon from '@mui/icons-material/Feedback';
import StarIcon from '@mui/icons-material/Star';
import axios from 'axios';
import logoVideo from '../resourses/logo assembel.mp4';
import logoImg from '../resourses/logo.jpeg';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [categories, setCategories] = useState(['All']);
  
  // State to track if video has ended
  const [videoEnded, setVideoEnded] = useState(false);
  
  const exploreSectionRef = useRef(null);

  // Feedback states
  const [feedbacks, setFeedbacks] = useState([]);
  const [feedbackLoading, setFeedbackLoading] = useState(true);
  const [feedbackForm, setFeedbackForm] = useState({ rating: 5, name: '', feedback: '' });
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  // Contact form states
  const [contactForm, setContactForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submittingContact, setSubmittingContact] = useState(false);

  // Toast / notification state
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get('/api/products');
      setProducts(data);
      const cats = ['All', ...new Set(data.map(p => p.category).filter(Boolean))];
      setCategories(cats);
    } catch (err) {
      console.error('Failed to fetch products', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchFeedbacks = async () => {
    try {
      setFeedbackLoading(true);
      const { data } = await axios.get('/api/feedback');
      setFeedbacks(data);
    } catch (err) {
      console.error('Failed to fetch feedback', err);
    } finally {
      setFeedbackLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchFeedbacks();
  }, []);

  const handleProductClick = async (productId, websiteUrl) => {
    try {
      await axios.post(`/api/products/${productId}/click`);
      window.open(websiteUrl, '_blank', 'noopener,noreferrer');
      fetchProducts();
    } catch (err) {
      console.error('Failed to record click', err);
      window.open(websiteUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const handleScrollToExplore = () => {
    exploreSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Handle forms
  const handleContactSubmit = async (e) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.email || !contactForm.message) {
      setToast({ open: true, message: 'Please fill in all required fields.', severity: 'error' });
      return;
    }
    setSubmittingContact(true);
    try {
      await axios.post('/api/contact', contactForm);
      setToast({
        open: true,
        message: 'Your inquiry has been submitted! We will respond within 24 hours.',
        severity: 'success'
      });
      setContactForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      setToast({
        open: true,
        message: err.response?.data?.error || 'Failed to submit inquiry. Please try again.',
        severity: 'error'
      });
    } finally {
      setSubmittingContact(false);
    }
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (!feedbackForm.feedback) {
      setToast({ open: true, message: 'Please add a comment about your experience.', severity: 'error' });
      return;
    }
    setSubmittingFeedback(true);
    try {
      const token = localStorage.getItem('token');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      await axios.post('/api/feedback', feedbackForm, { headers });
      setToast({
        open: true,
        message: 'Thank you for your feedback! It helps us build a better platform.',
        severity: 'success'
      });
      setFeedbackForm({ rating: 5, name: '', feedback: '' });
      fetchFeedbacks();
    } catch (err) {
      setToast({
        open: true,
        message: err.response?.data?.error || 'Failed to submit feedback. Please try again.',
        severity: 'error'
      });
    } finally {
      setSubmittingFeedback(false);
    }
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
                          p.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <Box sx={{ background: '#0b0f19', minHeight: '100vh', color: '#f1f5f9' }}>
      
      {/* Full-Screen Hero/Intro Section */}
      <Box 
        sx={{ 
          height: '100vh', 
          width: '100%',
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#000000',
        }}
      >
        {/* Video: Plays once in full screen */}
        {!videoEnded && (
          <video
            src={logoVideo}
            autoPlay
            muted
            playsInline
            onEnded={() => setVideoEnded(true)}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              zIndex: 1,
              transition: 'opacity 1s ease-in-out',
            }}
          />
        )}

        {/* Faded Background Logo and Content after video ends */}
        {videoEnded && (
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              backgroundImage: `linear-gradient(rgba(11, 15, 25, 0.85), rgba(11, 15, 25, 0.95)), url(${logoImg})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              zIndex: 1,
              animation: 'fadeIn 1.5s ease-in-out',
              '@keyframes fadeIn': {
                from: { opacity: 0 },
                to: { opacity: 1 },
              },
            }}
          />
        )}

        {/* Optional Skip Intro overlay while video is playing */}
        {!videoEnded && (
          <Button
            variant="text"
            onClick={() => setVideoEnded(true)}
            sx={{
              position: 'absolute',
              bottom: 30,
              right: 30,
              zIndex: 10,
              color: 'rgba(255, 255, 255, 0.6)',
              backgroundColor: 'rgba(0, 0, 0, 0.4)',
              backdropFilter: 'blur(5px)',
              '&:hover': {
                backgroundColor: 'rgba(0, 0, 0, 0.6)',
                color: '#fff',
              },
              textTransform: 'none',
              borderRadius: '20px',
              px: 3,
            }}
          >
            Skip Intro
          </Button>
        )}

        {/* Overlay Content: Appears after video ends */}
        <Fade in={videoEnded} timeout={1200}>
          <Container maxWidth="md" sx={{ zIndex: 2, textAlign: 'center', px: 3 }}>
            {/* Styled Logo Image Showcase */}
            <Box
              component="img"
              src={logoImg}
              alt="The Infinity M Logo"
              sx={{
                width: '120px',
                height: '120px',
                borderRadius: '50%',
                border: '3px solid #38bdf8',
                boxShadow: '0 0 25px rgba(56, 189, 248, 0.4)',
                mb: 4,
                objectFit: 'cover'
              }}
            />

            <Typography
              variant="h2"
              sx={{
                fontWeight: 900,
                fontFamily: '"Outfit", "Inter", sans-serif',
                background: 'linear-gradient(135deg, #38bdf8 0%, #a78bfa 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                lineHeight: 1.15,
                mb: 3,
                fontSize: { xs: '2.8rem', sm: '4rem', md: '4.5rem' },
                textShadow: '0 4px 15px rgba(0,0,0,0.5)',
              }}
            >
              The Infinity M
            </Typography>

            <Typography 
              variant="h5" 
              sx={{ 
                color: '#e2e8f0', 
                mb: 5, 
                fontWeight: 400,
                lineHeight: 1.6,
                fontSize: { xs: '1.2rem', sm: '1.5rem' },
                maxWidth: '700px',
                mx: 'auto',
                textShadow: '0 2px 10px rgba(0,0,0,0.5)',
              }}
            >
              Curated hub of premium SaaS, tools, and digital platforms to amplify your workspace. Click to explore and get started.
            </Typography>

            <Button
              variant="contained"
              size="large"
              onClick={handleScrollToExplore}
              endIcon={<KeyboardArrowDownIcon />}
              sx={{
                background: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)',
                px: 5,
                py: 2,
                borderRadius: '12px',
                fontSize: '1.1rem',
                boxShadow: '0 4px 20px rgba(56, 189, 248, 0.4)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
                }
              }}
            >
              Explore Products
            </Button>
          </Container>
        </Fade>
      </Box>

      {/* Directory Section */}
      <Box id="products-directory" ref={exploreSectionRef} sx={{ py: 10, background: '#0b0f19' }}>
        <Container maxWidth="lg">
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 4, fontFamily: '"Outfit", sans-serif' }}>
            Product Directory
          </Typography>

          {/* Filter and Search controls */}
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3, mb: 6, justifyContent: 'space-between', alignItems: 'center' }}>
            {/* Categories */}
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              {categories.map(cat => (
                <Chip
                  key={cat}
                  label={cat}
                  clickable
                  onClick={() => setSelectedCategory(cat)}
                  sx={{
                    backgroundColor: selectedCategory === cat ? '#38bdf8' : '#1e293b',
                    color: selectedCategory === cat ? '#0f172a' : '#94a3b8',
                    fontWeight: 600,
                    fontSize: '0.9rem',
                    py: 2,
                    px: 1.5,
                    '&:hover': {
                      backgroundColor: selectedCategory === cat ? '#0284c7' : '#334155',
                    }
                  }}
                />
              ))}
            </Box>

            {/* Search bar */}
            <TextField
              placeholder="Search products..."
              variant="outlined"
              size="small"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: '#94a3b8' }} />
                  </InputAdornment>
                ),
                sx: {
                  backgroundColor: '#1e293b',
                  color: '#f1f5f9',
                  borderRadius: '8px',
                  width: { xs: '100%', md: '300px' },
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#334155',
                  },
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#475569',
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#38bdf8',
                  }
                }
              }}
            />
          </Box>

          {/* Product Cards */}
          {loading ? (
            <Grid container spacing={4}>
              {[1, 2, 3].map(i => (
                <Grid item xs={12} sm={6} md={4} key={i}>
                  <Card sx={{ height: '100%', backgroundColor: '#1e293b', borderRadius: '12px', border: '1px solid #334155' }}>
                    <CardContent>
                      <Skeleton variant="text" sx={{ bgcolor: '#334155', width: '60%', height: 30, mb: 1 }} />
                      <Skeleton variant="rectangular" sx={{ bgcolor: '#334155', height: 120, mb: 2, borderRadius: '8px' }} />
                      <Skeleton variant="text" sx={{ bgcolor: '#334155', height: 20 }} />
                      <Skeleton variant="text" sx={{ bgcolor: '#334155', width: '80%', height: 20 }} />
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          ) : filteredProducts.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 8 }}>
              <Typography variant="h5" sx={{ color: '#64748b', mb: 1 }}>No products found</Typography>
              <Typography sx={{ color: '#475569' }}>Try modifying your filter or search query</Typography>
            </Box>
          ) : (
            <Grid container spacing={4}>
              {filteredProducts.map(product => (
                <Grid item xs={12} sm={6} md={4} key={product.id}>
                  <Card
                    sx={{
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      backgroundColor: '#1e293b',
                      borderRadius: '16px',
                      border: '1px solid #334155',
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                      '&:hover': {
                        transform: 'translateY(-6px)',
                        borderColor: '#38bdf8',
                        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                      }
                    }}
                  >
                    <CardContent sx={{ flexGrow: 1 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Chip
                          label={product.category || 'General'}
                          size="small"
                          sx={{ backgroundColor: 'rgba(56, 189, 248, 0.1)', color: '#38bdf8', fontWeight: 600 }}
                        />
                        {product.price && (
                          <Typography variant="h6" sx={{ color: '#10b981', fontWeight: 700 }}>
                            ${product.price}
                          </Typography>
                        )}
                      </Box>
                      <Typography variant="h5" component="h3" sx={{ fontWeight: 700, mb: 1.5, color: '#f8fafc' }}>
                        {product.name}
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#94a3b8', mb: 3, minHeight: '4.5em', overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' }}>
                        {product.description || 'No description provided.'}
                      </Typography>
                      
                      {product.image_url && (
                        <Box
                          component="img"
                          src={product.image_url}
                          alt={product.name}
                          sx={{ width: '100%', height: '140px', objectFit: 'cover', borderRadius: '8px', mb: 2 }}
                        />
                      )}
                    </CardContent>
                    <CardActions sx={{ p: 2, pt: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: '#64748b' }}>
                        <TouchAppIcon fontSize="small" />
                        <Typography variant="caption" sx={{ fontWeight: 600 }}>{product.click_count || 0} clicks</Typography>
                      </Box>
                      <Button
                        variant="contained"
                        startIcon={<LanguageIcon />}
                        onClick={() => handleProductClick(product.id, product.website_url)}
                        sx={{
                          background: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)',
                          textTransform: 'none',
                          borderRadius: '8px',
                          fontWeight: 600,
                          '&:hover': {
                            background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
                          }
                        }}
                      >
                        Visit Website
                      </Button>
                    </CardActions>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </Container>
      </Box>

      {/* User Feedback Section */}
      <Box id="feedback-section" sx={{ py: 10, background: '#090d16', borderTop: '1px solid #111827' }}>
        <Container maxWidth="lg">
          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              mb: 1.5,
              fontFamily: '"Outfit", sans-serif',
              textAlign: 'center'
            }}
          >
            User Feedback & Reviews
          </Typography>
          <Typography
            variant="body1"
            sx={{
              color: '#94a3b8',
              textAlign: 'center',
              mb: 8,
              maxWidth: '600px',
              mx: 'auto'
            }}
          >
            We take pride in our service. See what our community has to say, or drop us your own thoughts below.
          </Typography>

          <Grid container spacing={5}>
            {/* Feedback display panel */}
            <Grid item xs={12} md={7}>
              <Typography variant="h5" sx={{ fontWeight: 700, mb: 3, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <FeedbackIcon sx={{ color: '#38bdf8' }} /> Community Reviews
              </Typography>

              {feedbackLoading ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                  {[1, 2].map((n) => (
                    <Card key={n} sx={{ p: 3, backgroundColor: '#1e293b', border: '1px solid #334155' }}>
                      <Skeleton variant="text" width="30%" height={24} sx={{ mb: 1, bgcolor: '#334155' }} />
                      <Skeleton variant="rectangular" height={50} sx={{ borderRadius: '8px', bgcolor: '#334155' }} />
                    </Card>
                  ))}
                </Box>
              ) : feedbacks.length === 0 ? (
                <Card
                  sx={{
                    p: 4,
                    textAlign: 'center',
                    backgroundColor: '#131b2e',
                    border: '1px dashed #334155',
                    borderRadius: '12px'
                  }}
                >
                  <Typography variant="body1" sx={{ color: '#64748b', mb: 2 }}>
                    No reviews submitted yet. Be the first to share your thoughts!
                  </Typography>
                </Card>
              ) : (
                <Grid container spacing={3}>
                  {feedbacks.map((item) => (
                    <Grid item xs={12} sm={6} key={item.id}>
                      <Card
                        sx={{
                          p: 3,
                          height: '100%',
                          backgroundColor: '#131b2e',
                          border: '1px solid #1e293b',
                          borderRadius: '12px',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          boxShadow: '0 4px 6px -1px rgba(0,0,0,0.2)',
                          '&:hover': {
                            borderColor: '#38bdf8',
                            boxShadow: '0 10px 15px -3px rgba(0,0,0,0.3)',
                          },
                          transition: 'all 0.3s'
                        }}
                      >
                        <Box>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                              <Avatar sx={{ bgcolor: 'rgba(167, 139, 250, 0.1)', color: '#a78bfa', fontWeight: 700, fontSize: '0.9rem', width: 32, height: 32 }}>
                                {item.name ? item.name.charAt(0).toUpperCase() : 'A'}
                              </Avatar>
                              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#f1f5f9' }}>
                                {item.name}
                              </Typography>
                            </Box>
                          </Box>
                          <Rating
                            value={item.rating}
                            readOnly
                            size="small"
                            emptyIcon={<StarIcon style={{ opacity: 0.15, color: '#f1f5f9' }} />}
                            sx={{ mb: 2 }}
                          />
                          <Typography variant="body2" sx={{ color: '#94a3b8', fontStyle: 'italic', lineHeight: 1.6 }}>
                            "{item.feedback}"
                          </Typography>
                        </Box>
                        <Box sx={{ pt: 2, textAlign: 'right' }}>
                          <Typography variant="caption" sx={{ color: '#475569', fontWeight: 600 }}>
                            {item.created_at ? new Date(item.created_at).toLocaleDateString() : 'Recent'}
                          </Typography>
                        </Box>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              )}
            </Grid>

            {/* Feedback submit form */}
            <Grid item xs={12} md={5}>
              <Card sx={{ p: 4, backgroundColor: '#131b2e', border: '1px solid #1e293b', borderRadius: '16px' }}>
                <Typography variant="h5" sx={{ fontWeight: 800, mb: 1, color: '#f8fafc' }}>
                  Share Your Experience
                </Typography>
                <Typography variant="body2" sx={{ color: '#64748b', mb: 3.5 }}>
                  Your reviews motivate us to expand and list even better tools.
                </Typography>

                <Box component="form" onSubmit={handleFeedbackSubmit}>
                  <Box sx={{ mb: 3 }}>
                    <Typography component="legend" sx={{ color: '#94a3b8', fontWeight: 600, mb: 1, fontSize: '0.9rem' }}>
                      Overall Rating
                    </Typography>
                    <Rating
                      id="feedback-rating"
                      name="rating"
                      value={feedbackForm.rating}
                      onChange={(event, newValue) => {
                        setFeedbackForm({ ...feedbackForm, rating: newValue || 5 });
                      }}
                      size="large"
                      emptyIcon={<StarIcon style={{ opacity: 0.15, color: '#f1f5f9' }} />}
                    />
                  </Box>

                  <TextField
                    id="feedback-name"
                    label="Your Name (Optional)"
                    fullWidth
                    variant="outlined"
                    placeholder="Anonymous"
                    value={feedbackForm.name}
                    onChange={(e) => setFeedbackForm({ ...feedbackForm, name: e.target.value })}
                    sx={{ mb: 3 }}
                    InputProps={{
                      sx: {
                        color: '#f1f5f9',
                        backgroundColor: '#0f172a',
                        borderRadius: '8px',
                        '& .MuiOutlinedInput-notchedOutline': { borderColor: '#1e293b' }
                      }
                    }}
                    InputLabelProps={{ sx: { color: '#64748b' } }}
                  />

                  <TextField
                    id="feedback-comment"
                    label="Feedback Comment"
                    required
                    multiline
                    rows={4}
                    fullWidth
                    variant="outlined"
                    placeholder="What do you think of The Infinity M?..."
                    value={feedbackForm.feedback}
                    onChange={(e) => setFeedbackForm({ ...feedbackForm, feedback: e.target.value })}
                    sx={{ mb: 3 }}
                    InputProps={{
                      sx: {
                        color: '#f1f5f9',
                        backgroundColor: '#0f172a',
                        borderRadius: '8px',
                        '& .MuiOutlinedInput-notchedOutline': { borderColor: '#1e293b' }
                      }
                    }}
                    InputLabelProps={{ sx: { color: '#64748b' } }}
                  />

                  <Button
                    id="feedback-submit-btn"
                    type="submit"
                    variant="contained"
                    disabled={submittingFeedback}
                    fullWidth
                    sx={{
                      py: 1.5,
                      borderRadius: '8px',
                      background: 'linear-gradient(135deg, #a78bfa 0%, #7c3aed 100%)',
                      boxShadow: '0 4px 14px rgba(167, 139, 250, 0.3)',
                      fontWeight: 700,
                      textTransform: 'none',
                      '&:hover': {
                        background: 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)',
                      }
                    }}
                  >
                    {submittingFeedback ? <CircularProgress size={24} color="inherit" /> : 'Submit Feedback'}
                  </Button>
                </Box>
              </Card>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Contact Us Section */}
      <Box id="contact-section" sx={{ py: 12, background: '#0b0f19', borderTop: '1px solid #1e293b' }}>
        <Container maxWidth="lg">
          <Grid container spacing={6} alignItems="center">
            {/* Contact details */}
            <Grid item xs={12} md={5}>
              <Typography variant="h3" sx={{ fontWeight: 900, mb: 3, fontFamily: '"Outfit", sans-serif', background: 'linear-gradient(135deg, #38bdf8 0%, #a78bfa 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Contact Us
              </Typography>
              <Typography variant="body1" sx={{ color: '#94a3b8', mb: 5, lineHeight: 1.7 }}>
                Have questions about listing your product? Or want to partner with us? Reach out and our team will get in touch with you shortly.
              </Typography>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3.5 }}>
                <Box sx={{ display: 'flex', gap: 2.5 }}>
                  <Avatar sx={{ bgcolor: 'rgba(56, 189, 248, 0.1)', color: '#38bdf8' }}>
                    <MailOutlineIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="subtitle2" sx={{ color: '#64748b', fontWeight: 600 }}>EMAIL ADDRESS</Typography>
                    <Typography variant="body1" sx={{ fontWeight: 600 }}>support@theinfinitym.com</Typography>
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', gap: 2.5 }}>
                  <Avatar sx={{ bgcolor: 'rgba(56, 189, 248, 0.1)', color: '#38bdf8' }}>
                    <PhoneIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="subtitle2" sx={{ color: '#64748b', fontWeight: 600 }}>PHONE NUMBER</Typography>
                    <Typography variant="body1" sx={{ fontWeight: 600 }}>+1 (555) 019-2834</Typography>
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', gap: 2.5 }}>
                  <Avatar sx={{ bgcolor: 'rgba(56, 189, 248, 0.1)', color: '#38bdf8' }}>
                    <LocationOnIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="subtitle2" sx={{ color: '#64748b', fontWeight: 600 }}>OFFICE LOCATION</Typography>
                    <Typography variant="body1" sx={{ fontWeight: 600 }}>100 Tech Park, Silicon Valley, CA</Typography>
                  </Box>
                </Box>
              </Box>

              {/* Styled interactive graphic box representing map/office hours */}
              <Box
                sx={{
                  mt: 6,
                  p: 3,
                  backgroundColor: '#131b2e',
                  borderRadius: '12px',
                  border: '1px solid #1e293b',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#f8fafc' }}>
                    Support Hours
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#64748b' }}>
                    Monday - Friday (9AM - 6PM PST)
                  </Typography>
                </Box>
                <Chip label="Online" color="success" size="small" sx={{ fontWeight: 700 }} />
              </Box>
            </Grid>

            {/* Contact Form */}
            <Grid item xs={12} md={7}>
              <Card
                sx={{
                  p: { xs: 4, md: 5 },
                  backgroundColor: '#131b2e',
                  border: '1px solid #1e293b',
                  borderRadius: '20px',
                  boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
                }}
              >
                <Typography variant="h5" sx={{ fontWeight: 800, mb: 3, color: '#f8fafc' }}>
                  Send a Message
                </Typography>
                
                <Box component="form" onSubmit={handleContactSubmit}>
                  <Grid container spacing={3}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        id="contact-name"
                        label="Full Name"
                        required
                        fullWidth
                        variant="outlined"
                        value={contactForm.name}
                        onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                        InputProps={{
                          sx: {
                            color: '#f1f5f9',
                            backgroundColor: '#0f172a',
                            borderRadius: '8px',
                            '& .MuiOutlinedInput-notchedOutline': { borderColor: '#1e293b' }
                          }
                        }}
                        InputLabelProps={{ sx: { color: '#64748b' } }}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        id="contact-email"
                        label="Email Address"
                        type="email"
                        required
                        fullWidth
                        variant="outlined"
                        value={contactForm.email}
                        onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                        InputProps={{
                          sx: {
                            color: '#f1f5f9',
                            backgroundColor: '#0f172a',
                            borderRadius: '8px',
                            '& .MuiOutlinedInput-notchedOutline': { borderColor: '#1e293b' }
                          }
                        }}
                        InputLabelProps={{ sx: { color: '#64748b' } }}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        id="contact-subject"
                        label="Subject"
                        fullWidth
                        variant="outlined"
                        value={contactForm.subject}
                        onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                        InputProps={{
                          sx: {
                            color: '#f1f5f9',
                            backgroundColor: '#0f172a',
                            borderRadius: '8px',
                            '& .MuiOutlinedInput-notchedOutline': { borderColor: '#1e293b' }
                          }
                        }}
                        InputLabelProps={{ sx: { color: '#64748b' } }}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        id="contact-message"
                        label="Message details"
                        required
                        multiline
                        rows={5}
                        fullWidth
                        variant="outlined"
                        placeholder="Write your message here..."
                        value={contactForm.message}
                        onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                        InputProps={{
                          sx: {
                            color: '#f1f5f9',
                            backgroundColor: '#0f172a',
                            borderRadius: '8px',
                            '& .MuiOutlinedInput-notchedOutline': { borderColor: '#1e293b' }
                          }
                        }}
                        InputLabelProps={{ sx: { color: '#64748b' } }}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <Button
                        id="contact-submit-btn"
                        type="submit"
                        variant="contained"
                        disabled={submittingContact}
                        endIcon={!submittingContact && <SendIcon />}
                        sx={{
                          py: 1.8,
                          px: 4,
                          borderRadius: '8px',
                          background: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)',
                          boxShadow: '0 4px 14px rgba(56, 189, 248, 0.3)',
                          fontWeight: 700,
                          textTransform: 'none',
                          '&:hover': {
                            background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
                          }
                        }}
                      >
                        {submittingContact ? <CircularProgress size={24} color="inherit" /> : 'Send Message'}
                      </Button>
                    </Grid>
                  </Grid>
                </Box>
              </Card>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Feedback Toast Notification */}
      <Snackbar
        open={toast.open}
        autoHideDuration={6000}
        onClose={() => setToast({ ...toast, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setToast({ ...toast, open: false })}
          severity={toast.severity}
          sx={{ width: '100%', borderRadius: '8px' }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
