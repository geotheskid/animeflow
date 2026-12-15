import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { animeApi, type AnimeInfo } from '../api/animeApi';
import { useStore } from '../store/useStore';

interface Episode { title: string; episodeId: string; number: number; isFiller: boolean }

export default function AnimePage() {
  const { id } = useParams<{ id: string }>();
  const nav = useNavigate();
  const [info, setInfo] = useState<AnimeInfo | null>(null);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [loading, setLoading] = useState(true);
  const { addToWatchlist, removeFromWatchlist, watchlist } = useStore();
  const inList = watchlist.some(w => w.animeId === id);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    Promise.all([animeApi.getAnimeInfo(id), animeApi.getEpisodes(id)])
      .then(([i, e]) => { setInfo(i); setEpisodes(e.episodes || []); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div style={{ padding: '20px 28px' }}>
      <div className="skeleton" style={{ width: '100%', height: 300, borderRadius: 'var(--radius)', marginBottom: 20 }} />
    </div>
  );
  if (!info) return <div style={{ padding: 40, color: 'var(--text-dim)' }}>Anime not found</div>;

  const a = info.anime.info;
  const more = info.anime.moreInfo;

  const toggleWatchlist = () => {
    if (inList) removeFromWatchlist(a.id);
    else addToWatchlist({ animeId: a.id, name: a.name, poster: a.poster, addedAt: Date.now() });
  };

  // Build info entries from moreInfo, handling genres array
  const infoEntries: [string, string][] = [];
  if (more) {
    Object.entries(more).forEach(([k, v]) => {
      if (v === undefined || v === null) return;
      if (Array.isArray(v)) infoEntries.push([k, v.join(', ')]);
      else infoEntries.push([k, String(v)]);
    });
  }

  return (
    <div style={{ overflowY: 'auto', height: '100%' }}>
      {/* Banner */}
      <div style={{ position: 'relative', height: 320, overflow: 'hidden' }}>
        <img src={a.poster} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(30px) brightness(0.4)', transform: 'scale(1.2)' }} />
        <div style={{ position: 'absolute', inset: 0, display: 'flex', gap: 24, padding: '40px 28px', alignItems: 'flex-end' }}>
          <img src={a.poster} alt="" style={{ width: 160, height: 230, borderRadius: 'var(--radius)', objectFit: 'cover', boxShadow: '0 8px 30px rgba(0,0,0,0.5)' }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <h1 style={{ color: '#fff', fontSize: 24, margin: 0, lineHeight: 1.3 }}>{a.name}</h1>
            <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 6, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {a.stats?.type && <span>{a.stats.type}</span>}
              {a.stats?.rating && <span>⭐ {a.stats.rating}</span>}
              {a.stats?.quality && <span>{a.stats.quality}</span>}
              {a.stats?.duration && <span>{a.stats.duration}</span>}
              {more?.aired && <span>{more.aired}</span>}
            </div>
            <div style={{ marginTop: 12, display: 'flex', gap: 10 }}>
              {episodes.length > 0 && (
                <button onClick={() => nav(`/watch/${id}/${episodes[0].episodeId}`)} style={{
                  background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius)',
                  padding: '10px 24px', cursor: 'pointer', fontSize: 14, fontFamily: 'var(--font)', display: 'flex', alignItems: 'center', gap: 6
                }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="5,3 19,12 5,21"/></svg>
                  Watch Now
                </button>
              )}
              <button onClick={toggleWatchlist} style={{
                background: inList ? 'var(--primary)' : 'rgba(255,255,255,0.1)', color: '#fff', border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 'var(--radius)', padding: '10px 20px', cursor: 'pointer', fontSize: 14, fontFamily: 'var(--font)'
              }}>
                {inList ? '✓ In Watchlist' : '+ Watchlist'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div style={{ padding: '20px 28px' }}>
        {/* Description */}
        {a.description && (
          <p style={{ color: 'var(--text-dim)', fontSize: 14, lineHeight: 1.7, marginBottom: 24, maxWidth: 700 }}>
            {a.description}
          </p>
        )}

        {/* Info tags */}
        <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', marginBottom: 28, fontSize: 13 }}>
          {infoEntries.map(([k, v]) => (
            <div key={k}>
              <span style={{ color: 'var(--text-dim)' }}>{k}: </span>
              <span style={{ color: 'var(--text)' }}>{v}</span>
            </div>
          ))}
        </div>

        {/* Seasons */}
        {info.seasons && info.seasons.length > 1 && (
          <div style={{ marginBottom: 28 }}>
            <h3 style={{ color: 'var(--text)', fontSize: 16, marginBottom: 10 }}>Seasons</h3>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {info.seasons.map(s => (
                <button key={s.id} onClick={() => nav(`/anime/${s.id}`)} style={{
                  background: s.isCurrent ? 'var(--primary)' : 'var(--surface)', color: 'var(--text)',
                  border: 'none', borderRadius: 'var(--radius)', padding: '6px 14px', cursor: 'pointer',
                  fontSize: 13, fontFamily: 'var(--font)'
                }}>{s.title || s.name}</button>
              ))}
            </div>
          </div>
        )}

        {/* Episodes */}
        <h3 style={{ color: 'var(--text)', fontSize: 16, marginBottom: 10 }}>
          Episodes ({episodes.length})
          {a.stats?.episodes?.sub && <span style={{ color: 'var(--text-dim)', fontSize: 12, marginLeft: 8 }}>SUB: {a.stats.episodes.sub}</span>}
          {a.stats?.episodes?.dub && <span style={{ color: 'var(--text-dim)', fontSize: 12, marginLeft: 8 }}>DUB: {a.stats.episodes.dub}</span>}
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(56px, 1fr))', gap: 6 }}>
          {episodes.map(ep => (
            <button key={ep.episodeId} onClick={() => nav(`/watch/${id}/${ep.episodeId}`)} style={{
              background: ep.isFiller ? 'rgba(255,165,0,0.15)' : 'var(--surface)',
              color: 'var(--text)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 6,
              padding: '8px 4px', cursor: 'pointer', fontSize: 13, fontFamily: 'var(--font)',
              transition: 'background 0.15s'
            }}
            onMouseEnter={e => (e.currentTarget.style.background = 'var(--primary)')}
            onMouseLeave={e => (e.currentTarget.style.background = ep.isFiller ? 'rgba(255,165,0,0.15)' : 'var(--surface)')}
            title={ep.title}
            >{ep.number}</button>
          ))}
        </div>
      </div>
    </div>
  );
}
