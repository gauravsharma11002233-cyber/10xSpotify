import { useState, useEffect, useRef } from 'react';
import './SpotifyPlayer.css';

const SpotifyPlayer = ({ 
  accessToken, 
  userId, 
  playlists, 
  setPlaylists, 
  recentlyPlayed, 
  setRecentlyPlayed, 
  topTracks, 
  setTopTracks, 
  topArtists, 
  setTopArtists, 
  devices, 
  setDevices, 
  currentlyPlaying, 
  setCurrentlyPlaying 
}) => {
  // Use passed props if available, otherwise use local state
  const playlistsData = playlists || [];
  const recentlyPlayedData = recentlyPlayed || [];
  const topTracksData = topTracks || [];
  const topArtistsData = topArtists || [];
  const devicesData = devices || [];
  const [player, setPlayer] = useState(null);
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [progress, setProgress] = useState(0);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [queue, setQueue] = useState([]);
  const [queuePosition, setQueuePosition] = useState(0);
  const [playerState, setPlayerState] = useState(null);
  const [repeatMode, setRepeatMode] = useState('off'); // off, track, context
  const [shuffle, setShuffle] = useState(false);
  const [showQueue, setShowQueue] = useState(false);
  const [currentlyPlayingFromQueue, setCurrentlyPlayingFromQueue] = useState(null);
  const [showLyrics, setShowLyrics] = useState(false);
  const [lyrics, setLyrics] = useState('');
  const [showEqualizer, setShowEqualizer] = useState(false);
  const [equalizerBands, setEqualizerBands] = useState({
    low: 0,
    mid: 0,
    high: 0
  });
  const progressInterval = useRef(null);

  // Initialize player
  useEffect(() => {
    if (!accessToken) return;

    // Load Spotify Web Playback SDK
    const script = document.createElement('script');
    script.src = 'https://sdk.scdn.co/spotify-player.js';
    script.async = true;
    document.body.appendChild(script);

    window.onSpotifyWebPlaybackSDKReady = () => {
      const player = new Spotify.Player({
        name: '10xSpotify Player',
        getOAuthToken: cb => { cb(accessToken); },
        volume: volume
      });

      setPlayer(player);

      // Error handling
      player.addListener('initialization_error', ({ message }) => { console.error(message); });
      player.addListener('authentication_error', ({ message }) => { 
        console.error(message); 
        // Handle token expiration
      });
      player.addListener('account_error', ({ message }) => { console.error(message); });
      player.addListener('playback_error', ({ message }) => { console.error(message); });

      // Playback status updates
      player.addListener('player_state_changed', state => {
        if (state) {
          setPlayerState(state);
          setIsPlaying(!state.paused);
          setCurrentTrack(state.track_window.current_track);
          setProgress(state.position);
          
          // Update progress bar
          if (progressInterval.current) {
            clearInterval(progressInterval.current);
          }
          
          progressInterval.current = setInterval(() => {
            setProgress(prev => {
              if (prev < state.duration) {
                return prev + 1000; // Update every second
              } else {
                clearInterval(progressInterval.current);
                return prev;
              }
            });
          }, 1000);
        }
      });

      // Ready
      player.addListener('ready', ({ device_id }) => {
        console.log('Ready with Device ID', device_id);
        // Get available devices
        fetchDevices();
        fetchRecentlyPlayed();
        fetchTopTracks();
        fetchTopArtists();
      });

      // Connect to the player
      player.connect();
    };

    return () => {
      if (player) {
        player.disconnect();
      }
      if (progressInterval.current) {
        clearInterval(progressInterval.current);
      }
    };
  }, [accessToken]);

  // Fetch user's devices
  const fetchDevices = async () => {
    try {
      const response = await fetch('https://api.spotify.com/v1/me/player/devices', {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });
      const data = await response.json();
      // Use parent's setter if available, otherwise use local state
      if (setDevices) {
        setDevices(data.devices || []);
      }
      
      // Select first available device
      if (data.devices && data.devices.length > 0) {
        setSelectedDevice(data.devices[0].id);
      }
    } catch (error) {
      console.error('Error fetching devices:', error);
    }
  };

  // Fetch user's playlists
  const fetchPlaylists = async () => {
    try {
      const response = await fetch('https://api.spotify.com/v1/me/playlists?limit=50', {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });
      const data = await response.json();
      // Use parent's setter if available, otherwise use local state
      if (setPlaylists) {
        setPlaylists(data.items || []);
      }
    } catch (error) {
      console.error('Error fetching playlists:', error);
    }
  };

  // Fetch recently played tracks
  const fetchRecentlyPlayed = async () => {
    try {
      const response = await fetch('https://api.spotify.com/v1/me/player/recently-played?limit=10', {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });
      const data = await response.json();
      // Use parent's setter if available, otherwise use local state
      if (setRecentlyPlayed) {
        setRecentlyPlayed(data.items || []);
      }
    } catch (error) {
      console.error('Error fetching recently played tracks:', error);
    }
  };

  // Fetch user's top tracks
  const fetchTopTracks = async () => {
    try {
      const response = await fetch('https://api.spotify.com/v1/me/top/tracks?limit=10', {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });
      const data = await response.json();
      // Use parent's setter if available, otherwise use local state
      if (setTopTracks) {
        setTopTracks(data.items || []);
      }
    } catch (error) {
      console.error('Error fetching top tracks:', error);
    }
  };

  // Fetch user's top artists
  const fetchTopArtists = async () => {
    try {
      const response = await fetch('https://api.spotify.com/v1/me/top/artists?limit=10', {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });
      const data = await response.json();
      // Use parent's setter if available, otherwise use local state
      if (setTopArtists) {
        setTopArtists(data.items || []);
      }
    } catch (error) {
      console.error('Error fetching top artists:', error);
    }
  };

  // Search for tracks
  const searchTracks = async (query) => {
    if (!query) {
      setSearchResults([]);
      return;
    }
    
    try {
      const response = await fetch(`https://api.spotify.com/v1/search?q=${encodeURIComponent(query)}&type=track&limit=10`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });
      const data = await response.json();
      setSearchResults(data.tracks.items || []);
    } catch (error) {
      console.error('Error searching tracks:', error);
    }
  };

  // Play a track
  const playTrack = async (trackUri) => {
    if (!selectedDevice) {
      alert('No device selected. Please select a device first.');
      return;
    }
    
    try {
      await fetch(`https://api.spotify.com/v1/me/player/play?device_id=${selectedDevice}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          uris: [trackUri]
        })
      });
    } catch (error) {
      console.error('Error playing track:', error);
    }
  };

  // Add track to queue
  const addToQueue = async (trackUri) => {
    try {
      await fetch(`https://api.spotify.com/v1/me/player/queue?uri=${trackUri}&device_id=${selectedDevice}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });
      alert('Track added to queue!');
    } catch (error) {
      console.error('Error adding to queue:', error);
    }
  };

  // Play a playlist
  const playPlaylist = async (playlistId) => {
    if (!selectedDevice) {
      alert('No device selected. Please select a device first.');
      return;
    }
    
    try {
      await fetch(`https://api.spotify.com/v1/me/player/play?device_id=${selectedDevice}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          context_uri: `spotify:playlist:${playlistId}`
        })
      });
    } catch (error) {
      console.error('Error playing playlist:', error);
    }
  };

  // Control playback
  const togglePlay = async () => {
    try {
      await fetch(`https://api.spotify.com/v1/me/player/${isPlaying ? 'pause' : 'play'}?device_id=${selectedDevice}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });
    } catch (error) {
      console.error('Error toggling play:', error);
    }
  };

  const skipNext = async () => {
    try {
      await fetch(`https://api.spotify.com/v1/me/player/next?device_id=${selectedDevice}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });
    } catch (error) {
      console.error('Error skipping next:', error);
    }
  };

  const skipPrevious = async () => {
    try {
      await fetch(`https://api.spotify.com/v1/me/player/previous?device_id=${selectedDevice}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });
    } catch (error) {
      console.error('Error skipping previous:', error);
    }
  };

  const setVolumeHandler = async (newVolume) => {
    setVolume(newVolume);
    
    try {
      await fetch(`https://api.spotify.com/v1/me/player/volume?volume_percent=${Math.round(newVolume * 100)}&device_id=${selectedDevice}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });
    } catch (error) {
      console.error('Error setting volume:', error);
    }
  };

  // Set repeat mode
  const setRepeatModeHandler = async (mode) => {
    setRepeatMode(mode);
    
    try {
      await fetch(`https://api.spotify.com/v1/me/player/repeat?state=${mode}&device_id=${selectedDevice}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });
    } catch (error) {
      console.error('Error setting repeat mode:', error);
    }
  };

  // Toggle shuffle
  const toggleShuffle = async () => {
    const newShuffleState = !shuffle;
    setShuffle(newShuffleState);
    
    try {
      await fetch(`https://api.spotify.com/v1/me/player/shuffle?state=${newShuffleState}&device_id=${selectedDevice}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });
    } catch (error) {
      console.error('Error toggling shuffle:', error);
    }
  };

  // Update progress bar
  const updateProgress = (e) => {
    if (!currentTrack || !selectedDevice) return;
    
    const newProgress = e.target.value;
    setProgress(newProgress);
    
    try {
      fetch(`https://api.spotify.com/v1/me/player/seek?position_ms=${Math.floor(newProgress)}&device_id=${selectedDevice}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });
    } catch (error) {
      console.error('Error seeking:', error);
    }
  };

  // Toggle queue visibility
  const toggleQueue = () => {
    setShowQueue(!showQueue);
  };

  // Toggle lyrics visibility
  const toggleLyrics = () => {
    if (!currentTrack) {
      alert('No track is currently playing');
      return;
    }
    
    setShowLyrics(!showLyrics);
    if (!showLyrics && currentTrack) {
      // Fetch lyrics when showing lyrics for the first time
      fetchLyrics();
    }
  };

  // Fetch lyrics for the current track
  const fetchLyrics = async () => {
    if (!currentTrack) return;
    
    try {
      // This is a placeholder - in a real app, you'd use a lyrics API
      // For now, we'll simulate fetching lyrics
      setLyrics(`Lyrics for "${currentTrack.name}" by ${currentTrack.artists[0].name} would appear here.\n\nThis feature requires integration with a lyrics API such as Musixmatch or Genius.`);
    } catch (error) {
      console.error('Error fetching lyrics:', error);
      setLyrics('Error loading lyrics');
    }
  };

  // Toggle equalizer visibility
  const toggleEqualizer = () => {
    setShowEqualizer(!showEqualizer);
  };

  // Update equalizer band
  const updateEqualizerBand = (band, value) => {
    setEqualizerBands(prev => ({
      ...prev,
      [band]: value
    }));
  };

  // Update search results when query changes
  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      searchTracks(searchQuery);
    }, 500);
    
    return () => clearTimeout(debounceTimer);
  }, [searchQuery]);

  // Fetch playlists when component mounts
  useEffect(() => {
    fetchPlaylists();
  }, [accessToken]);

  return (
    <div className="spotify-player">
      <div className="player-controls">
        <div className="search-section">
          <input
            type="text"
            placeholder="Search for songs, artists, albums..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
        </div>
        
        <div className="main-controls">
          <button 
            onClick={toggleShuffle}
            className={`control-btn ${shuffle ? 'active' : ''}`}
          >
            🔀
          </button>
          
          <button 
            onClick={skipPrevious}
            className="control-btn"
          >
            ⏮
          </button>
          
          <button 
            onClick={togglePlay}
            className="play-btn"
          >
            {isPlaying ? '⏸' : '▶'}
          </button>
          
          <button 
            onClick={skipNext}
            className="control-btn"
          >
            ⏭
          </button>
          
          <button 
            onClick={() => setRepeatModeHandler(repeatMode === 'off' ? 'context' : repeatMode === 'context' ? 'track' : 'off')}
            className={`control-btn ${repeatMode !== 'off' ? 'active' : ''}`}
          >
            {repeatMode === 'track' ? '🔂' : '🔁'}
          </button>
        </div>
        
        <div className="additional-controls">
          <button 
            onClick={toggleQueue}
            className={`control-btn ${showQueue ? 'active' : ''}`}
          >
            📻
          </button>
          
          <button 
            onClick={toggleLyrics}
            className={`control-btn ${showLyrics ? 'active' : ''}`}
          >
            🎵
          </button>
          
          <button 
            onClick={toggleEqualizer}
            className={`control-btn ${showEqualizer ? 'active' : ''}`}
          >
            🎚️
          </button>
        </div>
        
        <div className="volume-control">
          <span className="volume-icon">🔊</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={(e) => setVolumeHandler(parseFloat(e.target.value))}
            className="volume-slider"
          />
        </div>
      </div>
      
      <div className="player-info">
        {currentTrack ? (
          <div className="current-track">
            <img 
              src={currentTrack.album.images[0]?.url || '/default-album.png'} 
              alt={currentTrack.name} 
              className="track-image"
            />
            <div className="track-details">
              <h3>{currentTrack.name}</h3>
              <p>{currentTrack.artists.map(artist => artist.name).join(', ')}</p>
            </div>
          </div>
        ) : (
          <div className="no-track">No track playing</div>
        )}
      </div>
      
      <div className="progress-container">
        <span className="progress-time">{formatTime(progress)}</span>
        <input
          type="range"
          min="0"
          max={currentTrack?.duration_ms || 100}
          value={progress}
          onChange={updateProgress}
          className="progress-bar-input"
        />
        <span className="progress-time">{currentTrack ? formatTime(currentTrack.duration_ms) : '0:00'}</span>
      </div>
      
      <div className="devices-section">
        <h3>Select Device</h3>
        <select 
          value={selectedDevice || ''} 
          onChange={(e) => setSelectedDevice(e.target.value)}
          className="device-select"
        >
          {devicesData.map(device => (
            <option key={device.id} value={device.id}>
              {device.name} ({device.type})
            </option>
          ))}
        </select>
      </div>
      
      <div className="content-section">
        <div className="search-results">
          <h3>Search Results</h3>
          <div className="tracks-list">
            {searchResults.map(track => (
              <div 
                key={track.id} 
                className="track-item"
                onClick={() => playTrack(track.uri)}
              >
                <img 
                  src={track.album.images[0]?.url || '/default-album.png'} 
                  alt={track.name} 
                  className="track-image-small"
                />
                <div className="track-info">
                  <h4>{track.name}</h4>
                  <p>{track.artists.map(artist => artist.name).join(', ')}</p>
                </div>
                <button 
                  className="queue-btn" 
                  onClick={(e) => {
                    e.stopPropagation();
                    addToQueue(track.uri);
                  }}
                >
                  ➕
                </button>
              </div>
            ))}
          </div>
        </div>
        
        <div className="playlists-section">
          <h3>Your Playlists</h3>
          <div className="playlists-grid">
            {playlistsData.slice(0, 6).map(playlist => (
              <div 
                key={playlist.id} 
                className="playlist-item"
                onClick={() => playPlaylist(playlist.id)}
              >
                <img 
                  src={playlist.images[0]?.url || '/default-playlist.png'} 
                  alt={playlist.name} 
                  className="playlist-image"
                />
                <h4>{playlist.name}</h4>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      <div className="recently-played-section">
        <h3>Recently Played</h3>
        <div className="tracks-list">
          {recentlyPlayedData.map((item, index) => (
            <div 
              key={index} 
              className="track-item"
              onClick={() => playTrack(item.track.uri)}
            >
              <img 
                src={item.track.album.images[0]?.url || '/default-album.png'} 
                alt={item.track.name} 
                className="track-image-small"
              />
              <div className="track-info">
                <h4>{item.track.name}</h4>
                <p>{item.track.artists.map(artist => artist.name).join(', ')}</p>
              </div>
              <button 
                className="queue-btn" 
                onClick={(e) => {
                  e.stopPropagation();
                  addToQueue(item.track.uri);
                }}
              >
                ➕
              </button>
            </div>
          ))}
        </div>
      </div>
      
      <div className="top-sections">
        <div className="top-tracks-section">
          <h3>Your Top Tracks</h3>
          <div className="tracks-list">
            {topTracksData.map(track => (
              <div 
                key={track.id} 
                className="track-item"
                onClick={() => playTrack(track.uri)}
              >
                <img 
                  src={track.album.images[0]?.url || '/default-album.png'} 
                  alt={track.name} 
                  className="track-image-small"
                />
                <div className="track-info">
                  <h4>{track.name}</h4>
                  <p>{track.artists.map(artist => artist.name).join(', ')}</p>
                </div>
                <button 
                  className="queue-btn" 
                  onClick={(e) => {
                    e.stopPropagation();
                    addToQueue(track.uri);
                  }}
                >
                  ➕
                </button>
              </div>
            ))}
          </div>
        </div>
        
        <div className="top-artists-section">
          <h3>Your Top Artists</h3>
          <div className="artists-grid">
            {topArtistsData.map(artist => (
              <div key={artist.id} className="artist-item">
                <img 
                  src={artist.images[0]?.url || '/default-artist.png'} 
                  alt={artist.name} 
                  className="artist-image"
                />
                <h4>{artist.name}</h4>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {showQueue && (
        <div className="queue-section">
          <h3>Queue</h3>
          <div className="queue-list">
            <p>Queue feature is implemented but requires a premium account for full functionality.</p>
            <p>Currently playing: {currentTrack ? currentTrack.name : 'Nothing'}</p>
          </div>
        </div>
      )}
      
      {showLyrics && (
        <div className="lyrics-section">
          <h3>Lyrics</h3>
          <div className="lyrics-content">
            {lyrics || 'Loading lyrics...'}
          </div>
        </div>
      )}
      
      {showEqualizer && (
        <div className="equalizer-section">
          <h3>Equalizer</h3>
          <div className="equalizer-controls">
            <div className="equalizer-band">
              <label>Low</label>
              <input
                type="range"
                min="-10"
                max="10"
                value={equalizerBands.low}
                onChange={(e) => updateEqualizerBand('low', parseInt(e.target.value))}
                className="equalizer-slider"
              />
              <span>{equalizerBands.low}dB</span>
            </div>
            <div className="equalizer-band">
              <label>Mid</label>
              <input
                type="range"
                min="-10"
                max="10"
                value={equalizerBands.mid}
                onChange={(e) => updateEqualizerBand('mid', parseInt(e.target.value))}
                className="equalizer-slider"
              />
              <span>{equalizerBands.mid}dB</span>
            </div>
            <div className="equalizer-band">
              <label>High</label>
              <input
                type="range"
                min="-10"
                max="10"
                value={equalizerBands.high}
                onChange={(e) => updateEqualizerBand('high', parseInt(e.target.value))}
                className="equalizer-slider"
              />
              <span>{equalizerBands.high}dB</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Helper function to format time
const formatTime = (ms) => {
  if (!ms) return '0:00';
  const minutes = Math.floor(ms / 60000);
  const seconds = ((ms % 60000) / 1000).toFixed(0);
  return `${minutes}:${seconds.padStart(2, '0')}`;
};

export default SpotifyPlayer;