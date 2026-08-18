# SoundWave — Spotify-style Music Web App

यह एक beginner-friendly music web app है जिसे GitHub + Render पर deploy किया जा सकता है।

## Features
- Spotify-style dark UI
- Home / Search / Library
- Audio player: play, pause, next, previous, seek, volume
- Admin login
- 2 admin accounts via environment variables
- Admin can upload audio files

## Local run
```bash
npm install
ADMIN1_USER=admin1 ADMIN1_PASS=yourpass1 ADMIN2_USER=admin2 ADMIN2_PASS=yourpass2 SESSION_SECRET=some-long-secret npm start
```
फिर browser में `http://localhost:10000` खोलें।

## Render deployment
1. पूरा folder GitHub repository में upload करें।
2. Render में New Web Service → अपना GitHub repo चुनें।
3. Build Command: `npm install`
4. Start Command: `npm start`
5. Environment Variables में:
   - `ADMIN1_USER`
   - `ADMIN1_PASS`
   - `ADMIN2_USER`
   - `ADMIN2_PASS`
   - `SESSION_SECRET`
   अपनी values डालें।
6. Deploy करें।

## Important
Render का सामान्य web-service filesystem persistent music storage के लिए भरोसेमंद नहीं है। Production में uploaded songs के लिए S3/Cloudinary/Supabase Storage जैसी persistent object storage जोड़ना बेहतर होगा।

## Security
Admin passwords code में नहीं रखे गए हैं। Environment variables में सेट करें और demo/default passwords को production में कभी इस्तेमाल न करें।
