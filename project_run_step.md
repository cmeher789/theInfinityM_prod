# 📘 The Infinity M – Full Project Setup Guide

> **TL;DR**
> 1. **Backend** – Python 3, Flask, virtual environment.
> 2. **Frontend** – React + Vite + Material‑UI (MUI) for a polished UI/UX.
> 3. Run `npm run dev` for hot‑reload development and `npm run build` for production.

---

## 1️⃣ Backend – Flask API

### Prerequisites
- Python 3.11+ (recommended)
- `git` (to clone the repo, if not already done)

### Steps
```bash
# 1️⃣ Clone the repo (if you haven't already)
git clone <REPO_URL> theInfinityM
cd theInfinityM/The-Infinity-M---main

# 2️⃣ Create a virtual environment
python3 -m venv venv
source venv/bin/activate   # on Linux/macOS
#   (or) venv\Scripts\activate   # on Windows

# 3️⃣ Install Python dependencies
pip install --upgrade pip
pip install -r backend/requirements.txt   # create this file if missing:
#   Flask==2.3.*
#   flask-cors==4.*
#   Flask‑SQLAlchemy==3.*
#   Flask‑Migrate==4.*
#   python-dotenv==1.*
#   pymysql==1.*

# 4️⃣ Set environment variables (copy .env.example → .env)
cp backend/.env.example backend/.env
# edit .env to provide DATABASE_URL, SECRET_KEY, etc.

# 5️⃣ Run database migrations (if using Flask‑Migrate)
flask db upgrade   # executed from the project root after activating venv

# 6️⃣ Start the Flask server
python backend/run.py   # runs on http://127.0.0.1:5000 by default
```
The API will be available under `/api/*` (e.g. `http://127.0.0.1:5000/api/signup`). CORS is already configured to allow requests from the frontend.

---
## 2️⃣ Frontend – React + Vite + Material‑UI (MUI)

### Why React & MUI?
- **Component‑based** UI – easier to maintain and extend.
- **MUI** gives an *official‑look* material design that feels premium out of the box.
- **Vite** provides lightning‑fast HMR and a zero‑config dev server.

### Install the React project
```bash
# From the project root (The‑Infinity‑M---main)
cd ..   # ensure you are at the repo root

# 1️⃣ Scaffold a React + Vite project inside the existing `frontend` folder
npm create vite@latest frontend -- --template react

# 2️⃣ Move into the folder and install MUI dependencies
cd frontend
npm install @mui/material @emotion/react @emotion/styled

# 3️⃣ (Optional) Install axios for easier API calls
npm install axios
```

### Project structure after setup
```
frontend/
├─ src/
│  ├─ components/          # Reusable UI components (Header, Footer, Form, etc.)
│  ├─ pages/               # Home, SignUp, SignIn, Dashboard pages
│  ├─ App.jsx
│  └─ main.jsx
├─ public/
│  └─ index.html           # Vite entry point (you can keep meta tags here)
├─ vite.config.js          # will be created automatically
└─ package.json
```

### Add a proxy to the Flask backend (so you can use relative URLs)
Edit `vite.config.js` (replace the content with the snippet below):
```js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5178,            // any free port you like
    open: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:5000', // Flask backend
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
```
Now any request like `fetch('/api/signup')` will be forwarded to the Flask server.

### Core UI components (example snippets)
**src/components/Header.jsx**
```tsx
import { AppBar, Toolbar, Typography, Button } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

export const Header = () => (
  <AppBar position="static" sx={{ background: 'linear-gradient(135deg, #2196F3, #9C27B0)' }}>
    <Toolbar>
      <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
        The Infinity M
      </Typography>
      <Button component={RouterLink} to="/" color="inherit">Home</Button>
      <Button component={RouterLink} to="/signup" color="inherit">Sign Up</Button>
      <Button component={RouterLink} to="/signin" color="inherit">Sign In</Button>
    </Toolbar>
  </AppBar>
);
```

