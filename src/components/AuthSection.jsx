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
        
        // Call our backend API to exchange the code for a token
        fetch('/api/spotify-token', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            code,
            codeVerifier
          })
        })
        .then(response => response.json())
        .then(data => {
          if (data.access_token) {
            // Get user profile
            fetch('https://api.spotify.com/v1/me', {
              headers: {
                'Authorization': `Bearer ${data.access_token}`
              }
            })
            .then(response => response.json())
            .then(userData => {
              onLogin(data.access_token, userData);
              // Clean up
              const cleanUrl = window.location.origin + window.location.pathname;
              window.history.replaceState({}, document.title, cleanUrl);
              localStorage.removeItem('spotify_auth_state');
              localStorage.removeItem('spotify_code_verifier');
            })
            .catch(error => {
              console.error('Error fetching user data:', error);
            });
          } else {
            console.error('Token exchange failed:', data);
          }
        })
        .catch(error => {
          console.error('Error exchanging code for token:', error);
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