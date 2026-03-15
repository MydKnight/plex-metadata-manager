const PlexAPI = require('plex-api');
const xml2js = require('xml2js');

// Base URL and credentials from environment variables
const PLEX_SERVER_URL = process.env.PLEX_SERVER_URL || 'https://plex.tv';
const PLEX_TOKEN = process.env.PLEX_TOKEN || '';
const PLEX_USERNAME = process.env.PLEX_USERNAME || '';
const PLEX_PASSWORD = process.env.PLEX_PASSWORD || '';

// Check if we have credentials
if (!PLEX_USERNAME || !PLEX_PASSWORD) {
  console.warn('Warning: PLEX_USERNAME or PLEX_PASSWORD is not set in environment variables');
}

// Client identifier for Plex API
const CLIENT_IDENTIFIER = 'PlexMetadataManager';

// Store server information
let serverInfo = {
  serverUrl: null,
  serverId: null,
  initialized: false,
  client: null
};

// Parse XML response to JSON if needed
const parseXml = async (xml) => {
  const parser = new xml2js.Parser({ explicitArray: false, mergeAttrs: true });
  return new Promise((resolve, reject) => {
    parser.parseString(xml, (err, result) => {
      if (err) reject(err);
      else resolve(result);
    });
  });
};

// Function to authenticate with Plex and get an auth token
const authenticateWithPlex = async () => {
  try {
    console.log('Authenticating with Plex...');
    
    // Check if we have a token in the environment
    if (PLEX_TOKEN) {
      console.log('Using token from environment variables');
      return PLEX_TOKEN;
    }
    
    // Otherwise, sign in with username and password
    if (!PLEX_USERNAME || !PLEX_PASSWORD) {
      throw new Error('Plex username and password are required for authentication');
    }
    
    // Create a temporary PlexAPI client for authentication
    const authClient = new PlexAPI({
      hostname: 'plex.tv',
      username: PLEX_USERNAME,
      password: PLEX_PASSWORD,
      options: {
        identifier: CLIENT_IDENTIFIER,
        product: 'Plex Metadata Manager',
        version: '1.0.0',
        deviceName: 'Node.js',
        platform: 'Node.js'
      }
    });
    
    // Get the auth token
    const authToken = await new Promise((resolve, reject) => {
      authClient.authenticator.authenticate((err, token) => {
        if (err) reject(err);
        else resolve(token);
      });
    });
    
    if (!authToken) {
      throw new Error('Failed to get auth token from Plex');
    }
    
    console.log('Successfully authenticated with Plex');
    return authToken;
  } catch (error) {
    console.error("Error authenticating with Plex: " + error.message);
    throw error;
  }
};

