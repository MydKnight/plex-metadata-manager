const axios = require('axios');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '.env') });
console.log('Env file path:', path.resolve(__dirname, '.env'));

// Base URL and token from environment variables
const PLEX_SERVER_URL = process.env.PLEX_SERVER_URL;
const PLEX_TOKEN = process.env.PLEX_TOKEN;

console.log('PLEX_SERVER_URL:', PLEX_SERVER_URL);
console.log('PLEX_TOKEN:', PLEX_TOKEN);

// Create axios instance for Plex API
const plexApi = axios.create({
  baseURL: PLEX_SERVER_URL,
  params: { 'X-Plex-Token': PLEX_TOKEN },
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
    'X-Plex-Client-Identifier': 'PlexMetadataManager'
  }
});

async function testPlexConnection() {
  try {
    console.log('Testing Plex connection...');
    
    // Test the connection to Plex API
    const response = await plexApi.get('/api/resources', {
      params: {
        includeHttps: 1,
        includeRelay: 1
      },
      headers: {
        'Accept': 'application/xml'
      }
    });
    
    console.log('Response status:', response.status);
    console.log('Response is XML, parsing...');
    
    // Parse XML response
    const parser = new (require('xml2js')).Parser({ 
      explicitArray: false, 
      mergeAttrs: true 
    });
    
    parser.parseString(response.data, (err, result) => {
      if (err) {
        console.error('Error parsing XML:', err);
        return;
      }
      
      console.log('Parsed XML data:', JSON.stringify(result, null, 2));
      
      // Check if there are any servers
      if (result && result.MediaContainer && result.MediaContainer.Device) {
        const devices = Array.isArray(result.MediaContainer.Device) 
          ? result.MediaContainer.Device 
          : [result.MediaContainer.Device];
          
        const servers = devices.filter(
          device => device.provides && device.provides.includes('server')
        );
        
        console.log('Found servers:', servers.length);
        
        if (servers.length > 0) {
          console.log('Server details:', JSON.stringify(servers[0], null, 2));
          
          // Get the first server's connection
          const connections = Array.isArray(servers[0].Connection) 
            ? servers[0].Connection 
            : [servers[0].Connection];
            
          console.log('Server connections:', connections.length);
          
          // Find the best connection (prefer local, then remote)
          const connection = connections.find(conn => conn.local === '1') || 
                           connections.find(conn => conn.relay !== '1') ||
                           connections[0];
                           
          console.log('Best connection:', connection);
          console.log('Server URL to use:', connection.uri);
        }
      } else {
        console.log('No servers found in response');
      }
    });
  } catch (error) {
    console.error('Error testing Plex connection:');
    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
      console.error('Response headers:', error.response.headers);
    } else if (error.request) {
      // The request was made but no response was received
      console.error('No response received:', error.request);
    } else {
      // Something happened in setting up the request that triggered an Error
      console.error('Error message:', error.message);
    }
    console.error('Error config:', error.config);
  }
}

testPlexConnection();
