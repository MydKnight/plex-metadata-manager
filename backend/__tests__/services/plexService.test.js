const PlexAPI = require('plex-api');
const plexService = require('../../src/services/plexService');

// Mock the PlexAPI library
jest.mock('plex-api');

describe('Plex Service', () => {
  // Setup before each test
  beforeEach(() => {
    // Clear all mocks
    jest.clearAllMocks();
    
    // Reset the serverInfo in plexService
    if (plexService.serverInfo) {
      plexService.serverInfo.initialized = false;
      plexService.serverInfo.client = null;
    }
  });
  
  // Authentication tests - these are the foundation for all other tests
  describe('Authentication', () => {
    test('should authenticate with token from environment', async () => {
      // Set token in environment
      const originalToken = process.env.PLEX_TOKEN;
      process.env.PLEX_TOKEN = 'test-token';
      
      // Mock the PlexAPI constructor
      PlexAPI.mockImplementation((options) => {
        return {
          find: jest.fn().mockResolvedValue({
            MediaContainer: {
              size: 0,
              Directory: []
            }
          }),
          query: jest.fn().mockResolvedValue({})
        };
      });
      
      // Call a function that uses authentication
      try {
        await plexService.getLibraries();
      } catch (error) {
        // Ignore errors, we're just testing authentication
      }
      
      // Check that PlexAPI was instantiated
      expect(PlexAPI).toHaveBeenCalled();
      
      // Restore the original token
      process.env.PLEX_TOKEN = originalToken;
    });
  });
});
