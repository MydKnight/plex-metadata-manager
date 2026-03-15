import React, { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

// Components
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import LibraryList from './components/LibraryList';
import LibraryItems from './components/LibraryItems';
import ItemDetails from './components/ItemDetails';
import NotFound from './components/NotFound';

// Services
import { getLibraries } from './services/plexApi';

// Create a dark theme
const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#E5A00D', // Plex orange
    },
    secondary: {
      main: '#282A2D', // Plex dark gray
    },
    background: {
      default: '#121212',
      paper: '#1E1E1E',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
  },
});

function App() {
  const [libraries, setLibraries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(true);

  useEffect(() => {
    let isMounted = true;
    
    const fetchLibraries = async () => {
      try {
        setLoading(true);
        const data = await getLibraries();
        
        // Only update state if the component is still mounted
        if (isMounted) {
          setLibraries(data.libraries);
          setError(null);
        }
      } catch (err) {
        console.error('Error fetching libraries:', err);
        
        // Only update state if the component is still mounted
        if (isMounted) {
          setError('Failed to load libraries. Please check your Plex server connection.');
        }
      } finally {
        // Only update state if the component is still mounted
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchLibraries();
    
    // Cleanup function to prevent state updates after unmount
    return () => {
      isMounted = false;
    };
  }, []);

  const toggleDrawer = () => {
    setDrawerOpen(!drawerOpen);
  };

  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      <div style={{ display: 'flex', height: '100vh' }}>
        <Header toggleDrawer={toggleDrawer} />
        <Sidebar open={drawerOpen} libraries={libraries} loading={loading} />
        <main style={{ flexGrow: 1, padding: '80px 20px 20px', overflow: 'auto' }}>
          {error && (
            <div style={{ color: 'red', padding: '20px', textAlign: 'center' }}>
              {error}
            </div>
          )}
          <Routes>
            <Route path="/" element={<LibraryList libraries={libraries} loading={loading} />} />
            <Route path="/libraries/:libraryId" element={<LibraryItems />} />
            <Route path="/items/:itemId" element={<ItemDetails />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </div>
    </ThemeProvider>
  );
}

export default App;
