import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Grid,
  Paper,
  Typography,
  TextField,
  Button,
  CircularProgress,
  Chip,
  Autocomplete,
  Divider,
  Card,
  CardMedia,
  IconButton,
  Snackbar,
  Alert,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle
} from '@mui/material';
import {
  Save as SaveIcon,
  ArrowBack as ArrowBackIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  Refresh as RefreshIcon,
  Lock as LockIcon,
  LockOpen as LockOpenIcon
} from '@mui/icons-material';
import { getItemDetails, updateItemMetadata, lockItem, unlockItem } from '../services/plexApi';

const ItemDetails = () => {
  const { itemId } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [lockLoading, setLockLoading] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState({
    title: '',
    originalTitle: '',
    year: '',
    summary: '',
    tagline: '',
    studio: '',
    genres: [],
    actors: [],
    director: '',
    contentRating: ''
  });
  
  // New actor form
  const [newActor, setNewActor] = useState({ name: '', role: '' });
  
  // Custom genres for adult content
  const adultGenres = [
    'Amateur', 'Anal', 'Asian', 'BDSM', 'Big Butt', 'Big Tits', 'Blonde', 
    'Blowjob', 'Brunette', 'Compilation', 'Cosplay', 'Creampie', 'Cumshot', 
    'Ebony', 'Fetish', 'Gangbang', 'Gay', 'Group', 'Hardcore', 'Interracial', 
    'Latina', 'Lesbian', 'MILF', 'Masturbation', 'Mature', 'POV', 'Parody',
    'Redhead', 'Rough', 'Solo', 'Squirt', 'Teen', 'Threesome', 'Toys', 'Vintage'
  ];
  
  // Content ratings
  const contentRatings = ['NC-17', 'XXX', 'X', 'Unrated'];

  useEffect(() => {
    let isMounted = true;
    
    const fetchItemDetails = async () => {
      try {
        setLoading(true);
        const data = await getItemDetails(itemId);
        
        // Only update state if the component is still mounted
        if (isMounted) {
          setItem(data);
          
          // Initialize form with item data
          setFormData({
            title: data.title || '',
            originalTitle: data.originalTitle || '',
            year: data.year || '',
            summary: data.summary || '',
            tagline: data.tagline || '',
            studio: data.studio || '',
            genres: data.genres || [],
            actors: data.actors || [],
            director: data.director || '',
            contentRating: data.contentRating || ''
          });
          
          // Check if the item has the locked preference set
          // This is a simplified check - in a real implementation, 
          // we would need to fetch the item's preferences from the Plex API
          // For now, we'll assume it's unlocked by default
          setIsLocked(false);
          
          setError(null);
        }
      } catch (err) {
        console.error('Error fetching item details:', err);
        // Only update state if the component is still mounted
        if (isMounted) {
          setError('Failed to load item details. Please try again.');
        }
      } finally {
        // Only update state if the component is still mounted
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchItemDetails();
    
    // Cleanup function to prevent state updates after unmount
    return () => {
      isMounted = false;
    };
  }, [itemId]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleGenresChange = (event, newValue) => {
    setFormData({
      ...formData,
      genres: newValue
    });
  };

  const handleActorChange = (index, field, value) => {
    const updatedActors = [...formData.actors];
    updatedActors[index] = {
      ...updatedActors[index],
      [field]: value
    };
    
    setFormData({
      ...formData,
      actors: updatedActors
    });
  };

  const handleAddActor = () => {
    if (newActor.name.trim()) {
      setFormData({
        ...formData,
        actors: [...formData.actors, { ...newActor, thumb: null }]
      });
      setNewActor({ name: '', role: '' });
    }
  };

  const handleRemoveActor = (index) => {
    const updatedActors = [...formData.actors];
    updatedActors.splice(index, 1);
    
    setFormData({
      ...formData,
      actors: updatedActors
    });
  };

  const handleNewActorChange = (e) => {
    const { name, value } = e.target;
    setNewActor({
      ...newActor,
      [name]: value
    });
  };

  const handleToggleLock = async () => {
    let isMounted = true;
    
    try {
      setLockLoading(true);
      
      if (isLocked) {
        await unlockItem(itemId);
        if (isMounted) {
          setIsLocked(false);
          setSuccess(true);
        }
      } else {
        await lockItem(itemId);
        if (isMounted) {
          setIsLocked(true);
          setSuccess(true);
        }
      }
    } catch (err) {
      console.error(`Error ${isLocked ? 'unlocking' : 'locking'} item:`, err);
      if (isMounted) {
        setError(`Failed to ${isLocked ? 'unlock' : 'lock'} item. Please try again.`);
      }
    } finally {
      if (isMounted) {
        setLockLoading(false);
      }
    }
    
    return () => {
      isMounted = false;
    };
  };

  const handleSave = async () => {
    let isMounted = true;
    
    try {
      setSaving(true);
      
      // Make sure the item is locked before updating
      if (!isLocked) {
        await lockItem(itemId);
        if (isMounted) {
          setIsLocked(true);
        }
      }
      
      // Update the metadata
      await updateItemMetadata(itemId, formData);
      
      // Only update state if the component is still mounted
      if (isMounted) {
        setSuccess(true);
        
        // Refresh item data after save
        const updatedData = await getItemDetails(itemId);
        if (isMounted) {
          setItem(updatedData);
          setError(null);
        }
      }
    } catch (err) {
      console.error('Error updating metadata:', err);
      // Only update state if the component is still mounted
      if (isMounted) {
        setError('Failed to save metadata. Please try again.');
      }
    } finally {
      // Only update state if the component is still mounted
      if (isMounted) {
        setSaving(false);
      }
    }
    
    // Cleanup function
    return () => {
      isMounted = false;
    };
  };

  const handleConfirmSave = () => {
    setConfirmDialogOpen(true);
  };

  const handleCloseSnackbar = () => {
    setSuccess(false);
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error && !item) {
    return (
      <Paper sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="h5" color="error" gutterBottom>
          Error
        </Typography>
        <Typography variant="body1">{error}</Typography>
        <Button 
          variant="contained" 
          startIcon={<ArrowBackIcon />} 
          onClick={() => navigate(-1)}
          sx={{ mt: 2 }}
        >
          Go Back
        </Button>
      </Paper>
    );
  }

  return (
    <Box>
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Button 
          variant="outlined" 
          startIcon={<ArrowBackIcon />} 
          onClick={() => navigate(-1)}
        >
          Back
        </Button>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="outlined"
            color={isLocked ? "warning" : "success"}
            onClick={handleToggleLock}
            disabled={lockLoading}
            startIcon={isLocked ? <LockIcon /> : <LockOpenIcon />}
          >
            {lockLoading ? 'Processing...' : isLocked ? 'Unlock Item' : 'Lock Item'}
          </Button>
          <Button 
            variant="contained" 
            color="primary" 
            startIcon={<SaveIcon />}
            onClick={handleConfirmSave}
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </Box>
      </Box>

      <Grid container spacing={4}>
        {/* Left column - Poster and basic info */}
        <Grid item xs={12} md={4}>
          <Card sx={{ mb: 3 }}>
            <CardMedia
              component="img"
              image={item.thumb || 'https://via.placeholder.com/300x450?text=No+Image'}
              alt={item.title}
              sx={{ maxHeight: 450 }}
            />
          </Card>
          
          <Paper sx={{ p: 2, mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              File Information
            </Typography>
            <Typography variant="body2">
              <strong>Added:</strong> {new Date(item.addedAt).toLocaleString()}
            </Typography>
            <Typography variant="body2">
              <strong>Updated:</strong> {new Date(item.updatedAt).toLocaleString()}
            </Typography>
            {item.duration && (
              <Typography variant="body2">
                <strong>Duration:</strong> {Math.floor(item.duration / 60000)} minutes
              </Typography>
            )}
          </Paper>
        </Grid>
        
        {/* Right column - Metadata form */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom>
              Edit Metadata
            </Typography>
            
            {error && (
              <Alert severity="error" sx={{ mb: 3 }}>
                {error}
              </Alert>
            )}
            
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Title"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  variant="outlined"
                />
              </Grid>
              
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Original Title"
                  name="originalTitle"
                  value={formData.originalTitle}
                  onChange={handleInputChange}
                  variant="outlined"
                  helperText="Original title, if different from display title"
                />
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Year"
                  name="year"
                  type="number"
                  value={formData.year}
                  onChange={handleInputChange}
                  variant="outlined"
                  inputProps={{ min: 1900, max: new Date().getFullYear() }}
                />
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <TextField
                  select
                  fullWidth
                  label="Content Rating"
                  name="contentRating"
                  value={formData.contentRating}
                  onChange={handleInputChange}
                  variant="outlined"
                  SelectProps={{
                    native: true,
                  }}
                >
                  <option value=""></option>
                  {contentRatings.map((rating) => (
                    <option key={rating} value={rating}>
                      {rating}
                    </option>
                  ))}
                </TextField>
              </Grid>
              
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Studio"
                  name="studio"
                  value={formData.studio}
                  onChange={handleInputChange}
                  variant="outlined"
                />
              </Grid>
              
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Director"
                  name="director"
                  value={formData.director}
                  onChange={handleInputChange}
                  variant="outlined"
                />
              </Grid>
              
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Tagline"
                  name="tagline"
                  value={formData.tagline}
                  onChange={handleInputChange}
                  variant="outlined"
                />
              </Grid>
              
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Summary"
                  name="summary"
                  value={formData.summary}
                  onChange={handleInputChange}
                  variant="outlined"
                  multiline
                  rows={4}
                />
              </Grid>
              
              <Grid item xs={12}>
                <Autocomplete
                  multiple
                  freeSolo
                  options={adultGenres}
                  value={formData.genres}
                  onChange={handleGenresChange}
                  renderTags={(value, getTagProps) =>
                    value.map((option, index) => (
                      <Chip 
                        label={option} 
                        {...getTagProps({ index })} 
                        key={index}
                      />
                    ))
                  }
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      variant="outlined"
                      label="Genres"
                      placeholder="Add genre"
                    />
                  )}
                />
              </Grid>
            </Grid>
            
            <Box sx={{ mt: 4, mb: 2 }}>
              <Typography variant="h6" gutterBottom>
                Actors
              </Typography>
              <Divider />
            </Box>
            
            {formData.actors.map((actor, index) => (
              <Box key={index} sx={{ mb: 2, p: 2, border: '1px solid rgba(255, 255, 255, 0.12)', borderRadius: 1 }}>
                <Grid container spacing={2} alignItems="center">
                  <Grid item xs={5}>
                    <TextField
                      fullWidth
                      label="Actor Name"
                      value={actor.name}
                      onChange={(e) => handleActorChange(index, 'name', e.target.value)}
                      variant="outlined"
                      size="small"
                    />
                  </Grid>
                  <Grid item xs={5}>
                    <TextField
                      fullWidth
                      label="Role"
                      value={actor.role || ''}
                      onChange={(e) => handleActorChange(index, 'role', e.target.value)}
                      variant="outlined"
                      size="small"
                    />
                  </Grid>
                  <Grid item xs={2}>
                    <IconButton 
                      color="error" 
                      onClick={() => handleRemoveActor(index)}
                      aria-label="remove actor"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Grid>
                </Grid>
              </Box>
            ))}
            
            <Box sx={{ mt: 2, p: 2, border: '1px dashed rgba(255, 255, 255, 0.12)', borderRadius: 1 }}>
              <Typography variant="subtitle2" gutterBottom>
                Add New Actor
              </Typography>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} sm={5}>
                  <TextField
                    fullWidth
                    label="Actor Name"
                    name="name"
                    value={newActor.name}
                    onChange={handleNewActorChange}
                    variant="outlined"
                    size="small"
                  />
                </Grid>
                <Grid item xs={12} sm={5}>
                  <TextField
                    fullWidth
                    label="Role"
                    name="role"
                    value={newActor.role}
                    onChange={handleNewActorChange}
                    variant="outlined"
                    size="small"
                  />
                </Grid>
                <Grid item xs={12} sm={2}>
                  <Button
                    variant="contained"
                    color="primary"
                    startIcon={<AddIcon />}
                    onClick={handleAddActor}
                    disabled={!newActor.name.trim()}
                    fullWidth
                  >
                    Add
                  </Button>
                </Grid>
              </Grid>
            </Box>
          </Paper>
        </Grid>
      </Grid>
      
      {/* Confirmation Dialog */}
      <Dialog
        open={confirmDialogOpen}
        onClose={() => setConfirmDialogOpen(false)}
      >
        <DialogTitle>Save Changes</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to save these metadata changes? This will update the information in your Plex library.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDialogOpen(false)}>Cancel</Button>
          <Button 
            onClick={() => {
              setConfirmDialogOpen(false);
              handleSave();
            }} 
            color="primary" 
            variant="contained"
          >
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Success Snackbar */}
      <Snackbar
        open={success}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseSnackbar} severity="success" sx={{ width: '100%' }}>
          Metadata updated successfully!
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ItemDetails;
