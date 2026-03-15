/**
 * Jest setup file
 */

// Set up environment variables for testing
process.env.PLEX_SERVER_URL = 'http://localhost:32400';
process.env.PLEX_TOKEN = 'test-token';
process.env.PLEX_USERNAME = 'test-user';
process.env.PLEX_PASSWORD = 'test-password';

// Mock console methods to reduce noise in test output
global.console = {
  ...console,
  log: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn()
};

// Reset mocks before each test
beforeEach(() => {
  jest.clearAllMocks();
});