// Initialize server info - get shared server details
const initializeServerInfo = async () => {
  if (serverInfo.initialized) {
    return serverInfo;
  }

  try {
    // Get auth token from Plex
    let authToken;
    try {
      authToken = await authenticateWithPlex();
      console.log('Successfully obtained auth token');
    } catch (authError) {
      console.error("Error authenticating with Plex: " + authError.message);
      
      // If we can't authenticate, throw the error
      throw authError;
    }

    // If we're using plex.tv, we need to get the shared server info
    if (PLEX_SERVER_URL.includes('plex.tv')) {
      try {
        // Create a temporary PlexAPI client for getting resources
        const resourceClient = new PlexAPI({
          hostname: 'plex.tv',
          token: authToken,
          timeout: 30000, // Increase timeout to 30 seconds
          options: {
            identifier: CLIENT_IDENTIFIER,
            product: 'Plex Metadata Manager',
            version: '1.0.0',
            deviceName: 'Node.js',
            platform: 'Node.js'
          }
        });
        
        console.log('Fetching resources from Plex.tv...');
        
        // Get the user's shared servers
        const resources = await resourceClient.find('/resources', { includeHttps: 1, includeRelay: 1 });
        
        console.log('Received resources response from Plex');
        
        if (!resources || !resources.MediaContainer || !resources.MediaContainer.Device) {
          throw new Error('No devices found in Plex response');
        }
        
        // Ensure Device is an array
        const devices = Array.isArray(resources.MediaContainer.Device) 
          ? resources.MediaContainer.Device 
          : [resources.MediaContainer.Device];
        
        console.log(`Found ${devices.length} devices in Plex response`);
        
        // Find servers (devices that provide "server")
        const servers = devices.filter(device => 
          device.provides && device.provides.includes('server')
        );
        
        console.log(`Found ${servers.length} servers in Plex response`);
        
        if (servers.length === 0) {
          throw new Error('No Plex server found in your shared resources');
        }
        
        // Find your owned server or use the first one
        const server = servers.find(s => s.owned === '1') || servers[0];
        console.log(`Found Plex server: ${server.name} (${server.clientIdentifier})`);
        
        // Get the server's connections
        const connections = Array.isArray(server.Connection) 
          ? server.Connection 
          : [server.Connection];
        
        console.log(`Server has ${connections.length} connections`);
        
        // Log all connections for debugging
        connections.forEach((conn, index) => {
          console.log(`Connection ${index + 1}: ${conn.uri} (local: ${conn.local}, relay: ${conn.relay})`);
        });
        
        // Try to connect to each connection until one works
        let client = null;
        let connection = null;
        
        // First try local connections
        for (const conn of connections) {
          if (conn.local === '1') {
            try {
              const url = new URL(conn.uri);
              const hostname = url.hostname;
              const port = url.port || (url.protocol === 'https:' ? 443 : 80);
              const protocol = url.protocol.replace(':', '');
              
              console.log(`Trying local connection: ${hostname}:${port} (${protocol})`);
              
              const tempClient = new PlexAPI({
                hostname: hostname,
                port: port,
                https: protocol === 'https',
                token: authToken,
                timeout: 10000, // 10 second timeout for connection test
                options: {
                  identifier: CLIENT_IDENTIFIER,
                  product: 'Plex Metadata Manager',
                  version: '1.0.0',
                  deviceName: 'Node.js',
                  platform: 'Node.js'
                }
              });
              
              // Test the connection
              await tempClient.query('/');
              
              // If we get here, the connection works
              client = tempClient;
              connection = conn;
              console.log(`Successfully connected to local Plex server: ${hostname}:${port}`);
              break;
            } catch (connError) {
              console.log(`Failed to connect to local server: ${connError.message}`);
              // Continue to the next connection
            }
          }
        }
        
        // If local connections failed, try remote connections
        if (!client) {
          for (const conn of connections) {
            if (conn.local === '0' && conn.relay !== '1') {
              try {
                const url = new URL(conn.uri);
                const hostname = url.hostname;
                const port = url.port || (url.protocol === 'https:' ? 443 : 80);
                const protocol = url.protocol.replace(':', '');
                
                console.log(`Trying remote connection: ${hostname}:${port} (${protocol})`);
                
                const tempClient = new PlexAPI({
                  hostname: hostname,
                  port: port,
                  https: protocol === 'https',
                  token: authToken,
                  timeout: 15000, // 15 second timeout for remote connections
                  options: {
                    identifier: CLIENT_IDENTIFIER,
                    product: 'Plex Metadata Manager',
                    version: '1.0.0',
                    deviceName: 'Node.js',
                    platform: 'Node.js'
                  }
                });
                
                // Test the connection
                await tempClient.query('/');
                
                // If we get here, the connection works
                client = tempClient;
                connection = conn;
                console.log(`Successfully connected to remote Plex server: ${hostname}:${port}`);
                break;
              } catch (connError) {
                console.log(`Failed to connect to remote server: ${connError.message}`);
                // Continue to the next connection
              }
            }
          }
        }
        
        // If all else fails, try relay connections
        if (!client) {
          for (const conn of connections) {
            if (conn.relay === '1') {
              try {
                const url = new URL(conn.uri);
                const hostname = url.hostname;
                const port = url.port || (url.protocol === 'https:' ? 443 : 80);
                const protocol = url.protocol.replace(':', '');
                
                console.log(`Trying relay connection: ${hostname}:${port} (${protocol})`);
                
                const tempClient = new PlexAPI({
                  hostname: hostname,
                  port: port,
                  https: protocol === 'https',
                  token: authToken,
                  timeout: 20000, // 20 second timeout for relay connections
                  options: {
                    identifier: CLIENT_IDENTIFIER,
                    product: 'Plex Metadata Manager',
                    version: '1.0.0',
                    deviceName: 'Node.js',
                    platform: 'Node.js'
                  }
                });
                
                // Test the connection
                await tempClient.query('/');
                
                // If we get here, the connection works
                client = tempClient;
                connection = conn;
                console.log(`Successfully connected to relay Plex server: ${hostname}:${port}`);
                break;
              } catch (connError) {
                console.log(`Failed to connect to relay server: ${connError.message}`);
                // Continue to the next connection
              }
            }
          }
        }
        
        // If we still don't have a client, try the first connection as a last resort
        if (!client && connections.length > 0) {
          try {
            connection = connections[0];
            const url = new URL(connection.uri);
            const hostname = url.hostname;
            const port = url.port || (url.protocol === 'https:' ? 443 : 80);
            const protocol = url.protocol.replace(':', '');
            
            console.log(`Trying first available connection as last resort: ${hostname}:${port} (${protocol})`);
            
            client = new PlexAPI({
              hostname: hostname,
              port: port,
              https: protocol === 'https',
              token: authToken,
              timeout: 30000, // 30 second timeout as last resort
              options: {
                identifier: CLIENT_IDENTIFIER,
                product: 'Plex Metadata Manager',
                version: '1.0.0',
                deviceName: 'Node.js',
                platform: 'Node.js'
              }
            });
            
            // Test the connection
            await client.query('/');
          } catch (connError) {
            console.error(`Failed to connect to any server: ${connError.message}`);
            throw new Error('Could not connect to any Plex server');
          }
        }
        
        if (!client || !connection) {
          throw new Error('Could not connect to any Plex server');
        }
        
        // Store server info
        serverInfo.serverUrl = connection.uri;
        serverInfo.serverId = server.clientIdentifier;
        serverInfo.authToken = authToken;
        serverInfo.client = client;
        serverInfo.initialized = true;
        
        console.log(`Using Plex server: ${serverInfo.serverUrl}`);
      } catch (error) {
        console.error('Error connecting to Plex.tv:', error.message);
        throw error;
      }
    } else {
      // If we're using a direct URL, just use that
      try {
        // Parse the server URL to get hostname and port
        const url = new URL(PLEX_SERVER_URL);
        const hostname = url.hostname;
        const port = url.port || (url.protocol === 'https:' ? 443 : 80);
        const protocol = url.protocol.replace(':', '');
        
        console.log(`Using direct Plex server: ${hostname}:${port} (${protocol})`);
        
        // Create the PlexAPI client
        const client = new PlexAPI({
          hostname: hostname,
          port: port,
          https: protocol === 'https',
          token: authToken,
          timeout: 30000, // Increase timeout to 30 seconds
          options: {
            identifier: CLIENT_IDENTIFIER,
            product: 'Plex Metadata Manager',
            version: '1.0.0',
            deviceName: 'Node.js',
            platform: 'Node.js'
          }
        });
        
        // Test the connection
        try {
          console.log(`Testing connection to ${hostname}:${port}...`);
          await client.query('/');
          console.log(`Successfully connected to Plex server: ${hostname}:${port}`);
        } catch (connError) {
          console.error(`Failed to connect to Plex server: ${connError.message}`);
          throw new Error(`Could not connect to Plex server at ${hostname}:${port}: ${connError.message}`);
        }
        
        // Store server info
        serverInfo.serverUrl = PLEX_SERVER_URL;
        serverInfo.authToken = authToken;
        serverInfo.client = client;
        serverInfo.initialized = true;
      } catch (error) {
        console.error('Error connecting to direct Plex server:', error.message);
        throw error;
      }
    }
    
    return serverInfo;
  } catch (error) {
    console.error("Error initializing server info: " + error);
    throw error;
  }
};

