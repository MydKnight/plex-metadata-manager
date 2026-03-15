import React from 'react';
import { Link } from 'react-router-dom';
import {
  Grid,
  Card,
  CardContent,
  CardMedia,
  Typography,
  Button,
  Box,
  CircularProgress,
  Paper
} from '@mui/material';
import { Movie as MovieIcon } from '@mui/icons-material';

const LibraryList = ({ libraries, loading }) => {
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!libraries || libraries.length === 0) {
    return (
      <Paper sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="h5" gutterBottom>
          No Libraries Found
        </Typography>
        <Typography variant="body1" color="text.secondary">
          No movie libraries were found in your Plex server.
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
          Please check your Plex server connection and ensure you have movie libraries set up.
        </Typography>
      </Paper>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Your Plex Movie Libraries
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        Select a library to manage its metadata
      </Typography>

      <Grid container spacing={3}>
        {libraries.map((library) => (
          <Grid item xs={12} sm={6} md={4} key={library.id}>
            <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <CardMedia
                component="div"
                sx={{
                  pt: '56.25%', // 16:9 aspect ratio
                  bgcolor: 'rgba(0, 0, 0, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <MovieIcon sx={{ fontSize: 60, color: 'rgba(255, 255, 255, 0.3)' }} />
              </CardMedia>
              <CardContent sx={{ flexGrow: 1 }}>
                <Typography gutterBottom variant="h5" component="h2">
                  {library.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Type: {library.type}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Agent: {library.agent}
                </Typography>
                <Box sx={{ mt: 2 }}>
                  <Button
                    component={Link}
                    to={`/libraries/${library.id}`}
                    variant="contained"
                    color="primary"
                    fullWidth
                  >
                    Browse Library
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default LibraryList;
