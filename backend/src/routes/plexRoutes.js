const express = require('express');
const asyncHandler = require('express-async-handler');
const plexController = require('../controllers/plexController');

const router = express.Router();

// Get all libraries
router.get('/libraries', asyncHandler(plexController.getLibraries));

// Get items from a specific library
router.get('/libraries/:libraryId/items', asyncHandler(plexController.getLibraryItems));

// Get a specific item's details
router.get('/items/:itemId', asyncHandler(plexController.getItemDetails));

// Lock an item to prevent agent updates
router.put('/items/:itemId/lock', asyncHandler(plexController.lockItem));

// Unlock an item to allow agent updates
router.put('/items/:itemId/unlock', asyncHandler(plexController.unlockItem));

// Update metadata for a specific item
router.put('/items/:itemId/metadata', asyncHandler(plexController.updateItemMetadata));

// Search for items
router.get('/search', asyncHandler(plexController.searchItems));

module.exports = router;
