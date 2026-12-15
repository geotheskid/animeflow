import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { animeApi, type AnimeInfo } from '../api/animeApi';
import { useStore } from '../store/useStore';

export default function AnimePage() {
  const { id } = useParams<{ id: string }>();
  const [info, setInfo] = useState<AnimeInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { addToWatchlist, removeFromWatchlist, watchlist } = useStore();
  const inList = watchlist.some(w => w.animeId === id);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    setError('');
    animeApi.getAnimeInfo(id)
      .then(result => { if (active) setInfo(result); })
      .catch(e => { if (active) setError(e instanceof Error ? e.message : 'Could not load anime details.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  if (loading) return (
    <div style={{ padding: 24 }}>
      <div className="skeleton" style={{ width: '100%', height: 300, borderRadius: 'var(--radius)' }} />
    </div>
  );
  if (!info) return (
    <div style={{ padding: 40, color: 'var(--text-dim)' }}>
      <h2 style={{ color: 'var(--text)' }}>Unable to load anime</h2>
      <p>{error || 'This title may no longer be available in the catalogue.'}</p>
    </div>
  );

  const a = info.anime.info;
  const more = info.anime.moreInfo;
  const toggleWatchlist = () => {
    if (inList) removeFromWatchlist(a.id);
    else addToWatchlist({ animeId: a.id, name: a.name, poster: a.poster, addedAt: Date.now() });
  };
  const providers = info.externalLinks || [];

  return (
    <div style={{ overflowY: 'auto', height: '100%' }}>
      <div style={{ position: 'relative', minHeight: 320, overflow: 'hidden', background: 'var(--surface)' }}>
        {a.banner && <img src={a.banner} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(2px) brightness(0.35)' }} />}
        <div style={{ position: 'relative', display: 'flex', gap: 24, padding: '40px 28px', alignItems: 'flex-end', minHeight: 320, boxSizing: 'border-box' }}>
          {a.poster && <img src={a.poster} alt="" style={{ width: 160, height: 230, borderRadius: 'var(--radius)', objectFit: 'cover', boxShadow: '0 8px 30px rgba(0,0,0,0.5)' }} />}
          <div style={{ flex: 1, minWidth: 0 }}>
            <h1 style={{ color: '#fff', fontSize: 24, margin: 0, lineHeight: 1.3 }}>{a.name}</h1>
            <div style={{ color: 'rgba(255,255,255,0.75)', fontSize: 13, marginTop: 8, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {a.stats?.type && <span>{a.stats.type}</span>}
              {a.stats?.rating && <span>★ {a.stats.rating}/10</span>}
              {a.stats?.episodes?.sub ? <span>{a.stats.episodes.sub} episodes</span> : null}
              {a.stats?.duration && <span>{a.stats.duration}</span>}
              {more?.aired && <span>{more.aired}</span>}
            </div>
            <div style={{ marginTop: 14, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button onClick={toggleWatchlist} style={{
                background: inList ? 'var(--primary)' : 'rgba(255,255,255,0.12)', color: '#fff',
                border: '1px solid rgba(255,255,255,0.15)', borderRadius: 'var(--radius)',
                padding: '10px 20px', cursor: 'pointer', fontSize: 14, fontFamily: 'var(--font)'
              }}>{inList ? '✓ In Watchlist' : '+ Watchlist'}</button>
            </div>
          </div>
        </div>
      </div>

      <div style={{ padding: '22px 28px' }}>
        {a.description && <p style={{ color: 'var(--text-dim)', fontSize: 14, lineHeight: 1.7, margin: '0 0 22px', maxWidth: 850 }}
          dangerouslySetInnerHTML={{ __html: a.description }} />}
        <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', marginBottom: 26, fontSize: 13 }}>
          {more?.status && <div><span style={{ color: 'var(--text-dim)' }}>Status: </span><span style={{ color: 'var(--text)' }}>{more.status.replaceAll('_', ' ')}</span></div>}
          {more?.genres?.length ? <div><span style={{ color: 'var(--text-dim)' }}>Genres: </span><span style={{ color: 'var(--text)' }}>{more.genres.join(', ')}</span></div> : null}
          {more?.studios && <div><span style={{ color: 'var(--text-dim)' }}>Studios: </span><span style={{ color: 'var(--text)' }}>{more.studios}</span></div>}
        </div>

        <section style={{ maxWidth: 900 }}>
          <h3 style={{ color: 'var(--text)', fontSize: 17, marginBottom: 8 }}>Where to watch</h3>
          <p style={{ color: 'var(--text-dim)', fontSize: 13, lineHeight: 1.6, marginTop: 0 }}>
            AnimeFlow uses catalogue information from AniList. Choose an official service below to check whether this title is available in your region.
          </p>
          {providers.length ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {providers.map((provider, index) => (
                <a key={provider.url + index} href={provider.url} target="_blank" rel="noopener noreferrer"
                  style={{ display: 'inline-flex', alignItems: 'center', padding: '10px 16px', borderRadius: 'var(--radius)', background: 'var(--surface)', color: 'var(--text)', border: '1px solid rgba(255,255,255,0.08)', textDecoration: 'none', fontSize: 13 }}>
                  {provider.site} ↗
                </a>
              ))}
            </div>
          ) : (
            <div style={{ color: 'var(--text-dim)', background: 'var(--surface)', borderRadius: 'var(--radius)', padding: 14, fontSize: 13 }}>
              No provider links are listed for this title yet.
            </div>
          )}
        </section>
        <p style={{ color: 'var(--text-dim)', fontSize: 11, marginTop: 24 }}>Catalogue data provided by AniList. Provider availability and playback are handled by each service.</p>
      </div>
    </div>
  );
}
