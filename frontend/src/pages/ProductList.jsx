import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert, Box, Button, Card, CardActions, CardContent, Chip, Container, Grid,
  InputAdornment, Skeleton, TextField, Typography,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import SearchIcon from '@mui/icons-material/Search';
import LanguageIcon from '@mui/icons-material/Language';
import TouchAppIcon from '@mui/icons-material/TouchApp';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

// Only open http(s) links; blocks javascript:/data: URLs stored in product data.
const isSafeUrl = (url) => {
  try { return ['http:', 'https:'].includes(new URL(url).protocol); } catch { return false; }
};

export default function ProductList() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const fetchProducts = async () => {
    try {
      setError('');
      const { data } = await axios.get('/api/products');
      setProducts(Array.isArray(data) ? data : []);
    } catch {
      setError('Could not load products. Please try again in a moment.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const categories = useMemo(
    () => ['All', ...new Set(products.map((p) => p.category).filter(Boolean))],
    [products],
  );

  const filtered = products.filter((p) => {
    const q = search.trim().toLowerCase();
    const matchesSearch = !q
      || (p.name || '').toLowerCase().includes(q)
      || (p.description || '').toLowerCase().includes(q);
    return matchesSearch && (category === 'All' || p.category === category);
  });

  const openProduct = async (product) => {
    if (!isSafeUrl(product.website_url)) return;
    window.open(product.website_url, '_blank', 'noopener,noreferrer');
    try {
      await axios.post(`/api/products/${product.id}/click`);
      fetchProducts();
    } catch {
      /* click tracking is best-effort */
    }
  };

  return (
    <Box sx={{ background: '#0b0f19', minHeight: '100vh', py: 6, color: '#f1f5f9' }}>
      <Container maxWidth="lg">
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/')}
          sx={{ color: '#94a3b8', mb: 3, px: 0, '&:hover': { backgroundColor: 'transparent', color: '#f8fafc' } }}
        >
          Back to home
        </Button>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
          <Inventory2Icon sx={{ color: '#38bdf8', fontSize: 40 }} />
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 800, fontFamily: '"Outfit", sans-serif' }}>
              Product List
            </Typography>
            <Typography variant="body2" sx={{ color: '#64748b' }}>
              {loading ? 'Loading…' : `${products.length} product${products.length === 1 ? '' : 's'} in the directory`}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center', justifyContent: 'space-between', my: 4 }}>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {categories.map((c) => (
              <Chip
                key={c}
                label={c}
                clickable
                onClick={() => setCategory(c)}
                sx={{
                  fontWeight: 600,
                  backgroundColor: category === c ? '#38bdf8' : '#1e293b',
                  color: category === c ? '#0b0f19' : '#94a3b8',
                  border: '1px solid #334155',
                  '&:hover': { backgroundColor: category === c ? '#38bdf8' : '#273549' },
                }}
              />
            ))}
          </Box>
          <TextField
            size="small"
            placeholder="Search products…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: <InputAdornment position="start"><SearchIcon sx={{ color: '#64748b' }} /></InputAdornment>,
              sx: { color: '#f1f5f9', backgroundColor: '#1e293b', borderRadius: '8px' },
            }}
            sx={{ minWidth: 260, '& .MuiOutlinedInput-notchedOutline': { borderColor: '#334155' } }}
          />
        </Box>

        {error && <Alert severity="error" sx={{ mb: 4, borderRadius: '8px' }}>{error}</Alert>}

        {loading ? (
          <Grid container spacing={4}>
            {[1, 2, 3].map((i) => (
              <Grid item xs={12} sm={6} md={4} key={i}>
                <Card sx={{ p: 2, backgroundColor: '#1e293b', borderRadius: '16px', border: '1px solid #334155' }}>
                  <Skeleton variant="text" sx={{ bgcolor: '#334155', width: '60%', height: 30 }} />
                  <Skeleton variant="rectangular" sx={{ bgcolor: '#334155', height: 140, my: 2, borderRadius: '8px' }} />
                  <Skeleton variant="text" sx={{ bgcolor: '#334155' }} />
                </Card>
              </Grid>
            ))}
          </Grid>
        ) : filtered.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="h6" sx={{ color: '#64748b', mb: 1 }}>No products found</Typography>
            <Typography sx={{ color: '#475569' }}>Try another category or search term.</Typography>
          </Box>
        ) : (
          <Grid container spacing={4}>
            {filtered.map((product) => (
              <Grid item xs={12} sm={6} md={4} key={product.id}>
                <Card
                  sx={{
                    height: '100%', display: 'flex', flexDirection: 'column',
                    backgroundColor: '#1e293b', borderRadius: '16px', border: '1px solid #334155',
                    transition: 'transform 0.25s ease, border-color 0.25s ease',
                    '&:hover': { transform: 'translateY(-4px)', borderColor: '#38bdf8' },
                  }}
                >
                  {product.image_url && isSafeUrl(product.image_url) && (
                    <Box component="img" src={product.image_url} alt={product.name}
                      sx={{ width: '100%', height: 160, objectFit: 'cover', borderTopLeftRadius: '16px', borderTopRightRadius: '16px' }} />
                  )}
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                      <Chip label={product.category || 'General'} size="small"
                        sx={{ backgroundColor: 'rgba(56,189,248,0.1)', color: '#38bdf8', fontWeight: 600 }} />
                      <Typography sx={{ color: '#10b981', fontWeight: 700 }}>
                        {product.price ? `$${product.price}` : 'Free'}
                      </Typography>
                    </Box>
                    <Typography variant="h6" sx={{ fontWeight: 700, color: '#f8fafc', mb: 1 }}>{product.name}</Typography>
                    <Typography variant="body2" sx={{ color: '#94a3b8', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {product.description || 'No description provided.'}
                    </Typography>
                  </CardContent>
                  <CardActions sx={{ p: 2, pt: 0, justifyContent: 'space-between' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: '#64748b' }}>
                      <TouchAppIcon fontSize="small" />
                      <Typography variant="caption" sx={{ fontWeight: 600 }}>{product.click_count || 0} clicks</Typography>
                    </Box>
                    <Button
                      variant="contained"
                      startIcon={<LanguageIcon />}
                      disabled={!isSafeUrl(product.website_url)}
                      onClick={() => openProduct(product)}
                      sx={{ background: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)' }}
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
  );
}
