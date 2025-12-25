// api/spotify-token.js
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { code, codeVerifier } = req.body;

  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    code: code,
    redirect_uri: 'https://10x-spotify.vercel.app', // Your production URL
    client_id: 'a43cd3a475f44520a98f9752b3eee688', // Your client ID
    client_secret: process.env.SPOTIFY_CLIENT_SECRET, // Your client secret from environment variables
    code_verifier: codeVerifier
  });

  try {
    const response = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Token exchange failed');
    }

    res.status(200).json(data);
  } catch (error) {
    console.error('Token exchange error:', error);
    res.status(500).json({ error: 'Token exchange failed' });
  }
}