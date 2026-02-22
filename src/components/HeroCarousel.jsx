import { useState, useEffect, useRef, useCallback } from 'react';
import { HERO_PODCASTS } from '../data/podcasts.js';
import { PlayFill, PlusIcon } from './Icons.jsx';
import { SoundWave } from './SoundWave.jsx';

const INTERVAL = 8000;

function MutedPreview({ ytId, visible }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setReady(false);
    const t = setTimeout(() => setReady(true), 1000);
    return () => clearTimeout(t);
  }, [ytId]);

  if (!visible || !ytId) return null;

  return (
    <div style={{
      position:'absolute', inset:0,
      opacity: ready ? 1 : 0,
      transition: 'opacity 1.2s ease',
      pointerEvents: 'none',
      overflow: 'hidden',
    }}>
      <iframe
        key={ytId}
        src={`https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&mute=1&controls=0&loop=1&playlist=${ytId}&modestbranding=1&rel=0&iv_load_policy=3&playsinline=1&showinfo=0&disablekb=1`}
        allow="autoplay; encrypted-media"
        title="preview"
        style={{
          position:'absolute', top:'50%', left:'50%',
          width:'177.78vh', height:'100vh',   // 16:9 fill trick
          minWidth:'100%', minHeight:'100%',
          transform:'translate(-50%,-50%) scale(1.05)',
          border:'none', pointerEvents:'none',
        }}
      />
      {/* Darker vignette over video */}
      <div style={{
        position:'absolute', inset:0,
        background:'linear-gradient(to top, rgba(8,8,12,.98) 0%, rgba(8,8,12,.55) 50%, rgba(8,8,12,.3) 100%)',
      }}/>
    </div>
  );
}

