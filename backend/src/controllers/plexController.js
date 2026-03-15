const axios = require('axios');
const xml2js = require('xml2js');
const plexService = require('../services/plexService');

// Get all libraries
const getLibraries = async (req, res) => {
  try {
    const libraries = await plexService.getLibraries();
    res.json(libraries);
  } catch (error) {
    console.error('Error fetching libraries:', error);
    res.status(500).json({ message: 'Failed to fetch libraries', error: error.message });
  }
};

// Get items from a specific library
const getLibraryItems = async (req, res) => {
  const { libraryId } = req.params;
  const { sort, filter, limit, offset } = req.query;
  
  try {
    const items = await plexService.getLibraryItems(libraryId, { sort, filter, limit, offset });
    res.json(items);
  } catch (error) {
    console.error(`Error fetching items from library ${libraryId}:`, error);
    res.status(500).json({ message: 'Failed to fetch library items', error: error.message });
  }
};

// Get a specific item's details
const getItemDetails = async (req, res) => {
  const { itemId } = req.params;
  
  try {
    const itemDetails = await plexService.getItemDetails(itemId);
    res.json(itemDetails);
  } catch (error) {
    console.error(`Error fetching details for item ${itemId}:`, error);
    res.status(500).json({ message: 'Failed to fetch item details', error: error.message });
  }
};

// Lock an item to prevent agent updates
const lockItem = async (req, res) => {
  const { itemId } = req.params;
  
  try {
    const result = await plexService.lockItem(itemId);
    res.json({ success: true, message: `Item ${itemId} locked successfully` });
  } catch (error) {
    console.error(`Error locking item ${itemId}:`, error);
    
    // Provide more detailed error information, but keep it concise
    const errorResponse = {
      message: 'Failed to lock item',
      error: error.message,
      itemId
    };
    
    // Include response status if available, but not the full response data
    if (error.response) {
      errorResponse.statusCode = error.response.status;
    }
    
    res.status(500).json(errorResponse);
  }
};

// Unlock an item to allow agent updates
const unlockItem = async (req, res) => {
  const { itemId } = req.params;
  
  try {
    const result = await plexService.unlockItem(itemId);
    res.json({ success: true, message: `Item ${itemId} unlocked successfully` });
  } catch (error) {
    console.error(`Error unlocking item ${itemId}:`, error);
    
    // Provide more detailed error information, but keep it concise
    const errorResponse = {
      message: 'Failed to unlock item',
      error: error.message,
      itemId
    };
    
    // Include response status if available, but not the full response data
    if (error.response) {
      errorResponse.statusCode = error.response.status;
    }
    
    res.status(500).json(errorResponse);
  }
};

// Update metadata for a specific item
const updateItemMetadata = async (req, res) => {
  const { itemId } = req.params;
  const metadata = req.body;
  
  try {
    const result = await plexService.updateItemMetadata(itemId, metadata);
    res.json(result);
  } catch (error) {
    // Get relevant error info only
    const errorMessage = error.response?.data || error.message;
    const statusCode = error.response?.status || 500;
    
    console.error(`Error updating metadata for item ${itemId}: ${errorMessage}`);
    res.status(statusCode).json({
      message: 'Failed to update item metadata',
      error: errorMessage
    });
  }
};

// Search for items
const searchItems = async (req, res) => {
  const { query, libraryId } = req.query;
  
  try {
    const searchResults = await plexService.searchItems(query, libraryId);
    res.json(searchResults);
  } catch (error) {
    console.error(`Error searching for items with query "${query}":`, error);
    res.status(500).json({ message: 'Failed to search items', error: error.message });
  }
};

module.exports = {
  getLibraries,
  getLibraryItems,
  getItemDetails,
  updateItemMetadata,
  lockItem,
  unlockItem,
  searchItems
};
