import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Grid,
  Card,
  CardContent,
  CardMedia,
  Typography,
  Button,
  Box,
  CircularProgress,
  Paper,
  TextField,
  InputAdornment,
  IconButton,
  Pagination,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import { Search as SearchIcon, Clear as ClearIcon } from '@mui/icons-material';
import { getLibraryItems } from '../services/plexApi';

const LibraryItems = () => {
  const { libraryId } = useParams();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [sortBy, setSortBy] = useState('titleSort');
  const itemsPerPage = 24;

  useEffect(() => {
    let isMounted = true;
    
    const fetchItems = async () => {
      try {
        setLoading(true);
        const offset = (page - 1) * itemsPerPage;
        const data = await getLibraryItems(libraryId, {
          sort: sortBy,
          limit: itemsPerPage,
          offset,
          filter: searchQuery ? `title=${searchQuery}` : ''
        });
        
        // Only update state if the component is still mounted
        if (isMounted) {
          setItems(data.items || []);
          setTotalPages(Math.ceil(data.totalSize / itemsPerPage));
          setError(null);
        }
      } catch (err) {
        console.error('Error fetching library items:', err);
        // Only update state if the component is still mounted
        if (isMounted) {
          setError('Failed to load items. Please try again.');
          setItems([]);
          setTotalPages(1);
        }
      } finally {
        // Only update state if the component is still mounted
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchItems();
    
    // Cleanup function to prevent state updates after unmount
    return () => {
      isMounted = false;
    };
  }, [libraryId, page, sortBy, searchQuery]);

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setPage(1); // Reset to first page when search changes
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setPage(1);
  };

  const handlePageChange = (event, value) => {
    setPage(value);
    window.scrollTo(0, 0);
  };

  const handleSortChange = (event) => {
    setSortBy(event.target.value);
    setPage(1);
  };

  if (loading && page === 1) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Paper sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="h5" color="error" gutterBottom>
          Error
        </Typography>
        <Typography variant="body1">{error}</Typography>
      </Paper>
    );
  }

  return (
    <Box>
      <Box sx={{ mb: 4, display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
        <TextField
          fullWidth
          label="Search"
          variant="outlined"
          value={searchQuery}
          onChange={handleSearchChange}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
            endAdornment: searchQuery && (
              <InputAdornment position="end">
                <IconButton onClick={handleClearSearch} edge="end">
                  <ClearIcon />
                </IconButton>
              </InputAdornment>
            )
          }}
        />
        
        <FormControl sx={{ minWidth: 200 }}>
          <InputLabel id="sort-select-label">Sort By</InputLabel>
          <Select
            labelId="sort-select-label"
            value={sortBy}
            label="Sort By"
            onChange={handleSortChange}
          >
            <MenuItem value="titleSort">Title</MenuItem>
            <MenuItem value="originallyAvailableAt:desc">Release Date (Newest)</MenuItem>
            <MenuItem value="originallyAvailableAt">Release Date (Oldest)</MenuItem>
            <MenuItem value="addedAt:desc">Date Added (Newest)</MenuItem>
            <MenuItem value="addedAt">Date Added (Oldest)</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {items.length === 0 ? (
        <Paper sx={{ p: 3, textAlign: 'center' }}>
          <Typography variant="h5" gutterBottom>
            No Items Found
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {searchQuery 
              ? `No items matching "${searchQuery}" were found in this library.` 
              : 'This library appears to be empty.'}
          </Typography>
        </Paper>
      ) : (
        <>
          <Typography variant="h5" gutterBottom>
            {searchQuery 
              ? `Search Results for "${searchQuery}"` 
              : 'Browse Library'}
          </Typography>
          
          <Grid container spacing={3}>
            {items.map((item) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={item.id}>
                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <CardMedia
                    component="img"
                    sx={{
                      height: 0,
                      paddingTop: '150%', // 2:3 aspect ratio for movie posters
                      backgroundSize: 'cover',
                      backgroundPosition: 'center'
                    }}
                    image={item.thumb || 'https://via.placeholder.com/300x450?text=No+Image'}
                    alt={item.title}
                  />
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Typography gutterBottom variant="h6" component="h2" noWrap>
                      {item.title}
                    </Typography>
                    {item.year && (
                      <Typography variant="body2" color="text.secondary">
                        {item.year}
                      </Typography>
                    )}
                    <Box sx={{ mt: 2 }}>
                      <Button
                        component={Link}
                        to={`/items/${item.id}`}
                        variant="contained"
                        color="primary"
                        fullWidth
                      >
                        Edit Metadata
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
          
          {totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
              <Pagination 
                count={totalPages} 
                page={page} 
                onChange={handlePageChange} 
                color="primary" 
                size="large"
              />
            </Box>
          )}
        </>
      )}
    </Box>
  );
};

export default LibraryItems;
