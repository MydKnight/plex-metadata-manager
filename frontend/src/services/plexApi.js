import axios from 'axios';

const API_URL = '/api/plex';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Get all libraries
export const getLibraries = async () => {
  try {
    const response = await api.get('/libraries');
    return response.data;
  } catch (error) {
    console.error('Error fetching libraries:', error);
    throw error;
  }
};

// Get items from a specific library
export const getLibraryItems = async (libraryId, options = {}) => {
  try {
    const { sort, filter, limit = 50, offset = 0 } = options;
    const params = new URLSearchParams();
    
    if (sort) params.append('sort', sort);
    if (filter) params.append('filter', filter);
    params.append('limit', limit);
    params.append('offset', offset);
    
    const response = await api.get(`/libraries/${libraryId}/items`, { params });
    return response.data;
  } catch (error) {
    console.error(`Error fetching items from library ${libraryId}:`, error);
    throw error;
  }
};

// Get a specific item's details
export const getItemDetails = async (itemId) => {
  try {
    const response = await api.get(`/items/${itemId}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching details for item ${itemId}:`, error);
    throw error;
  }
};

// Lock an item to prevent agent updates
export const lockItem = async (itemId) => {
  try {
    const response = await api.put(`/items/${itemId}/lock`);
    return response.data;
  } catch (error) {
    console.error(`Error locking item ${itemId}:`, error);
    throw error;
  }
};

// Unlock an item to allow agent updates
export const unlockItem = async (itemId) => {
  try {
    const response = await api.put(`/items/${itemId}/unlock`);
    return response.data;
  } catch (error) {
    console.error(`Error unlocking item ${itemId}:`, error);
    throw error;
  }
};

// Update metadata for a specific item
export const updateItemMetadata = async (itemId, metadata) => {
  try {
    const response = await api.put(`/items/${itemId}/metadata`, metadata);
    return response.data;
  } catch (error) {
    console.error(`Error updating metadata for item ${itemId}:`, error);
    throw error;
  }
};

// Search for items
export const searchItems = async (query, libraryId = null) => {
  try {
    const params = new URLSearchParams();
    params.append('query', query);
    if (libraryId) params.append('libraryId', libraryId);
    
    const response = await api.get('/search', { params });
    return response.data;
  } catch (error) {
    console.error(`Error searching for items with query "${query}":`, error);
    throw error;
  }
};
