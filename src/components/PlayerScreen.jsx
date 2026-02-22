import { useState } from 'react';
import { SoundWave } from './SoundWave.jsx';
import {
  ChevDown, PlayFill, PauseFill,
  Rew15, Fwd30, PlusIcon,
  SpotifyLogo, YTLogo,
  HeartIcon, DlIcon, MoonIcon, VolIcon,
} from './Icons.jsx';

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];

export default function PlayerScreen({ podcast, episode, player, onClose, onOpenAddModal }) {
  const [liked,  setLiked]  = useState(false);
  const [showVol, setShowVol] = useState(false);
  const [showSleep, setShowSleep] = useState(false);

  if (!podcast || !episode) return null;

  const {
    playing, loading, buffering, error,
    progress, bufferedProgress,
    currentTimeStr, durationStr,
    volume, speed,
    togglePlay, seekRelative,
    setVolume, setSpeed,
    seek, duration,
  } = player;

  const isBusy = loading || buffering;
  const nextSpeed = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length];

  return (
    <div style={{
      position:'fixed', inset:0, zIndex:200,
      background:'#06060A', display:'flex', flexDirection:'column',
      animation:'fadeIn .35s ease both',
    }}>
      {/* Blurred background */}
      <div style={{ position:'absolute', inset:0, overflow:'hidden' }}>
        <img src={podcast.banner} alt="" style={{ width:'100%', height:'100%', objectFit:'cover', filter:'blur(55px)', transform:'scale(1.3)', opacity:.22 }}/>
        <div style={{ position:'absolute', inset:0, background:'rgba(4,4,8,.82)' }}/>
        <div style={{ position:'absolute', inset:0, background:`radial-gradient(ellipse at 50% 100%,${podcast.accent}18 0%,transparent 65%)` }}/>
      </div>

      <div style={{ position:'relative', flex:1, display:'flex', flexDirection:'column', overflow:'hidden' }}>
        {/* Header */}
        <div style={{
          padding:'50px 24px 0',
          display:'flex', justifyContent:'space-between', alignItems:'center',
          flexShrink:0,
        }}>
          <button onClick={onClose} style={{ background:'none', border:'none', cursor:'pointer', padding:6 }}>
            <ChevDown s={26} c="rgba(255,255,255,.5)"/>
          </button>
          <div style={{ textAlign:'center' }}>
            <div style={{ fontSize:10, letterSpacing:'.12em', textTransform:'uppercase', color:'rgba(255,255,255,.3)', fontFamily:"'DM Sans',sans-serif", fontWeight:600 }}>
              Now Playing
            </div>
            <div style={{ fontSize:13.5, fontWeight:700, color:'#fff', fontFamily:"'Syne',sans-serif", marginTop:2 }}>{podcast.title}</div>
          </div>
          <button onClick={() => onOpenAddModal(podcast)} style={{ background:'none', border:'none', cursor:'pointer', padding:6 }}>
            <PlusIcon s={22} c="rgba(255,255,255,.5)"/>
          </button>
        </div>

        {/* Artwork */}
        <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', padding:'16px 44px' }}>
          <div style={{ position:'relative' }}>
            <div style={{
              width:220, height:220, borderRadius:24, overflow:'hidden',
              boxShadow:`0 30px 70px rgba(0,0,0,.85), 0 0 60px ${podcast.accent}28`,
              border:'1px solid rgba(255,255,255,.1)',
              animation: playing ? 'glowPop 3s ease infinite' : 'none',
              '--glow': podcast.accent,
            }}>
              <img src={podcast.cover} alt="" style={{ width:'100%', height:'100%', objectFit:'cover' }}/>
            </div>
            {/* Host avatar */}
            <div style={{
              position:'absolute', bottom:-14, right:-14,
              width:50, height:50, borderRadius:25, overflow:'hidden',
              border:'3px solid #06060A',
              boxShadow:`0 4px 16px rgba(0,0,0,.7)`,
            }}>
              <img src={podcast.hostPhoto} alt="" style={{ width:'100%', height:'100%', objectFit:'cover' }}/>
            </div>
          </div>
        </div>

        {/* Info + controls */}
        <div style={{ padding:'0 26px 12px', flexShrink:0 }}>
          {/* Title + heart */}
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:4 }}>
            <div style={{ flex:1, marginRight:12 }}>
              <div style={{ fontSize:20, fontWeight:900, color:'#fff', fontFamily:"'Syne',sans-serif", letterSpacing:'-.02em', lineHeight:1.2 }}>
                {episode.title}
              </div>
              <div style={{ fontSize:13, color:'rgba(255,255,255,.42)', fontFamily:"'DM Sans',sans-serif", marginTop:4 }}>{podcast.host}</div>
            </div>
            <button onClick={() => setLiked(l => !l)} style={{ background:'none', border:'none', cursor:'pointer', padding:4, marginTop:2, flexShrink:0 }}>
              <HeartIcon s={22} c={liked ? '#ef4444' : 'rgba(255,255,255,.4)'} filled={liked}/>
            </button>
          </div>

          {/* Waveform */}
          <div style={{ margin:'14px 0 8px' }}>
            <SoundWave playing={playing && !isBusy} accent={podcast.accent} bars={36} maxH={38}/>
          </div>

          {/* Error notice */}
          {error && (
            <div style={{
              marginBottom:8, padding:'8px 14px', borderRadius:12,
              background:'rgba(239,68,68,.12)', border:'1px solid rgba(239,68,68,.3)',
              fontSize:12, color:'#fca5a5', fontFamily:"'DM Sans',sans-serif", textAlign:'center',
            }}>
              ⚠️ {error} — <a href={podcast.youtube} target="_blank" rel="noopener noreferrer" style={{ color:'#818cf8', textDecoration:'none', fontWeight:700 }}>Open on YouTube</a>
            </div>
          )}

          {/* Loading indicator */}
          {isBusy && !error && (
            <div style={{ display:'flex', justifyContent:'center', marginBottom:8 }}>
              <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                <div className="dot-loader">
                  <span/><span/><span/>
                </div>
                <span style={{ fontSize:12, color:'rgba(255,255,255,.45)', fontFamily:"'DM Sans',sans-serif" }}>
                  {loading ? 'Loading…' : 'Buffering…'}
                </span>
              </div>
            </div>
          )}

          {/* Progress bar */}
          <div style={{ marginBottom:6 }}>
            <div
              style={{ height:5, background:'rgba(255,255,255,.1)', borderRadius:99, position:'relative', cursor:'pointer' }}
              onClick={e => {
                const r = e.currentTarget.getBoundingClientRect();
                const ratio = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
                seek(ratio * duration);
              }}
            >
              {/* Buffered */}
              <div style={{ position:'absolute', top:0, left:0, height:'100%', width:`${bufferedProgress*100}%`, background:'rgba(255,255,255,.12)', borderRadius:99 }}/>
              {/* Progress */}
              <div style={{ height:'100%', width:`${progress*100}%`, background:`linear-gradient(to right,${podcast.accent},${podcast.accent}bb)`, borderRadius:99, position:'relative' }}>
                <div style={{
                  position:'absolute', right:-7, top:'50%', transform:'translateY(-50%)',
                  width:14, height:14, borderRadius:7, background:'#fff',
                  boxShadow:`0 0 10px ${podcast.accent}`,
                }}/>
              </div>
            </div>
            <div style={{ display:'flex', justifyContent:'space-between', marginTop:7 }}>
              <span style={{ fontSize:11.5, color:'rgba(255,255,255,.3)', fontFamily:"'DM Sans',sans-serif" }}>{currentTimeStr}</span>
              <span style={{ fontSize:11.5, color:'rgba(255,255,255,.3)', fontFamily:"'DM Sans',sans-serif" }}>{durationStr}</span>
            </div>
          </div>

          {/* Main controls */}
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:18 }}>
            <button onClick={() => seekRelative(-15)} style={{ background:'none', border:'none', cursor:'pointer', padding:4 }}>
              <Rew15 s={30} c="rgba(255,255,255,.55)"/>
            </button>

            {/* Big play button */}
            <button onClick={togglePlay} style={{
              width:70, height:70, borderRadius:35,
              background:`linear-gradient(135deg,${podcast.accent},${podcast.accent}bb)`,
              border:'none', cursor:'pointer',
              boxShadow:`0 8px 32px ${podcast.accent}66`,
              display:'flex', alignItems:'center', justifyContent:'center',
              transition:'transform .15s',
            }}
              onMouseEnter={e => e.currentTarget.style.transform='scale(1.06)'}
              onMouseLeave={e => e.currentTarget.style.transform='scale(1)'}
            >
              {playing ? <PauseFill s={26}/> : <PlayFill s={26}/>}
            </button>

            <button onClick={() => seekRelative(30)} style={{ background:'none', border:'none', cursor:'pointer', padding:4 }}>
              <Fwd30 s={30} c="rgba(255,255,255,.55)"/>
            </button>
          </div>

          {/* Secondary controls row */}
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20 }}>
            {/* Speed */}
            <button onClick={() => setSpeed(nextSpeed)} style={{
              padding:'6px 14px', background:'rgba(255,255,255,.08)', borderRadius:50,
              border:'1px solid rgba(255,255,255,.12)', cursor:'pointer',
              color:'rgba(255,255,255,.7)', fontSize:12, fontWeight:700, fontFamily:"'DM Sans',sans-serif",
              transition:'background .2s',
            }}>
              {speed}×
            </button>

            {/* Volume */}
            <div style={{ position:'relative' }}>
              <button onClick={() => setShowVol(v => !v)} style={{ background:'none', border:'none', cursor:'pointer', padding:6 }}>
                <VolIcon s={22} c="rgba(255,255,255,.55)" off={volume===0}/>
              </button>
              {showVol && (
                <div style={{
                  position:'absolute', bottom:'100%', left:'50%', transform:'translateX(-50%)',
                  background:'#1a1a26', border:'1px solid rgba(255,255,255,.1)', borderRadius:16,
                  padding:'14px 10px', marginBottom:8,
                  display:'flex', flexDirection:'column', alignItems:'center', gap:8,
                }}>
                  <span style={{ fontSize:11, color:'rgba(255,255,255,.5)', fontFamily:"'DM Sans',sans-serif" }}>{volume}%</span>
                  <input type="range" min={0} max={100} value={volume}
                    onChange={e => setVolume(+e.target.value)}
                    style={{ writingMode:'vertical-lr', direction:'rtl', height:80, accentColor:podcast.accent }}
                  />
                </div>
              )}
            </div>

            {/* Download placeholder */}
            <button style={{ background:'none', border:'none', cursor:'pointer', padding:6 }}>
              <DlIcon s={22} c="rgba(255,255,255,.55)"/>
            </button>

            {/* Sleep */}
            <button onClick={() => setShowSleep(v => !v)} style={{ background:'none', border:'none', cursor:'pointer', padding:6 }}>
              <MoonIcon s={22} c="rgba(255,255,255,.55)"/>
            </button>
          </div>

          {/* Sleep timer quick-select */}
          {showSleep && (
            <div style={{
              display:'flex', gap:8, marginBottom:16,
              background:'rgba(255,255,255,.05)', borderRadius:14, padding:'12px',
            }}>
              {['5 min','15 min','30 min','1 hr','End of ep'].map(t => (
                <button key={t} onClick={() => setShowSleep(false)} style={{
                  flex:1, padding:'7px 4px', background:'rgba(255,255,255,.08)',
                  border:'none', borderRadius:10, cursor:'pointer',
                  color:'rgba(255,255,255,.7)', fontSize:10, fontFamily:"'DM Sans',sans-serif", fontWeight:600,
                }}>{t}</button>
              ))}
            </div>
          )}

          {/* Listen on Spotify / YouTube */}
          <div style={{ display:'flex', gap:10, marginBottom:4 }}>
            <a href={podcast.spotify} target="_blank" rel="noopener noreferrer" style={{
              flex:1, display:'flex', alignItems:'center', justifyContent:'center', gap:7, padding:'11px 0',
              background:'rgba(30,215,96,.1)', border:'1px solid rgba(30,215,96,.28)', borderRadius:14,
              textDecoration:'none',
            }}>
              <SpotifyLogo s={18}/>
              <span style={{ fontSize:12, fontWeight:700, color:'#1ED760', fontFamily:"'DM Sans',sans-serif" }}>Open in Spotify</span>
            </a>
            <a href={podcast.youtube} target="_blank" rel="noopener noreferrer" style={{
              flex:1, display:'flex', alignItems:'center', justifyContent:'center', gap:7, padding:'11px 0',
              background:'rgba(255,0,0,.1)', border:'1px solid rgba(255,0,0,.25)', borderRadius:14,
              textDecoration:'none',
            }}>
              <YTLogo s={18}/>
              <span style={{ fontSize:12, fontWeight:700, color:'#FF4444', fontFamily:"'DM Sans',sans-serif" }}>Watch on YouTube</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
