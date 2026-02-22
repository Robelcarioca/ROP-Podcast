import { useState, useEffect } from 'react';
import { PODCASTS } from './data/podcasts.js';
import useYouTubePlayer from './hooks/useYouTubePlayer.js';

import NavBar          from './components/NavBar.jsx';
import MiniPlayer      from './components/MiniPlayer.jsx';
import PlayerScreen    from './components/PlayerScreen.jsx';
import AddToCollectionModal from './components/AddToCollectionModal.jsx';

import HomeScreen      from './screens/HomeScreen.jsx';
import SearchScreen    from './screens/SearchScreen.jsx';
import LibraryScreen, { CollectionDetail } from './screens/LibraryScreen.jsx';
import ProfileScreen   from './screens/ProfileScreen.jsx';
import DetailScreen    from './screens/DetailScreen.jsx';

export default function App() {
  /* ── Navigation ──────────────────────────────────────────── */
  const [tab,                setTab]                = useState('home');
  const [selectedPodcast,    setSelectedPodcast]    = useState(null);
  const [selectedCollection, setSelectedCollection] = useState(null);
  const [playerOpen,         setPlayerOpen]         = useState(false);

  /* ── Playback ─────────────────────────────────────────────── */
  const [currentPodcast, setCurrentPodcast] = useState(null);
  const [currentEpisode, setCurrentEpisode] = useState(null);
  const player = useYouTubePlayer();

  /* ── Collections ──────────────────────────────────────────── */
  const [collections, setCollections] = useState([
    { id:1, name:'My Favourites',   podcasts:[PODCASTS[0], PODCASTS[4]] },
    { id:2, name:'Morning Mindset', podcasts:[PODCASTS[1], PODCASTS[7]] },
  ]);

  /* ── Modal ────────────────────────────────────────────────── */
  const [addTarget, setAddTarget] = useState(null);

  /* ── Helpers ─────────────────────────────────────────────── */
  const createCollection = (name, podcast = null) =>
    setCollections(prev => [...prev, { id:Date.now(), name, podcasts: podcast ? [podcast] : [] }]);

  const addToCollection = (colId, podcast) =>
    setCollections(prev => prev.map(c =>
      c.id === colId && !c.podcasts.find(p => p.id === podcast.id)
        ? { ...c, podcasts:[...c.podcasts, podcast] }
        : c
    ));

  const removeFromCollection = (colId, podcastId) => {
    setCollections(prev => prev.map(c =>
      c.id === colId ? { ...c, podcasts:c.podcasts.filter(p => p.id !== podcastId) } : c
    ));
    setSelectedCollection(prev => prev
      ? { ...prev, podcasts:prev.podcasts.filter(p => p.id !== podcastId) }
      : prev
    );
  };

  /* ── Play ─────────────────────────────────────────────────── */
  const handlePlay = (podcast, episode) => {
    const vid = episode.youtubeId || podcast.youtubeId;
    setCurrentPodcast(podcast);
    setCurrentEpisode(episode);
    // Load a new video if different, otherwise just ensure playing
    if (player.currentVideoId !== vid) {
      player.loadVideo(vid);
    } else {
      player.play();
    }
    setPlayerOpen(true);
  };

  /* ── Tab change ───────────────────────────────────────────── */
  const handleTabChange = (t) => {
    setTab(t);
    setSelectedPodcast(null);
    setSelectedCollection(null);
  };

  /* ── Main content ─────────────────────────────────────────── */
  const renderMain = () => {
    if (selectedCollection) return (
      <CollectionDetail
        collection={selectedCollection}
        onBack={() => setSelectedCollection(null)}
        onPodcastTap={p => setSelectedPodcast(p)}
        onRemove={removeFromCollection}
      />
    );

    if (selectedPodcast) return (
      <DetailScreen
        podcast={selectedPodcast}
        onBack={() => setSelectedPodcast(null)}
        onPlay={handlePlay}
        onAddToCollection={p => setAddTarget(p)}
        collections={collections}
      />
    );

    switch (tab) {
      case 'home':
        return <HomeScreen
          onPodcastTap={p => setSelectedPodcast(p)}
          onAddToCollection={p => setAddTarget(p)}
        />;
      case 'search':
        return <SearchScreen
          onPodcastTap={p => setSelectedPodcast(p)}
          onAdd={p => setAddTarget(p)}
        />;
      case 'library':
        return <LibraryScreen
          collections={collections}
          onCollectionTap={col => setSelectedCollection(col)}
          onCreateCollection={createCollection}
        />;
      case 'profile':
        return <ProfileScreen collections={collections} />;
      default: return null;
    }
  };

  const navActive = (selectedPodcast || selectedCollection) ? '' : tab;

  return (
    <>
      {/* ── Phone shell ──────────────────────────────────────── */}
      <div style={{
        minHeight:'100vh', background:'#040408',
        display:'flex', alignItems:'center', justifyContent:'center',
        padding:'24px 0',
      }}>
        <div style={{
          width:430, minHeight:932, position:'relative',
          background:'#08080C', borderRadius:52, overflow:'hidden',
          boxShadow:'0 40px 130px rgba(0,0,0,.95), 0 0 0 1px rgba(255,255,255,.06)',
        }}>
          {/* Status bar */}
          <div style={{
            position:'fixed', top:0, left:'50%', transform:'translateX(-50%)',
            width:430, padding:'15px 28px 0',
            display:'flex', justifyContent:'space-between', alignItems:'center',
            zIndex:155, pointerEvents:'none',
          }}>
            <span style={{ fontSize:13.5, fontWeight:700, color:'#fff', fontFamily:"'Syne',sans-serif" }}>9:41</span>
            <span style={{ fontSize:11, color:'rgba(255,255,255,.5)', fontFamily:"'DM Sans',sans-serif" }}>●●●  WiFi  ⚡100%</span>
          </div>

          {/* Scrollable content */}
          <div style={{ overflowY:'auto', minHeight:932, scrollbarWidth:'none' }}>
            {renderMain()}
          </div>

          {/* Mini Player */}
          {currentPodcast && !playerOpen && (
            <MiniPlayer
              podcast={currentPodcast}
              episode={currentEpisode}
              playing={player.playing}
              onToggle={player.togglePlay}
              onExpand={() => setPlayerOpen(true)}
            />
          )}

          {/* Bottom Nav */}
          {!playerOpen && <NavBar active={navActive} onChange={handleTabChange} />}

          {/* Full Screen Player */}
          {playerOpen && currentPodcast && (
            <PlayerScreen
              podcast={currentPodcast}
              episode={currentEpisode}
              player={player}
              onClose={() => setPlayerOpen(false)}
              onOpenAddModal={p => setAddTarget(p)}
            />
          )}

          {/* Add to Collection modal */}
          {addTarget && (
            <AddToCollectionModal
              podcast={addTarget}
              collections={collections}
              onAdd={addToCollection}
              onCreate={createCollection}
              onClose={() => setAddTarget(null)}
            />
          )}
        </div>
      </div>
    </>
  );
}
