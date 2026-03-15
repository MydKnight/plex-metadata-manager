/**
 * Simple script to run the Plex API tests
 * 
 * Usage:
 *   node test-plex-api.js                  - Run all tests
 *   node test-plex-api.js Libraries        - Run only the Libraries tests
 *   node test-plex-api.js "Item Details"   - Run only the Item Details tests
 */

const { execSync } = require('child_process');

// Get the test name from command line arguments
const testName = process.argv[2];

// Build the Jest command
let command = 'npx jest';

// If a test name is provided, add it to the command
if (testName) {
  command += ` -t "${testName}"`;
}

// Add the path to the test file
command += ' __tests__/services/plexService.test.js';

// Add options for better output
command += ' --verbose';

console.log(`Running command: ${command}`);

try {
  // Execute the Jest command
  execSync(command, { stdio: 'inherit' });
} catch (error) {
  // Jest will exit with a non-zero code if tests fail, but we don't want to show an error
  process.exit(1);
}