export default function HeroCarousel({ onPodcastTap, onAdd }) {
  const [idx,  setIdx]  = useState(0);
  const [prev, setPrev] = useState(-1);
  const [inTransit, setInTransit] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const timerRef = useRef(null);
  const touchX   = useRef(null);

  const current = HERO_PODCASTS[idx];

  const goTo = useCallback((next) => {
    if (inTransit || next === idx) return;
    clearInterval(timerRef.current);
    setInTransit(true);
    setShowPreview(false);
    setPrev(idx);
    setIdx(next);
    setTimeout(() => {
      setInTransit(false);
      setPrev(-1);
      setTimeout(() => setShowPreview(true), 1500);
    }, 650);
    timerRef.current = setInterval(() => advanceAuto(), INTERVAL);
  }, [idx, inTransit]);

  const advanceAuto = useCallback(() => {
    setIdx(i => {
      const next = (i + 1) % HERO_PODCASTS.length;
      setInTransit(true);
      setShowPreview(false);
      setPrev(i);
      setTimeout(() => {
        setInTransit(false);
        setPrev(-1);
        setTimeout(() => setShowPreview(true), 1500);
      }, 650);
      return next;
    });
  }, []);

  useEffect(() => {
    timerRef.current = setInterval(advanceAuto, INTERVAL);
    const t = setTimeout(() => setShowPreview(true), 2200);
    return () => { clearInterval(timerRef.current); clearTimeout(t); };
  }, []); // eslint-disable-line

  // Touch swipe
  const onTouchStart = (e) => { touchX.current = e.touches[0].clientX; };
  const onTouchEnd = (e) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (Math.abs(dx) > 52) {
      const next = dx < 0
        ? (idx + 1) % HERO_PODCASTS.length
        : (idx - 1 + HERO_PODCASTS.length) % HERO_PODCASTS.length;
      goTo(next);
    }
    touchX.current = null;
  };

  return (
    <div
      onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}
      style={{ position:'relative', height:520, overflow:'hidden', flexShrink:0 }}
    >
      {/* Background image — slow zoom */}
      {HERO_PODCASTS.map((p, i) => (
        <div key={p.id} style={{
          position:'absolute', inset:0,
          opacity: i === idx ? 1 : 0,
          transition: 'opacity .7s ease',
          animation: i === idx ? `heroZoom ${INTERVAL}ms linear both` : 'none',
        }}>
          <img src={p.banner} alt="" style={{ width:'100%', height:'100%', objectFit:'cover' }}/>
        </div>
      ))}

      {/* Muted YouTube preview */}
      <MutedPreview ytId={current.heroYtId} visible={showPreview} />

      {/* Gradient overlays */}
      <div style={{
        position:'absolute', inset:0,
        background:'linear-gradient(to top, #08080C 0%, rgba(8,8,12,.65) 50%, rgba(8,8,12,.2) 80%, rgba(8,8,12,.5) 100%)',
        pointerEvents:'none',
      }}/>
      {/* Side vignettes */}
      <div style={{
        position:'absolute', inset:0,
        background:`radial-gradient(ellipse at 20% 70%, ${current.accent}18 0%, transparent 55%)`,
        pointerEvents:'none',
      }}/>

      {/* Status bar area */}
      <div style={{
        position:'absolute', top:16, left:20, right:20,
        display:'flex', alignItems:'center', justifyContent:'space-between',
        zIndex:20,
      }}>
        {/* ROP logo */}
        <div style={{
          fontSize:22, fontWeight:900, fontFamily:"'Syne',sans-serif",
          background:'linear-gradient(135deg,#4f46e5,#2563eb)',
          WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent',
          letterSpacing:'-.02em',
        }}>ROP</div>

        {/* Dots */}
        <div style={{ display:'flex', gap:6 }}>
          {HERO_PODCASTS.map((_,i) => (
            <div key={i} onClick={() => goTo(i)} style={{
              width: i===idx ? 20 : 6, height:6, borderRadius:3, cursor:'pointer',
              background: i===idx ? current.accent : 'rgba(255,255,255,.3)',
              boxShadow: i===idx ? `0 0 8px ${current.accent}` : 'none',
              transition:'all .35s ease',
            }}/>
          ))}
        </div>

        {/* Host thumbnail */}
        <div style={{
          width:40, height:40, borderRadius:20, overflow:'hidden',
          border:`2px solid ${current.accent}66`,
          boxShadow:`0 0 16px ${current.accent}55`,
        }}>
          <img src={current.hostPhoto} alt="" style={{ width:'100%', height:'100%', objectFit:'cover' }}/>
        </div>
      </div>

      {/* Preview / Live badges */}
      <div style={{ position:'absolute', top:76, left:20, display:'flex', gap:8, zIndex:20 }}>
        {(current.isNew || current.isUpdated) && (
          <span style={{
            padding:'3px 11px', borderRadius:99, fontSize:9.5, fontWeight:800,
            fontFamily:"'Syne',sans-serif", letterSpacing:'.07em', textTransform:'uppercase',
            color:'#fff',
            background: current.isNew
              ? 'linear-gradient(135deg,#4f46e5,#7c3aed)'
              : 'linear-gradient(135deg,#2563eb,#1d4ed8)',
            boxShadow: current.isNew
              ? '0 2px 12px rgba(79,70,229,.7)'
              : '0 2px 12px rgba(37,99,235,.7)',
          }}>
            {current.isNew ? '🆕 New Show' : '🔔 New Episode'}
          </span>
        )}
        {showPreview && (
          <span style={{
            padding:'3px 11px', borderRadius:99, fontSize:9.5, fontWeight:700,
            fontFamily:"'Syne',sans-serif", letterSpacing:'.07em', textTransform:'uppercase',
            color:'rgba(255,255,255,.8)',
            background:'rgba(0,0,0,.6)', backdropFilter:'blur(8px)',
            border:'1px solid rgba(255,255,255,.18)',
            display:'flex', alignItems:'center', gap:5,
          }}>
            <span style={{ width:6, height:6, borderRadius:3, background:'#ef4444', animation:'pulse 1.4s infinite' }}/>
            PREVIEW
          </span>
        )}
      </div>

      {/* Content */}
      <div style={{
        position:'absolute', bottom:0, left:0, right:0,
        padding:'0 20px 24px', zIndex:20,
      }}>
        <p style={{
          fontSize:10, letterSpacing:'.14em', textTransform:'uppercase',
          color:current.accent, fontFamily:"'Syne',sans-serif", fontWeight:700,
          marginBottom:7, animation:'slideUp .45s ease both',
        }}>{current.category}</p>

        <h1 style={{
          fontSize:28, fontWeight:900, color:'#fff', lineHeight:1.12,
          fontFamily:"'Syne',sans-serif", letterSpacing:'-.025em', marginBottom:8,
          textShadow:'0 2px 28px rgba(0,0,0,.6)',
          animation:'slideUp .45s .07s ease both',
        }}>{current.title}</h1>

        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:8, animation:'slideUp .45s .13s ease both' }}>
          <span style={{ fontSize:12.5, color:'rgba(255,255,255,.52)', fontFamily:"'DM Sans',sans-serif" }}>by {current.host}</span>
          <span style={{ width:3, height:3, borderRadius:2, background:'rgba(255,255,255,.25)' }}/>
          <span style={{ fontSize:12.5, color:'rgba(255,255,255,.52)' }}>{current.episodes.toLocaleString()} eps</span>
          <span style={{ width:3, height:3, borderRadius:2, background:'rgba(255,255,255,.25)' }}/>
          <span style={{ fontSize:12, color:'#fbbf24' }}>★ {current.rating}</span>
        </div>

        <p style={{
          fontSize:12.5, color:'rgba(255,255,255,.44)', lineHeight:1.62, marginBottom:20,
          fontFamily:"'DM Sans',sans-serif", maxWidth:310,
          display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden',
          animation:'slideUp .45s .19s ease both',
        }}>{current.desc}</p>

        {/* Waveform (static beauty when not previewing) */}
        {!showPreview && (
          <div style={{ marginBottom:16, animation:'fadeIn .6s ease both' }}>
            <SoundWave playing={true} accent={current.accent} bars={30} maxH={28} />
          </div>
        )}

        <div style={{ display:'flex', gap:10, animation:'slideUp .45s .25s ease both' }}>
          <button onClick={() => onPodcastTap(current)} style={{
            display:'flex', alignItems:'center', gap:8, padding:'12px 24px',
            background:'#fff', borderRadius:50, border:'none', cursor:'pointer',
            fontSize:13.5, fontWeight:700, fontFamily:"'Syne',sans-serif", color:'#08080C',
            boxShadow:'0 4px 22px rgba(0,0,0,.45)', transition:'transform .15s',
          }}
            onMouseEnter={e => e.currentTarget.style.transform='scale(1.03)'}
            onMouseLeave={e => e.currentTarget.style.transform='scale(1)'}
          >
            <PlayFill s={14} c="#08080C" /> Play
          </button>
          <button onClick={() => onAdd(current)} style={{
            display:'flex', alignItems:'center', gap:7, padding:'12px 20px',
            background:'rgba(255,255,255,.11)', borderRadius:50,
            border:'1px solid rgba(255,255,255,.22)', cursor:'pointer',
            fontSize:13.5, fontWeight:600, fontFamily:"'DM Sans',sans-serif", color:'#fff',
            backdropFilter:'blur(10px)', transition:'background .2s',
          }}
            onMouseEnter={e => e.currentTarget.style.background='rgba(255,255,255,.2)'}
            onMouseLeave={e => e.currentTarget.style.background='rgba(255,255,255,.11)'}
          >
            <PlusIcon s={14} c="#fff" /> Save
          </button>
        </div>
      </div>
    </div>
  );
}
