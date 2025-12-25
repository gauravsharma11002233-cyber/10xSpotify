import { useState, useEffect } from 'react'
import SpotifyPlayer from './components/SpotifyPlayer'
import AuthSection from './components/AuthSection'
import './App.css'

function App() {
  const [accessToken, setAccessToken] = useState(null)
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [playlists, setPlaylists] = useState([])
  const [recentlyPlayed, setRecentlyPlayed] = useState([])
  const [topTracks, setTopTracks] = useState([])
  const [topArtists, setTopArtists] = useState([])
  const [devices, setDevices] = useState([])
  const [currentlyPlaying, setCurrentlyPlaying] = useState(null)

  // Check for existing access token in localStorage
  useEffect(() => {
    const token = localStorage.getItem('spotify_access_token')
    const storedUser = localStorage.getItem('spotify_user')
    
    if (token) {
      setAccessToken(token)
    }
    
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser))
      } catch (e) {
        console.error('Error parsing stored user:', e)
      }
    }
    
    setIsLoading(false)
  }, [])

  // Fetch user data when access token is available
  useEffect(() => {
    if (!accessToken) return;
    
    const fetchUserData = async () => {
      try {
        // Fetch user's playlists
        const playlistsResponse = await fetch('https://api.spotify.com/v1/me/playlists?limit=50', {
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        });
        const playlistsData = await playlistsResponse.json();
        setPlaylists(playlistsData.items || []);
        
        // Fetch recently played tracks
        const recentlyPlayedResponse = await fetch('https://api.spotify.com/v1/me/player/recently-played?limit=10', {
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        });
        const recentlyPlayedData = await recentlyPlayedResponse.json();
        setRecentlyPlayed(recentlyPlayedData.items || []);
        
        // Fetch top tracks
        const topTracksResponse = await fetch('https://api.spotify.com/v1/me/top/tracks?limit=10', {
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        });
        const topTracksData = await topTracksResponse.json();
        setTopTracks(topTracksData.items || []);
        
        // Fetch top artists
        const topArtistsResponse = await fetch('https://api.spotify.com/v1/me/top/artists?limit=10', {
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        });
        const topArtistsData = await topArtistsResponse.json();
        setTopArtists(topArtistsData.items || []);
        
        // Fetch available devices
        const devicesResponse = await fetch('https://api.spotify.com/v1/me/player/devices', {
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        });
        const devicesData = await devicesResponse.json();
        setDevices(devicesData.devices || []);
        
        // Fetch currently playing track
        const currentlyPlayingResponse = await fetch('https://api.spotify.com/v1/me/player/currently-playing', {
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        });
        const currentlyPlayingData = await currentlyPlayingResponse.json();
        setCurrentlyPlaying(currentlyPlayingData);
      } catch (error) {
        console.error('Error fetching user data:', error);
      }
    };
    
    fetchUserData();
  }, [accessToken])

  const handleLogin = (token, userData) => {
    setAccessToken(token)
    setUser(userData)
    localStorage.setItem('spotify_access_token', token)
    localStorage.setItem('spotify_user', JSON.stringify(userData))
  }

  const handleLogout = () => {
    setAccessToken(null)
    setUser(null)
    localStorage.removeItem('spotify_access_token')
    localStorage.removeItem('spotify_user')
  }

  if (isLoading) {
    return (
      <div className="app">
        <div className="loading">Loading...</div>
      </div>
    )
  }

  return (
    <div className="app">
      {!accessToken ? (
        <AuthSection onLogin={handleLogin} />
      ) : (
        <div className="player-container">
          <header className="app-header">
            <h1>10xSpotify</h1>
            <div className="user-info">
              <span>Welcome, {user?.display_name || 'User'}</span>
              <button onClick={handleLogout} className="logout-btn">Logout</button>
            </div>
          </header>
          <SpotifyPlayer 
            accessToken={accessToken} 
            userId={user?.id}
            playlists={playlists}
            setPlaylists={setPlaylists}
            recentlyPlayed={recentlyPlayed}
            setRecentlyPlayed={setRecentlyPlayed}
            topTracks={topTracks}
            setTopTracks={setTopTracks}
            topArtists={topArtists}
            setTopArtists={setTopArtists}
            devices={devices}
            setDevices={setDevices}
            currentlyPlaying={currentlyPlaying}
            setCurrentlyPlaying={setCurrentlyPlaying}
          />
        </div>
      )}
    </div>
  )
}

export default App