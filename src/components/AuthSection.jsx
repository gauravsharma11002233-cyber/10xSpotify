import { useEffect } from 'react';
import './AuthSection.css'

const AuthSection = ({ onLogin }) => {
  // Spotify API configuration
  const clientId = 'a43cd3a475f44520a98f9752b3eee688'; // Your actual client ID
  const redirectUri = process.env.REACT_APP_REDIRECT_URI || 'https://10x-spotify.vercel.app'; // Production URL for Vercel deployment
  const scopes = [
    'user-read-private',
    'user-read-email',
    'user-modify-playback-state',
    'user-read-playback-state',
    'user-read-currently-playing',
    'user-read-recently-played',
    'user-top-read',
    'streaming',
    'playlist-read-private',
    'playlist-read-collaborative'
  ].join('%20');

  // Generate a random state parameter for security
  const generateRandomString = (length) => {
    let text = '';
    const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    for (let i = 0; i < length; i++) {
      text += possible.charAt(Math.floor(Math.random() * possible.length));
    }
    return text;
  };

  const handleSpotifyLogin = () => {
    const state = generateRandomString(16);
    localStorage.setItem('spotify_auth_state', state);

    const url = `https://accounts.spotify.com/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${scopes}&response_type=token&state=${state}`;
    window.location.href = url;
  };

  // Check for token in URL fragment after redirect
  useEffect(() => {
    const hash = window.location.hash.substring(1);
    if (hash) {
      const params = new URLSearchParams(hash);
      const accessToken = params.get('access_token');
      const state = params.get('state');
      const storedState = localStorage.getItem('spotify_auth_state');

      if (accessToken && state === storedState) {
        // Get user profile
        fetch('https://api.spotify.com/v1/me', {
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        })
        .then(response => response.json())
        .then(userData => {
          onLogin(accessToken, userData);
          // Clean up URL fragment
          window.location.hash = '';
          localStorage.removeItem('spotify_auth_state');
        })
        .catch(error => {
          console.error('Error fetching user data:', error);
        });
      }
    }
  }, [onLogin]);

  return (
    <div className="auth-container">
      <div className="auth-content">
        <h1>10xSpotify</h1>
        <p>A powerful music player with enhanced features</p>
        <button onClick={handleSpotifyLogin} className="spotify-login-btn">
          <span className="spotify-logo-text">Spotify</span>
          Login with Spotify
        </button>
        <div className="features-list">
          <h2>Enhanced Features:</h2>
          <ul>
            <li>Advanced playback controls</li>
            <li>Smart playlist recommendations</li>
            <li>Audio visualization</li>
            <li>Cross-platform synchronization</li>
            <li>Offline mode</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AuthSection;