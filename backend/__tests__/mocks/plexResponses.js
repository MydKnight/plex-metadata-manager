/**
 * Mock responses for Plex API tests
 */

// Empty response (no items)
const emptyResponse = {
  MediaContainer: {
    size: 0
  }
};

// Resources response (for server initialization)
const resourcesResponse = {
  MediaContainer: {
    size: 1,
    Device: [
      {
        name: 'Test Plex Server',
        clientIdentifier: 'test-server-id',
        provides: 'server',
        owned: '1',
        Connection: [
          {
            uri: 'http://localhost:32400',
            local: '1',
            relay: '0'
          },
          {
            uri: 'https://test-server.plex.direct:32400',
            local: '0',
            relay: '0'
          }
        ]
      }
    ]
  }
};

// Libraries response
const librariesResponse = {
  MediaContainer: {
    size: 1,
    Directory: [
      {
        key: '1',
        title: 'Movies',
        type: 'movie',
        agent: 'com.plexapp.agents.imdb',
        scanner: 'Plex Movie Scanner',
        language: 'en',
        uuid: 'test-library-uuid'
      }
    ]
  }
};

// Library items response
const libraryItemsResponse = {
  MediaContainer: {
    size: 2,
    Metadata: [
      {
        ratingKey: '101',
        title: 'Test Movie 1',
        year: '2020',
        thumb: '/library/metadata/101/thumb/1234567890',
        summary: 'This is a test movie summary.',
        addedAt: '1609459200',
        updatedAt: '1609459200',
        type: 'movie'
      },
      {
        ratingKey: '102',
        title: 'Test Movie 2',
        year: '2021',
        thumb: '/library/metadata/102/thumb/0987654321',
        summary: 'This is another test movie summary.',
        addedAt: '1609545600',
        updatedAt: '1609545600',
        type: 'movie'
      }
    ]
  }
};

// Item details response
const itemDetailsResponse = {
  MediaContainer: {
    size: 1,
    Metadata: [
      {
        ratingKey: '101',
        title: 'Test Movie 1',
        originalTitle: 'Original Test Movie 1',
        year: '2020',
        summary: 'This is a test movie summary.',
        tagline: 'A test movie tagline',
        thumb: '/library/metadata/101/thumb/1234567890',
        art: '/library/metadata/101/art/1234567890',
        duration: '7200000',
        contentRating: 'PG-13',
        rating: '8.5',
        studio: 'Test Studio',
        Genre: [
          { tag: 'Action' },
          { tag: 'Adventure' }
        ],
        Director: { tag: 'Test Director' },
        Role: [
          {
            tag: 'Test Actor 1',
            role: 'Character 1',
            thumb: '/library/metadata/101/actor/1234567890'
          },
          {
            tag: 'Test Actor 2',
            role: 'Character 2',
            thumb: '/library/metadata/101/actor/0987654321'
          }
        ],
        addedAt: '1609459200',
        updatedAt: '1609459200'
      }
    ]
  }
};

// Search results response
const searchResultsResponse = {
  MediaContainer: {
    size: 2,
    Metadata: [
      {
        ratingKey: '101',
        title: 'Test Movie 1',
        year: '2020',
        thumb: '/library/metadata/101/thumb/1234567890',
        summary: 'This is a test movie summary.',
        type: 'movie'
      },
      {
        ratingKey: '102',
        title: 'Test Movie 2',
        year: '2021',
        thumb: '/library/metadata/102/thumb/0987654321',
        summary: 'This is another test movie summary.',
        type: 'movie'
      }
    ]
  }
};

module.exports = {
  emptyResponse,
  resourcesResponse,
  librariesResponse,
  libraryItemsResponse,
  itemDetailsResponse,
  searchResultsResponse
};
