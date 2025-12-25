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

    // Using Authorization Code flow with PKCE
    const codeVerifier = generateRandomString(128);
    localStorage.setItem('spotify_code_verifier', codeVerifier);
    
    const codeChallenge = btoa(String.fromCharCode(...new Uint8Array(
      new TextEncoder().encode(codeVerifier)
    )))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=/g, '');

    const url = `https://accounts.spotify.com/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${scopes}&response_type=code&state=${state}&code_challenge_method=S256&code_challenge=${codeChallenge}`;
    window.location.href = url;
  };

  // Check for authorization code in URL after redirect
  useEffect(() => {
    // Check for code in URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    const state = urlParams.get('state');
    
    if (code && state) {
      // Verify state parameter
      const storedState = localStorage.getItem('spotify_auth_state');
      
      if (state === storedState) {
        // Exchange authorization code for access token
        const codeVerifier = localStorage.getItem('spotify_code_verifier');
        
        // For frontend-only app, we need to use a proxy or backend service
        // This is a limitation of the frontend-only approach
        console.log('Authorization code received:', code);
        alert('Authorization code received. In a full implementation, this would be exchanged for an access token on a backend server. For this demo, please implement a backend service to complete the OAuth flow.');
        
        // Clean up
        window.history.replaceState({}, document.title, window.location.pathname);
        localStorage.removeItem('spotify_auth_state');
        localStorage.removeItem('spotify_code_verifier');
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