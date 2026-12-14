import React, { useEffect, useState } from 'react';
import { Container, Typography, Box, Card, Grid, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Chip, Alert, IconButton, FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import RefreshIcon from '@mui/icons-material/Refresh';
import SpaceDashboardIcon from '@mui/icons-material/SpaceDashboard';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import axios from 'axios';

// Simple JWT decoder
const parseJwt = (token) => {
  try {
    return JSON.parse(atob(token.split('.')[1]));
  } catch (e) {
    return null;
  }
};

export default function Dashboard() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const user = token ? parseJwt(token) : null;

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Profile state
  const [profile, setProfile] = useState({
    full_name: '',
    email: '',
    gender: '',
    dob: '',
    role: ''
  });
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    full_name: '',
    gender: '',
    dob: '',
    email: ''
  });

  // Dialog controls
  const [open, setOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState({
    name: '',
    description: '',
    category: '',
    website_url: '',
    image_url: '',
    price: ''
  });

  useEffect(() => {
    if (!token || !user) {
      navigate('/signin');
      return;
    }
    fetchProducts();
    fetchProfile();
  }, [token]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError('');
      const { data } = await axios.get('/api/products');
      setProducts(data);
    } catch (err) {
      setError('Failed to fetch products. Make sure the backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  const fetchProfile = async () => {
    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };
      const { data } = await axios.get('/api/auth/profile', config);
      setProfile(data);
      setProfileForm({
        full_name: data.full_name || '',
        gender: data.gender || '',
        dob: data.dob || '',
        email: data.email || ''
      });
    } catch (err) {
      console.error("Failed to fetch profile details", err);
    }
  };

  const handleProfileChange = (e) => {
    setProfileForm({ ...profileForm, [e.target.name]: e.target.value });
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };
      const { data } = await axios.put('/api/auth/profile', profileForm, config);
      setProfile(data.user);
      setEditingProfile(false);
      alert('Profile updated successfully!');
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to update profile.');
    }
  };

  const handleOpenDialog = (product = null) => {
    if (product) {
      setEditingProduct(product);
      setForm({
        name: product.name || '',
        description: product.description || '',
        category: product.category || '',
        website_url: product.website_url || '',
        image_url: product.image_url || '',
        price: product.price || ''
      });
    } else {
      setEditingProduct(null);
      setForm({
        name: '',
        description: '',
        category: '',
        website_url: '',
        image_url: '',
        price: ''
      });
    }
    setOpen(true);
  };

  const handleCloseDialog = () => {
    setOpen(false);
    setEditingProduct(null);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };

      const payload = {
        ...form,
        price: form.price ? parseFloat(form.price) : null
      };

      if (editingProduct) {
        await axios.put(`/api/products/${editingProduct.id}`, payload, config);
      } else {
        await axios.post('/api/products', payload, config);
      }

      handleCloseDialog();
      fetchProducts();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to save product.');
    }
  };

  const handleDelete = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };
      await axios.delete(`/api/products/${productId}`, config);
      fetchProducts();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to delete product.');
    }
  };

  const isAdmin = user && user.role === 'admin';

  return (
    <Box sx={{ background: '#0b0f19', minHeight: '100vh', py: 6, color: '#f1f5f9' }}>
      <Container maxWidth="lg">
        {/* Upper Dashboard header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 6 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <SpaceDashboardIcon sx={{ color: '#38bdf8', fontSize: 40 }} />
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 800, fontFamily: '"Outfit", sans-serif' }}>
                Control Panel
              </Typography>
              <Typography variant="body2" sx={{ color: '#64748b' }}>
                Logged in as <Chip size="small" label={user?.role || 'visitor'} color={isAdmin ? 'primary' : 'default'} sx={{ fontWeight: 600 }} />
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', gap: 2 }}>
            <IconButton onClick={() => { fetchProducts(); fetchProfile(); }} sx={{ color: '#94a3b8', border: '1px solid #334155', borderRadius: '8px' }}>
              <RefreshIcon />
            </IconButton>
            {isAdmin && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => handleOpenDialog()}
                sx={{
                  textTransform: 'none',
                  borderRadius: '8px',
                  fontWeight: 600,
                  background: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
                  }
                }}
              >
                Create Product
              </Button>
            )}
          </Box>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 4, borderRadius: '8px' }}>{error}</Alert>}

        <Grid container spacing={4}>
          {/* Left Column: Profile details */}
          <Grid item xs={12} md={4}>
            <Card sx={{ p: 4, backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '16px', color: '#f1f5f9' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
                <AccountCircleIcon sx={{ color: '#38bdf8', fontSize: 40 }} />
                <Typography variant="h5" sx={{ fontWeight: 800, fontFamily: '"Outfit", sans-serif' }}>
                  My Profile
                </Typography>
              </Box>

              {editingProfile ? (
                <Box component="form" onSubmit={handleProfileSubmit}>
                  <TextField
                    margin="dense"
                    label="Full Name"
                    name="full_name"
                    fullWidth
                    value={profileForm.full_name}
                    onChange={handleProfileChange}
                    InputProps={{ sx: { color: '#f1f5f9', backgroundColor: '#0f172a' } }}
                    InputLabelProps={{ sx: { color: '#64748b' } }}
                    sx={{ mb: 2 }}
                  />
                  <TextField
                    margin="dense"
                    label="Email Address"
                    name="email"
                    type="email"
                    fullWidth
                    required
                    value={profileForm.email}
                    onChange={handleProfileChange}
                    InputProps={{ sx: { color: '#f1f5f9', backgroundColor: '#0f172a' } }}
                    InputLabelProps={{ sx: { color: '#64748b' } }}
                    sx={{ mb: 2 }}
                  />
                  <FormControl fullWidth margin="dense" sx={{ mb: 2 }}>
                    <InputLabel id="profile-gender-label" sx={{ color: '#64748b' }}>Gender</InputLabel>
                    <Select
                      labelId="profile-gender-label"
                      id="profile-gender"
                      name="gender"
                      value={profileForm.gender}
                      label="Gender"
                      onChange={handleProfileChange}
                      sx={{
                        backgroundColor: '#0f172a',
                        color: '#f1f5f9',
                        '& .MuiOutlinedInput-notchedOutline': { borderColor: '#334155' },
                        textAlign: 'left'
                      }}
                    >
                      <MenuItem value="male">Male</MenuItem>
                      <MenuItem value="female">Female</MenuItem>
                      <MenuItem value="other">Other</MenuItem>
                    </Select>
                  </FormControl>
                  <TextField
                    margin="dense"
                    label="Date of Birth"
                    name="dob"
                    type="date"
                    fullWidth
                    InputLabelProps={{ shrink: true, sx: { color: '#64748b' } }}
                    value={profileForm.dob}
                    onChange={handleProfileChange}
                    InputProps={{ sx: { color: '#f1f5f9', backgroundColor: '#0f172a' } }}
                    sx={{ mb: 3 }}
                  />
                  <Box sx={{ display: 'flex', gap: 2 }}>
                    <Button
                      type="submit"
                      variant="contained"
                      sx={{
                        flex: 1,
                        textTransform: 'none',
                        borderRadius: '8px',
                        fontWeight: 600,
                        background: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)',
                        '&:hover': {
                          background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
                        }
                      }}
                    >
                      Save
                    </Button>
                    <Button
                      variant="outlined"
                      onClick={() => {
                        setEditingProfile(false);
                        setProfileForm({
                          full_name: profile.full_name || '',
                          gender: profile.gender || '',
                          dob: profile.dob || '',
                          email: profile.email || ''
                        });
                      }}
                      sx={{
                        flex: 1,
                        textTransform: 'none',
                        borderRadius: '8px',
                        fontWeight: 600,
                        color: '#94a3b8',
                        borderColor: '#334155',
                        '&:hover': {
                          borderColor: '#64748b',
                          backgroundColor: 'rgba(255,255,255,0.02)'
                        }
                      }}
                    >
                      Cancel
                    </Button>
                  </Box>
                </Box>
              ) : (
                <Box>
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="caption" sx={{ color: '#64748b', display: 'block', fontWeight: 600, mb: 0.5 }}>FULL NAME</Typography>
                    <Typography variant="body1" sx={{ color: '#f8fafc', fontWeight: 600 }}>{profile.full_name || 'Not Provided'}</Typography>
                  </Box>
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="caption" sx={{ color: '#64748b', display: 'block', fontWeight: 600, mb: 0.5 }}>EMAIL ADDRESS</Typography>
                    <Typography variant="body1" sx={{ color: '#f8fafc', fontWeight: 600 }}>{profile.email}</Typography>
                  </Box>
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="caption" sx={{ color: '#64748b', display: 'block', fontWeight: 600, mb: 0.5 }}>GENDER</Typography>
                    <Typography variant="body1" sx={{ color: '#f8fafc', fontWeight: 600, textTransform: 'capitalize' }}>{profile.gender || 'Not Provided'}</Typography>
                  </Box>
                  <Box sx={{ mb: 4 }}>
                    <Typography variant="caption" sx={{ color: '#64748b', display: 'block', fontWeight: 600, mb: 0.5 }}>DATE OF BIRTH</Typography>
                    <Typography variant="body1" sx={{ color: '#f8fafc', fontWeight: 600 }}>{profile.dob || 'Not Provided'}</Typography>
                  </Box>
                  <Button
                    variant="outlined"
                    fullWidth
                    onClick={() => setEditingProfile(true)}
                    sx={{
                      textTransform: 'none',
                      borderRadius: '8px',
                      fontWeight: 600,
                      color: '#38bdf8',
                      borderColor: '#38bdf8',
                      '&:hover': {
                        borderColor: '#0284c7',
                        backgroundColor: 'rgba(56, 189, 248, 0.04)'
                      }
                    }}
                  >
                    Edit Profile
                  </Button>
                </Box>
              )}
            </Card>
          </Grid>

          {/* Right Column: Stats and Products/Welcome Panel */}
          <Grid item xs={12} md={8}>
            {/* Stats view */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid item xs={12} sm={4}>
                <Card sx={{ p: 3, backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px' }}>
                  <Typography variant="subtitle2" sx={{ color: '#64748b', mb: 1, fontWeight: 600 }}>TOTAL PRODUCTS</Typography>
                  <Typography variant="h3" sx={{ fontWeight: 800, color: '#f8fafc' }}>{products.length}</Typography>
                </Card>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Card sx={{ p: 3, backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px' }}>
                  <Typography variant="subtitle2" sx={{ color: '#64748b', mb: 1, fontWeight: 600 }}>TOTAL CLICKS</Typography>
                  <Typography variant="h3" sx={{ fontWeight: 800, color: '#f8fafc' }}>
                    {products.reduce((acc, p) => acc + (p.click_count || 0), 0)}
                  </Typography>
                </Card>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Card sx={{ p: 3, backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px' }}>
                  <Typography variant="subtitle2" sx={{ color: '#64748b', mb: 1, fontWeight: 600 }}>USER ROLE</Typography>
                  <Typography variant="h3" sx={{ fontWeight: 800, color: isAdmin ? '#38bdf8' : '#e2e8f0', textTransform: 'capitalize' }}>
                    {user?.role || 'visitor'}
                  </Typography>
                </Card>
              </Grid>
            </Grid>

            {/* Main view based on role */}
            {isAdmin ? (
              <TableContainer component={Paper} sx={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px', overflow: 'hidden' }}>
                <Table>
                  <TableHead sx={{ backgroundColor: '#0f172a' }}>
                    <TableRow>
                      <TableCell sx={{ color: '#94a3b8', fontWeight: 700 }}>Name</TableCell>
                      <TableCell sx={{ color: '#94a3b8', fontWeight: 700 }}>Category</TableCell>
                      <TableCell sx={{ color: '#94a3b8', fontWeight: 700 }}>Price</TableCell>
                      <TableCell sx={{ color: '#94a3b8', fontWeight: 700 }}>Clicks</TableCell>
                      <TableCell sx={{ color: '#94a3b8', fontWeight: 700 }} align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={5} align="center" sx={{ color: '#64748b', py: 4 }}>Loading products...</TableCell>
                      </TableRow>
                    ) : products.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} align="center" sx={{ color: '#64748b', py: 4 }}>No products created yet.</TableCell>
                      </TableRow>
                    ) : (
                      products.map((p) => (
                        <TableRow key={p.id} sx={{ '&:hover': { backgroundColor: 'rgba(255,255,255,0.02)' } }}>
                          <TableCell sx={{ color: '#f1f5f9', fontWeight: 600 }}>{p.name}</TableCell>
                          <TableCell sx={{ color: '#94a3b8' }}>
                            <Chip label={p.category} size="small" sx={{ backgroundColor: '#334155', color: '#94a3b8' }} />
                          </TableCell>
                          <TableCell sx={{ color: '#10b981', fontWeight: 600 }}>{p.price ? `$${p.price}` : 'Free'}</TableCell>
                          <TableCell sx={{ color: '#e2e8f0' }}>{p.click_count || 0}</TableCell>
                          <TableCell align="right">
                            <IconButton onClick={() => handleOpenDialog(p)} sx={{ color: '#38bdf8', mr: 1 }}>
                              <EditIcon />
                            </IconButton>
                            <IconButton onClick={() => handleDelete(p.id)} sx={{ color: '#ef4444' }}>
                              <DeleteIcon />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            ) : (
              <Card sx={{ p: 4, backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px', textAlign: 'center' }}>
                <Typography variant="h5" sx={{ mb: 2, fontWeight: 700 }}>Welcome to The Infinity M Platform</Typography>
                <Typography sx={{ color: '#94a3b8', mb: 3 }}>
                  As a visitor, you can browse premium products, tools, and SaaS offerings directly from our directory.
                </Typography>
                <Button
                  variant="outlined"
                  onClick={() => navigate('/')}
                  sx={{ textTransform: 'none', borderRadius: '8px', color: '#38bdf8', borderColor: '#38bdf8' }}
                >
                  Explore Products
                </Button>
              </Card>
            )}
          </Grid>
        </Grid>

        {/* Create / Edit Dialog */}
        <Dialog open={open} onClose={handleCloseDialog} PaperProps={{ sx: { backgroundColor: '#1e293b', border: '1px solid #334155', color: '#f1f5f9', borderRadius: '12px', minWidth: '400px' } }}>
          <DialogTitle sx={{ fontWeight: 800 }}>{editingProduct ? 'Edit Product' : 'Create New Product'}</DialogTitle>
          <Box component="form" onSubmit={handleSubmit}>
            <DialogContent>
              <TextField
                margin="dense"
                label="Product Name"
                name="name"
                fullWidth
                required
                value={form.name}
                onChange={handleChange}
                InputProps={{ sx: { color: '#f1f5f9', backgroundColor: '#0f172a' } }}
                InputLabelProps={{ sx: { color: '#64748b' } }}
                sx={{ mb: 2 }}
              />
              <TextField
                margin="dense"
                label="Description"
                name="description"
                fullWidth
                multiline
                rows={3}
                value={form.description}
                onChange={handleChange}
                InputProps={{ sx: { color: '#f1f5f9', backgroundColor: '#0f172a' } }}
                InputLabelProps={{ sx: { color: '#64748b' } }}
                sx={{ mb: 2 }}
              />
              <TextField
                margin="dense"
                label="Category"
                name="category"
                fullWidth
                required
                value={form.category}
                onChange={handleChange}
                InputProps={{ sx: { color: '#f1f5f9', backgroundColor: '#0f172a' } }}
                InputLabelProps={{ sx: { color: '#64748b' } }}
                sx={{ mb: 2 }}
              />
              <TextField
                margin="dense"
                label="Website URL"
                name="website_url"
                fullWidth
                required
                value={form.website_url}
                onChange={handleChange}
                InputProps={{ sx: { color: '#f1f5f9', backgroundColor: '#0f172a' } }}
                InputLabelProps={{ sx: { color: '#64748b' } }}
                sx={{ mb: 2 }}
              />
              <TextField
                margin="dense"
                label="Image URL"
                name="image_url"
                fullWidth
                value={form.image_url}
                onChange={handleChange}
                InputProps={{ sx: { color: '#f1f5f9', backgroundColor: '#0f172a' } }}
                InputLabelProps={{ sx: { color: '#64748b' } }}
                sx={{ mb: 2 }}
              />
              <TextField
                margin="dense"
                label="Price (Optional)"
                name="price"
                type="number"
                fullWidth
                value={form.price}
                onChange={handleChange}
                InputProps={{ sx: { color: '#f1f5f9', backgroundColor: '#0f172a' } }}
                InputLabelProps={{ sx: { color: '#64748b' } }}
              />
            </DialogContent>
            <DialogActions sx={{ p: 3 }}>
              <Button onClick={handleCloseDialog} sx={{ color: '#94a3b8' }}>Cancel</Button>
              <Button type="submit" variant="contained" sx={{ background: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)' }}>
                {editingProduct ? 'Save Changes' : 'Create'}
              </Button>
            </DialogActions>
          </Box>
        </Dialog>
      </Container>
    </Box>
  );
}