// Create a function to get the full URL for a resource
const getFullUrl = (path) => {
  const token = serverInfo.authToken || PLEX_TOKEN;
  return `${serverInfo.serverUrl}${path}?X-Plex-Token=${token}`;
};

// Get all libraries
const getLibraries = async () => {
  try {
    // Initialize server info if not already done
    await initializeServerInfo();
    
    try {
      console.log('Fetching libraries from Plex server:', serverInfo.serverUrl);
      
      // Make the request to get libraries
      const result = await serverInfo.client.find('/library/sections');
      
      console.log('Received response from Plex server');
      
      if (!result || !result.MediaContainer || !result.MediaContainer.Directory) {
        return { libraries: [] };
      }
      
      // Convert to array if it's a single directory
      const directories = Array.isArray(result.MediaContainer.Directory) 
        ? result.MediaContainer.Directory 
        : [result.MediaContainer.Directory];
      
      // Filter to only include movie libraries
      const movieLibraries = directories.filter(dir => dir.type === 'movie');
      
      return {
        libraries: movieLibraries.map(lib => ({
          id: lib.key,
          title: lib.title,
          type: lib.type,
          agent: lib.agent,
          scanner: lib.scanner,
          language: lib.language,
          uuid: lib.uuid
        }))
      };
    } catch (error) {
      console.error('Error fetching libraries from Plex:', error.message);
      throw error;
    }
  } catch (error) {
    console.error("Error in getLibraries: " + error);
    throw error;
  }
};

