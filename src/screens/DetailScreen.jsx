import { useState } from 'react';
import { getEpisodes } from '../data/podcasts.js';
import { PlayFill, PlusIcon, SpotifyLogo, YTLogo, HeartIcon } from '../components/Icons.jsx';

export default function DetailScreen({ podcast:p, onBack, onPlay, onAddToCollection, collections }) {
  const [following, setFollowing] = useState(false);
  const [liked, setLiked] = useState(false);
  const episodes = getEpisodes(p);
  const saved = collections.some(c => c.podcasts.find(x => x.id === p.id));

  return (
    <div style={{ paddingBottom:120, animation:'fadeIn .38s ease both' }}>
      {/* Banner */}
      <div style={{ position:'relative', height:310, flexShrink:0 }}>
        <img src={p.banner} alt="" style={{ width:'100%', height:'100%', objectFit:'cover', display:'block' }}/>
        <div style={{ position:'absolute', inset:0, background:'linear-gradient(to top, #08080C 0%, rgba(8,8,12,.22) 65%, rgba(8,8,12,.5) 100%)' }}/>
        <div style={{ position:'absolute', inset:0, background:`radial-gradient(ellipse at 30% 50%,${p.accent}1A 0%,transparent 60%)` }}/>

        {/* Badge */}
        {(p.isNew || p.isUpdated) && (
          <span style={{
            position:'absolute', top:60, left:64,
            padding:'4px 12px', borderRadius:99, fontSize:9.5, fontWeight:800,
            fontFamily:"'Syne',sans-serif", letterSpacing:'.07em', textTransform:'uppercase', color:'#fff',
            background: p.isNew ? 'linear-gradient(135deg,#4f46e5,#7c3aed)' : 'linear-gradient(135deg,#2563eb,#1d4ed8)',
            boxShadow:`0 2px 12px ${p.isNew?'rgba(79,70,229,.7)':'rgba(37,99,235,.7)'}`,
          }}>
            {p.isNew ? '🆕 New Show' : '🔔 New Episode'}
          </span>
        )}

        {/* Back */}
        <button onClick={onBack} style={{
          position:'absolute', top:54, left:16,
          width:38, height:38, borderRadius:14,
          background:'rgba(0,0,0,.6)', backdropFilter:'blur(16px)',
          border:'1px solid rgba(255,255,255,.15)', color:'#fff',
          fontSize:20, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center',
        }}>‹</button>
      </div>

      <div style={{ padding:'0 20px', marginTop:-60, position:'relative', zIndex:2 }}>
        {/* Host + title */}
        <div style={{ display:'flex', gap:16, alignItems:'flex-end', marginBottom:16 }}>
          <div style={{
            width:88, height:88, borderRadius:44, overflow:'hidden',
            border:'4px solid #08080C',
            boxShadow:`0 8px 28px rgba(0,0,0,.6), 0 0 0 2px ${p.accent}44`,
            flexShrink:0,
          }}>
            <img src={p.hostPhoto} alt={p.host} style={{ width:'100%', height:'100%', objectFit:'cover' }}/>
          </div>
          <div style={{ flex:1, paddingBottom:4 }}>
            <div style={{ fontSize:9.5, letterSpacing:'.12em', textTransform:'uppercase', color:p.accent, fontFamily:"'Syne',sans-serif", fontWeight:800, marginBottom:4 }}>{p.category}</div>
            <div style={{ fontSize:20, fontWeight:900, color:'#fff', fontFamily:"'Syne',sans-serif", lineHeight:1.2 }}>{p.title}</div>
          </div>
        </div>

        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:10 }}>
          <span style={{ fontSize:13, color:'rgba(255,255,255,.45)', fontFamily:"'DM Sans',sans-serif" }}>by {p.host}</span>
          <span style={{ width:3, height:3, borderRadius:2, background:'rgba(255,255,255,.22)' }}/>
          <span style={{ fontSize:11, color:'#fbbf24' }}>{'★'.repeat(Math.round(p.rating))}</span>
          <span style={{ fontSize:12, color:'rgba(255,255,255,.4)', fontFamily:"'DM Sans',sans-serif" }}>{p.rating}</span>
          <span style={{ width:3, height:3, borderRadius:2, background:'rgba(255,255,255,.22)' }}/>
          <span style={{ fontSize:12, color:'rgba(255,255,255,.4)', fontFamily:"'DM Sans',sans-serif" }}>{p.episodes} eps</span>
        </div>

        <p style={{ fontSize:13.5, color:'rgba(255,255,255,.48)', fontFamily:"'DM Sans',sans-serif", lineHeight:1.65, marginBottom:22 }}>
          {p.desc}
        </p>

        {/* Action row */}
        <div style={{ display:'flex', gap:10, marginBottom:20 }}>
          <button onClick={() => onPlay(p, getEpisodes(p)[0])} style={{
            flex:1, padding:'14px', borderRadius:50,
            background:`linear-gradient(135deg,${p.accent},${p.accent}cc)`,
            border:'none', color:'#fff', fontSize:15, fontFamily:"'Syne',sans-serif",
            fontWeight:800, cursor:'pointer',
            boxShadow:`0 8px 26px ${p.accent}55`,
            display:'flex', alignItems:'center', justifyContent:'center', gap:8,
            transition:'transform .15s',
          }}
            onMouseEnter={e => e.currentTarget.style.transform='scale(1.02)'}
            onMouseLeave={e => e.currentTarget.style.transform='scale(1)'}
          >
            <PlayFill s={15}/> Play Latest
          </button>
          <button onClick={() => setFollowing(f => !f)} style={{
            padding:'14px 18px', borderRadius:50,
            background: following ? 'rgba(255,255,255,.12)' : 'transparent',
            border:'1px solid rgba(255,255,255,.22)',
            color:'#fff', fontSize:13, fontFamily:"'DM Sans',sans-serif",
            fontWeight:700, cursor:'pointer', transition:'all .2s',
          }}>
            {following ? '✓ Following' : 'Follow'}
          </button>
          <button onClick={() => onAddToCollection(p)} style={{
            width:50, height:50, borderRadius:25,
            background: saved ? 'rgba(79,70,229,.2)' : 'rgba(255,255,255,.08)',
            border:`1px solid ${saved ? '#818cf8' : 'rgba(255,255,255,.14)'}`,
            cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center',
            transition:'all .2s',
          }}>
            <PlusIcon s={20} c={saved ? '#818cf8' : 'rgba(255,255,255,.45)'}/>
          </button>
        </div>

        {/* Streaming links */}
        <div style={{ marginBottom:28 }}>
          <div style={{ fontSize:11, fontWeight:800, color:'rgba(255,255,255,.3)', fontFamily:"'Syne',sans-serif", letterSpacing:'.08em', textTransform:'uppercase', marginBottom:10 }}>
            Also available on
          </div>
          <div style={{ display:'flex', gap:10 }}>
            <a href={p.spotify} target="_blank" rel="noopener noreferrer" style={{
              flex:1, display:'flex', alignItems:'center', justifyContent:'center', gap:8, padding:'12px 0',
              background:'rgba(30,215,96,.1)', border:'1px solid rgba(30,215,96,.28)', borderRadius:16,
              textDecoration:'none', transition:'background .2s',
            }}
              onMouseEnter={e => e.currentTarget.style.background='rgba(30,215,96,.2)'}
              onMouseLeave={e => e.currentTarget.style.background='rgba(30,215,96,.1)'}
            >
              <SpotifyLogo s={20}/>
              <span style={{ fontSize:13, fontWeight:700, color:'#1ED760', fontFamily:"'DM Sans',sans-serif" }}>Spotify</span>
            </a>
            <a href={p.youtube} target="_blank" rel="noopener noreferrer" style={{
              flex:1, display:'flex', alignItems:'center', justifyContent:'center', gap:8, padding:'12px 0',
              background:'rgba(255,0,0,.1)', border:'1px solid rgba(255,0,0,.25)', borderRadius:16,
              textDecoration:'none', transition:'background .2s',
            }}
              onMouseEnter={e => e.currentTarget.style.background='rgba(255,0,0,.2)'}
              onMouseLeave={e => e.currentTarget.style.background='rgba(255,0,0,.1)'}
            >
              <YTLogo s={20}/>
              <span style={{ fontSize:13, fontWeight:700, color:'#FF4444', fontFamily:"'DM Sans',sans-serif" }}>YouTube</span>
            </a>
          </div>
        </div>

        {/* Episodes */}
        <div style={{ fontSize:18, fontWeight:800, color:'#fff', fontFamily:"'Syne',sans-serif", letterSpacing:'-.01em', marginBottom:16 }}>
          Episodes
        </div>
        {episodes.map((ep, idx) => (
          <div key={ep.id} onClick={() => onPlay(p, ep)} style={{
            display:'flex', gap:14, padding:'13px 0',
            borderBottom:'1px solid rgba(255,255,255,.05)', cursor:'pointer',
            transition:'background .15s',
          }}>
            <div style={{ width:54, height:54, borderRadius:14, overflow:'hidden', flexShrink:0, position:'relative' }}>
              <img src={p.hostPhoto} alt="" style={{ width:'100%', height:'100%', objectFit:'cover' }}/>
              {idx === 0 && (
                <div style={{ position:'absolute', inset:0, background:`${p.accent}66`, display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <PlayFill s={15}/>
                </div>
              )}
            </div>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:14, fontWeight:700, color:'#fff', fontFamily:"'Syne',sans-serif", marginBottom:4 }}>{ep.title}</div>
              <div style={{ fontSize:11.5, color:'rgba(255,255,255,.38)', fontFamily:"'DM Sans',sans-serif" }}>{ep.date} · {ep.duration}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
