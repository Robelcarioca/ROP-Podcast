# ROP — Rob Podcast v2.0

**Netflix discovery · Spotify audio · YouTube previews — unified into one product.**

---

## 🚀 Deploy to Vercel (3 steps)

```bash
# 1. Install & test locally
npm install
npm run dev   # → http://localhost:5173

# 2. Push to GitHub
git init && git add . && git commit -m "ROP v2"
git remote add origin https://github.com/YOUR_USER/rop-podcast.git
git push -u origin main

# 3. Import on vercel.com → Add New → Import from GitHub
# Framework: Vite (auto-detected) → Deploy
```

---

## 🎵 How the Audio Works

The player uses the **YouTube IFrame API** for real audio playback.

- `index.html` loads `https://www.youtube.com/iframe_api`
- `useYouTubePlayer.js` creates a **hidden** YT.Player off-screen
- The player has full controls: play/pause, seek, speed, volume
- The hero carousel shows a **muted** preview embed (separate iframe)

**To change what plays** → edit `youtubeId` in `src/data/podcasts.js`

---

## 📁 Structure

```
rop-podcast/
├── index.html                      # Entry — YouTube API + global CSS + fonts
├── vite.config.js
├── vercel.json
├── src/
│   ├── main.jsx
│   ├── App.jsx                     # Root — all state, routing, player management
│   ├── data/
│   │   └── podcasts.js             # 12 real podcasts with YouTube IDs
│   ├── hooks/
│   │   └── useYouTubePlayer.js     # ★ Real audio engine
│   ├── components/
│   │   ├── Icons.jsx               # All SVG icons (Spotify, YouTube logos)
│   │   ├── SoundWave.jsx           # Animated waveform (full + mini)
│   │   ├── HeroCarousel.jsx        # Netflix-style hero with muted YT preview
│   │   ├── PodcastCard.jsx         # Spotify-style artist card with badges
│   │   ├── Row.jsx                 # Horizontal scroll row
│   │   ├── NavBar.jsx              # Bottom navigation
│   │   ├── NewUpdatedSection.jsx   # 🔔 New & Updated with Spotify/YT links
│   │   ├── MiniPlayer.jsx          # Persistent mini player bar
│   │   ├── AddToCollectionModal.jsx
│   │   └── PlayerScreen.jsx        # ★ Full-screen player — real audio controls
│   └── screens/
│       ├── HomeScreen.jsx          # Hero + New & Updated + Spotify rows
│       ├── SearchScreen.jsx        # Live search + category grid
│       ├── LibraryScreen.jsx       # Collections + CollectionDetail
│       ├── DetailScreen.jsx        # Podcast page + episode list
│       └── ProfileScreen.jsx
```

---

## ✨ Features

| Feature | Implementation |
|---------|---------------|
| **Real audio playback** | YouTube IFrame API (hidden player) |
| **Muted hero preview** | YouTube nocookie embed, muted + autoplay |
| **Cinematic hero** | Auto-rotating 8s, swipe, parallax zoom |
| **New & Updated section** | Badge system with Spotify + YouTube deep links |
| **Collections** | Create, add, remove, mosaic cover art |
| **Full player** | Waveform, progress, speed, volume, sleep timer |
| **Error handling** | Shows error + direct YouTube fallback link |
| **Fonts** | Syne (display) + DM Sans (body) |