**src/components/AuthForm.jsx** – reusable form for sign‑up / sign‑in
```tsx
import { Box, TextField, Button, MenuItem, Select, InputLabel, FormControl } from '@mui/material';
import { useState } from 'react';
import axios from 'axios';

export const AuthForm = ({ mode }) => {
  const isSignUp = mode === 'signup';
  const [form, setForm] = useState({
    full_name: '', email: '', password: '', gender: '', dob: ''
  });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const endpoint = isSignUp ? '/api/signup' : '/api/signin';
    try {
      const { data } = await axios.post(endpoint, form);
      alert(isSignUp ? 'Signup successful! Please sign in.' : 'Signed in!');
      if (!isSignUp && data.access_token) localStorage.setItem('token', data.access_token);
      window.location.href = isSignUp ? '/signin' : '/dashboard';
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ maxWidth: 400, mx: 'auto', p: 3 }}>
      {isSignUp && (
        <TextField fullWidth label="Full Name" name="full_name" value={form.full_name} onChange={handleChange} margin="normal" required />
      )}
      <TextField fullWidth label="Email" name="email" type="email" value={form.email} onChange={handleChange} margin="normal" required />
      <TextField fullWidth label="Password" name="password" type="password" value={form.password} onChange={handleChange} margin="normal" required />
      {isSignUp && (
        <>
          <FormControl fullWidth margin="normal" required>
            <InputLabel id="gender-label">Gender</InputLabel>
            <Select labelId="gender-label" label="Gender" name="gender" value={form.gender} onChange={handleChange}>
              <MenuItem value="male">Male</MenuItem>
              <MenuItem value="female">Female</MenuItem>
              <MenuItem value="other">Other</MenuItem>
            </Select>
          </FormControl>
          <TextField fullWidth label="Date of Birth" name="dob" type="date" InputLabelProps={{ shrink: true }} value={form.dob} onChange={handleChange} margin="normal" />
        </>
      )}
      <Button type="submit" variant="contained" color="primary" fullWidth sx={{ mt: 2 }}>
        {isSignUp ? 'Sign Up' : 'Sign In'}
      </Button>
    </Box>
  );
};
```

### Page routing (React Router v6)
**src/App.jsx**
```tsx
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Header } from './components/Header';
import { AuthForm } from './components/AuthForm';
import { Container, Typography, Box } from '@mui/material';

export const Home = () => (
  <Container sx={{ mt: 4, textAlign: 'center' }}>
    <Typography variant="h3" gutterBottom>The Infinity M</Typography>
    <Typography variant="h5" gutterBottom>Premium platform for your digital journey</Typography>
  </Container>
);

export const Dashboard = () => (
  <Container sx={{ mt: 4 }}>
    <Typography variant="h4" gutterBottom>Dashboard</Typography>
    <Typography>Placeholder – fetch user‑specific data here.</Typography>
  </Container>
);

function App() {
  return (
    <Router>
      <Header />
      <Box sx={{ py: 4 }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/signup" element={<AuthForm mode="signup" />} />
          <Route path="/signin" element={<AuthForm mode="signin" />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </Box>
    </Router>
  );
}

export default App;
```

### Run the frontend
```bash
# From the frontend directory (already there after scaffold)
npm run dev   # starts at http://localhost:5178 (or the port you set)
```
The app will automatically open in your browser. The UI now uses Material‑UI components – a clean, official‑looking design with smooth animations and responsive layout.

---
## 3️⃣ Production build (optional)
```bash
npm run build   # creates a `dist/` folder with static assets
# Serve it with any static file server, e.g.:
npx serve -s dist   # or `python -m http.server 8000` inside `dist`
```
If you prefer to let Flask serve the built files, copy the `dist/` contents into a Flask `static/` folder and configure a route to return `index.html` for SPA navigation.

---
## 4️⃣ FAQ / Common Gotchas
- **Port conflicts** – Vite tries the next free port automatically. You can also kill the stray process: `fuser -k 5173/tcp`.
- **CORS** – Already configured in Flask (`CORS(app, resources={r"/api/*": {"origins": "*"}})`). If you change the frontend host, update the origins accordingly.
- **Environment variables** – Keep secret keys in `backend/.env`; never commit them.
- **Database migrations** – Run `flask db migrate` and `flask db upgrade` after schema changes.

---
## 5️⃣ Summary of commands (copy‑paste)
```bash
# === Backend ===
cd theInfinityM/The-Infinity-M---main
python3 -m venv venv && source venv/bin/activate
pip install -r backend/requirements.txt   # see note above for exact packages
cp backend/.env.example backend/.env
# edit .env as needed
flask db upgrade   # first time only
python backend/run.py   # runs on http://127.0.0.1:5000

# === Frontend (React + Vite + MUI) ===
cd ../frontend   # from repo root
npm create vite@latest . -- --template react   # scaffolds React project
npm install @mui/material @emotion/react @emotion/styled axios
# (replace vite.config.js with the proxy config shown earlier)
npm run dev   # http://localhost:5178 (or the port you set)

# Production (optional)
npm run build && npx serve -s dist
```

---
### 🎉 You now have a **professional‑grade UI** built with React & Material‑UI, a **fast Vite dev server**, and a **fully functional Flask backend**. Happy coding!
