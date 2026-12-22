import React, { useState, useRef } from 'react';
import {
  Container,
  Typography,
  Box,
  Button,
  Fade
} from '@mui/material';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import logoVideo from '../resourses/logo assembel.mp4';
import logoImg from '../resourses/logo.jpeg';
import QuickAccessCards from '../components/QuickAccessCards';

export default function Home() {
  // State to track if video has ended
  const [videoEnded, setVideoEnded] = useState(false);
  
  const exploreSectionRef = useRef(null);

  const handleScrollToExplore = () => {
    exploreSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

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
              Get certified, gain real internship experience and discover the tools that make you job-ready.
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
              Get Started
            </Button>
          </Container>
        </Fade>
      </Box>

      {/* Get Started: exam, internship and product list */}
      <Box id="get-started" ref={exploreSectionRef} sx={{ py: 10, background: '#0b0f19' }}>
        <Container maxWidth="lg">
          <QuickAccessCards />
        </Container>
      </Box>

    </Box>
  );
}