// Get items from a specific library
const getLibraryItems = async (libraryId, options = {}) => {
  try {
    // Initialize server info if not already done
    await initializeServerInfo();
    
    const { sort = 'titleSort', filter = '', limit = 50, offset = 0 } = options;
    
    try {
      console.log(`Fetching library items for library ${libraryId} from Plex server`);
      
      // Build the query parameters
      const queryParams = {
        sort,
        'X-Plex-Container-Start': offset,
        'X-Plex-Container-Size': limit
      };
      
      if (filter) {
        queryParams.filter = filter;
      }
      
      // Make the request to get library items
      const result = await serverInfo.client.find(`/library/sections/${libraryId}/all`, queryParams);
      
      console.log('Received library items response from Plex server');
      
      if (!result || !result.MediaContainer) {
        return { 
          totalSize: 0,
          offset: parseInt(offset),
          limit: parseInt(limit),
          items: [] 
        };
      }
      
      const totalSize = result.MediaContainer.size ? parseInt(result.MediaContainer.size) : 0;
      
      // Handle case where no items are found
      if (!result.MediaContainer.Metadata) {
        return { 
          totalSize,
          offset: parseInt(offset),
          limit: parseInt(limit),
          items: [] 
        };
      }
      
      // Convert to array if it's a single item
      const items = Array.isArray(result.MediaContainer.Metadata) 
        ? result.MediaContainer.Metadata 
        : [result.MediaContainer.Metadata];
      
      return {
        totalSize,
        offset: parseInt(offset),
        limit: parseInt(limit),
        items: items.map(item => ({
          id: item.ratingKey,
          title: item.title,
          year: item.year,
          thumb: item.thumb ? getFullUrl(item.thumb) : null,
          summary: item.summary,
          addedAt: new Date(parseInt(item.addedAt) * 1000).toISOString(),
          updatedAt: new Date(parseInt(item.updatedAt) * 1000).toISOString(),
          type: item.type
        }))
      };
    } catch (error) {
      console.error(`Error fetching library items from Plex:`, error.message);
      throw error;
    }
  } catch (error) {
    console.error(`Error in getLibraryItems for library ${libraryId}:`, error);
    throw error;
  }
};

// Get a specific item's details
const getItemDetails = async (itemId) => {
  try {
    // Initialize server info if not already done
    await initializeServerInfo();
    
    try {
      console.log(`Fetching item details for item ${itemId} from Plex server`);
      
      // Make the request to get item details
      const result = await serverInfo.client.find(`/library/metadata/${itemId}`);
      
      console.log('Received item details response from Plex server');
      
      if (!result || !result.MediaContainer || !result.MediaContainer.Metadata) {
        throw new Error(`No metadata found for item ${itemId}`);
      }
      
      // Get the item (could be an array or a single object)
      const metadata = result.MediaContainer.Metadata;
      const item = Array.isArray(metadata) ? metadata[0] : metadata;
      
      // Get additional metadata
      let genres = [];
      let actors = [];
      let director = null;
      let studio = null;
      
      if (item.Genre) {
        if (Array.isArray(item.Genre)) {
          genres = item.Genre.map(g => g.tag);
        } else {
          genres = [item.Genre.tag];
        }
      }
      
      if (item.Role) {
        if (Array.isArray(item.Role)) {
          actors = item.Role.map(r => ({
            name: r.tag,
            role: r.role || '',
            thumb: r.thumb ? getFullUrl(r.thumb) : null
          }));
        } else {
          actors = [{
            name: item.Role.tag,
            role: item.Role.role || '',
            thumb: item.Role.thumb ? getFullUrl(item.Role.thumb) : null
          }];
        }
      }
      
      if (item.Director) {
        director = Array.isArray(item.Director) ? item.Director[0].tag : item.Director.tag;
      }
      
      if (item.studio) {
        studio = item.studio;
      }
      
      return {
        id: item.ratingKey,
        title: item.title,
        originalTitle: item.originalTitle,
        year: item.year,
        summary: item.summary,
        tagline: item.tagline,
        thumb: item.thumb ? getFullUrl(item.thumb) : null,
        art: item.art ? getFullUrl(item.art) : null,
        duration: item.duration ? parseInt(item.duration) : null,
        contentRating: item.contentRating,
        rating: item.rating,
        studio,
        genres,
        director,
        actors,
        addedAt: item.addedAt ? new Date(parseInt(item.addedAt) * 1000).toISOString() : null,
        updatedAt: item.updatedAt ? new Date(parseInt(item.updatedAt) * 1000).toISOString() : null
      };
    } catch (error) {
      console.error(`Error fetching item details from Plex:`, error.message);
      throw error;
    }
  } catch (error) {
    console.error(`Error in getItemDetails for item ${itemId}:`, error);
    throw error;
  }
};

