# 10xSpotify - Enhanced Music Player

A powerful music player application that integrates with Spotify's official services, providing enhanced features and controls beyond the standard Spotify experience.

## Features

- Spotify authentication and API integration
- Advanced playback controls
- Device selection for playback
- Volume control
- Search functionality for tracks
- Access to user playlists
- Responsive design
- Enhanced UI with modern aesthetics

## Setup Instructions

1. Register your application with Spotify:
   - Go to the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
   - Create a new application
   - Note your Client ID
   - Add `http://localhost:5173` to your Redirect URIs

2. Install dependencies:
   ```bash
   npm install
   ```

3. Update the Spotify Client ID:
   - In `src/components/AuthSection.jsx`, replace `'YOUR_SPOTIFY_CLIENT_ID'` with your actual Spotify Client ID

4. Run the development server:
   ```bash
   npm run dev
   ```

5. The application will be available at `http://localhost:5173`

## How to Use

1. Click the "Login with Spotify" button
2. Authenticate with your Spotify account
3. Select your playback device
4. Search for tracks or browse your playlists
5. Control playback with the enhanced player controls

## Technologies Used

- React
- Spotify Web Playback SDK
- Spotify Web API
- Vite
- CSS3

## Important Notes

- This application requires a Spotify Premium account for playback functionality
- The application uses Spotify's official APIs and adheres to their terms of service
- For production use, ensure proper security measures for handling tokens