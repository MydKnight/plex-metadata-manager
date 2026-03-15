# Plex Metadata Manager

A web application for browsing and editing metadata across Plex media libraries, built on the Plex API.

## Current Status

**Retired — functional but no longer actively maintained.** Built as a learning project for Plex API integration and full-stack Node.js + React development. The core library browsing and metadata editing flows work; the project has been set aside rather than extended.

| Component | Status |
|---|---|
| Plex authentication (token + username/password) | ✅ Working |
| Library listing and browsing | ✅ Working |
| Item detail view and metadata editing | ✅ Working |
| Backend API (Express + plex-api) | ✅ Working |
| Frontend (React + Material UI) | ✅ Working |
| Test suite (Jest + supertest + nock) | ✅ Working |

## What It Does

Connects to a Plex server (local or remote via plex.tv) and provides a web UI for browsing libraries and editing item metadata. Useful for bulk metadata management tasks that are cumbersome through the standard Plex interface.

- Browse all movie libraries on a Plex server
- View and edit metadata for individual items
- Supports both direct server access and remote access via plex.tv shared libraries
- Handles Plex token auth and username/password auth flows

## Tech Stack

| Layer | Choice |
|---|---|
| Backend | Node.js + Express |
| Frontend | React + Material UI |
| Plex integration | `plex-api` npm package + direct XML/REST API calls |
| Testing | Jest + supertest + nock (mocked Plex API) |

## Setup

### Prerequisites

- Node.js v14+
- A Plex server with remote access enabled
- Plex authentication token (see below)

### Install

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### Configure

Create `backend/.env`:

```env
# Remote access via plex.tv (recommended)
PLEX_SERVER_URL=https://plex.tv
PLEX_TOKEN=your-plex-token

# Or direct server access (same network)
# PLEX_SERVER_URL=http://your-plex-server:32400
# PLEX_TOKEN=your-plex-token

PORT=3001
NODE_ENV=development
```

### Run

```bash
# Backend (from /backend)
npm run dev

# Frontend (from /frontend)
npm start
```

App available at `http://localhost:3000`. Backend API at `http://localhost:3001`.

### Get Your Plex Token

1. Log in to Plex in a browser
2. Open DevTools (F12) → Network tab
3. Refresh the page
4. Find any request with `X-Plex-Token=` in the URL
5. Copy the token value

### Run Tests

```bash
cd backend
npm test
```

## Project Structure

```
backend/
  src/
    index.js                 # Express app entry point
    routes/plexRoutes.js     # API route definitions
    controllers/             # Request handlers
    services/plexService.js  # Plex API integration layer
  __tests__/                 # Jest tests with nock mocks
frontend/
  src/
    App.js
    components/
      LibraryList.js         # Library browser
      LibraryItems.js        # Items within a library
      ItemDetails.js         # Metadata detail + edit view
      Sidebar.js
      Header.js
    services/                # Frontend API client
```