// Lock an item to prevent agent updates
const lockItem = async (itemId) => {
  try {
    // Initialize server info if not already done
    await initializeServerInfo();
    
    try {
      console.log(`Locking item ${itemId} to prevent agent updates`);
      
      // Use the PlexAPI client to update the item with locked fields
      await serverInfo.client.putQuery(`/library/metadata/${itemId}`, {
        'title.locked': 1
      });
      
      console.log(`Locked item ${itemId} to prevent agent updates`);
      
      return true;
    } catch (error) {
      console.error(`Error locking item ${itemId}:`, error.message);
      throw error;
    }
  } catch (error) {
    console.error(`Error in lockItem for item ${itemId}:`, error);
    throw error;
  }
};

// Unlock an item to allow agent updates
const unlockItem = async (itemId) => {
  try {
    // Initialize server info if not already done
    await initializeServerInfo();
    
    try {
      console.log(`Unlocking item ${itemId} to allow agent updates`);
      
      // Use the PlexAPI client to update the item with unlocked fields
      await serverInfo.client.putQuery(`/library/metadata/${itemId}`, {
        'title.locked': 0
      });
      
      console.log(`Unlocked item ${itemId} to allow agent updates`);
      
      return true;
    } catch (error) {
      console.error(`Error unlocking item ${itemId}:`, error.message);
      throw error;
    }
  } catch (error) {
    console.error(`Error in unlockItem for item ${itemId}:`, error);
    throw error;
  }
};

// Update metadata for a specific item
const updateItemMetadata = async (itemId, metadata) => {
  try {
    // Initialize server info if not already done
    await initializeServerInfo();
    
    try {
      console.log(`Updating metadata for item ${itemId}`);
      
      // First unlock the item to ensure we can update it
      await unlockItem(itemId);
      
      // Build the query parameters
      const queryParams = {
        'type': 1 // 1 for movies
      };
      
      // Add metadata fields to query parameters
      if (metadata.title) {
        queryParams['title.value'] = metadata.title;
        queryParams['title.locked'] = 1;
      }
      
      if (metadata.summary) {
        queryParams['summary.value'] = metadata.summary;
        queryParams['summary.locked'] = 1;
      }
      
      if (metadata.year) {
        queryParams['year.value'] = metadata.year;
        queryParams['year.locked'] = 1;
      }
      
      if (metadata.tagline) {
        queryParams['tagline.value'] = metadata.tagline;
        queryParams['tagline.locked'] = 1;
      }
      
      if (metadata.contentRating) {
        queryParams['contentRating.value'] = metadata.contentRating;
        queryParams['contentRating.locked'] = 1;
      }
      
      if (metadata.studio) {
        queryParams['studio.value'] = metadata.studio;
        queryParams['studio.locked'] = 1;
      }
      
      // Use the PlexAPI client to update the item
      await serverInfo.client.putQuery(`/library/metadata/${itemId}`, queryParams);
      
      // Lock the item to prevent agent updates
      await lockItem(itemId);
      
      // Get the updated item details
      return await getItemDetails(itemId);
    } catch (error) {
      console.error(`Error updating metadata for item ${itemId}:`, error.message);
      throw error;
    }
  } catch (error) {
    console.error(`Error in updateItemMetadata for item ${itemId}:`, error);
    throw error;
  }
};

// Search for items
const searchItems = async (query, libraryId = null) => {
  try {
    // Initialize server info if not already done
    await initializeServerInfo();
    
    try {
      console.log(`Searching for "${query}" in library ${libraryId || 'all'}`);
      
      let endpoint;
      const queryParams = { query };
      
      // If libraryId is provided, search only in that library
      if (libraryId) {
        endpoint = `/library/sections/${libraryId}/search`;
      } else {
        endpoint = '/library/search';
      }
      
      // Make the request to search for items
      const result = await serverInfo.client.find(endpoint, queryParams);
      
      console.log('Received search results from Plex server');
      
      if (!result || !result.MediaContainer || !result.MediaContainer.Metadata) {
        return { items: [] };
      }
      
      // Convert to array if it's a single item
      const items = Array.isArray(result.MediaContainer.Metadata) 
        ? result.MediaContainer.Metadata 
        : [result.MediaContainer.Metadata];
      
      return {
        items: items.map(item => ({
          id: item.ratingKey,
          title: item.title,
          year: item.year,
          type: item.type,
          thumb: item.thumb ? getFullUrl(item.thumb) : null,
          summary: item.summary
        }))
      };
    } catch (error) {
      console.error(`Error fetching search results from Plex:`, error.message);
      throw error;
    }
  } catch (error) {
    console.error(`Error in searchItems with query "${query}":`, error);
    throw error;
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
