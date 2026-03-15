# CLAUDE.md

This file provides guidance to Claude Code when working with this repository.

## Project Overview

Plex Metadata Manager is a full-stack web app for browsing and editing Plex library metadata. Node.js/Express backend wraps the Plex API; React + Material UI frontend provides the browsing and editing UI.

**Status: Retired.** This project is public for portfolio purposes and is not actively developed. Do not add features or refactor without explicit instruction — the value is in demonstrating the architecture, not in extending it.

## Architecture

```
backend/
  src/
    index.js                 # Express app, middleware, route mounting
    routes/plexRoutes.js     # Route definitions
    controllers/plexController.js  # Request/response handlers
    services/plexService.js  # All Plex API logic (auth, library queries, metadata updates)
  __tests__/
    services/                # Jest unit tests for plexService (nock mocks)
    mocks/                   # Shared mock data
    setup.js                 # Jest global setup

frontend/
  src/
    App.js                   # Root component, React Router setup
    components/
      LibraryList.js         # Lists all Plex libraries
      LibraryItems.js        # Items within a selected library
      ItemDetails.js         # Metadata detail + edit form
      Sidebar.js / Header.js
    services/                # Axios API client for backend calls
```

## Tech Stack

- **Backend:** Node.js + Express, `plex-api` npm package, `xml2js` for XML parsing, dotenv
- **Frontend:** React, React Router, Material UI, Axios
- **Testing:** Jest + supertest (integration) + nock (HTTP mocking for Plex API calls)

## Plex API Notes

- Auth: supports both `PLEX_TOKEN` (env var) and username/password flow
- Remote access: set `PLEX_SERVER_URL=https://plex.tv` — the service auto-discovers the user's server via plex.tv
- Direct access: set `PLEX_SERVER_URL=http://server-ip:32400`
- Plex returns XML for some endpoints — `xml2js` handles parsing
- `plexService.js.bak` exists in services/ — old version kept during a refactor, safe to delete

## Environment Variables

All in `backend/.env` (gitignored). See README for values. Required: `PLEX_TOKEN` or `PLEX_USERNAME` + `PLEX_PASSWORD`, plus `PLEX_SERVER_URL`.

## Known Gaps

- No `.env.example` file — env vars documented in README only
- `plexService.js.bak` is dead code
- Frontend has no tests
- Project is retired — gaps are documented, not action items
