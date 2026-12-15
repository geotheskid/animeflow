import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { animeApi, type EpisodeServers, type StreamSource } from '../api/animeApi';
import { VideoPlayer } from '../components/VideoPlayer';
import { useStore } from '../store/useStore';

interface Episode { title: string; episodeId: string; number: number; isFiller: boolean }

export default function WatchPage() {
  const { animeId, episodeId } = useParams<{ animeId: string; episodeId: string }>();
  const nav = useNavigate();
  const [servers, setServers] = useState<EpisodeServers | null>(null);
  const [source, setSource] = useState<StreamSource | null>(null);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [category, setCategory] = useState<'sub' | 'dub'>('sub');
  const [serverName, setServerName] = useState('hd-1');
  const [loading, setLoading] = useState(true);
  const [animeInfo, setAnimeInfo] = useState<any>(null);
  const { setPlayerState } = useStore();

  const fullEpId = episodeId || '';

  useEffect(() => {
    if (!animeId) return;
    animeApi.getAnimeInfo(animeId).then(i => setAnimeInfo(i?.anime?.info)).catch(() => {});
    animeApi.getEpisodes(animeId).then(e => setEpisodes(e.episodes || [])).catch(() => {});
  }, [animeId]);

  useEffect(() => {
    if (!fullEpId) return;
    setLoading(true);
    animeApi.getServers(fullEpId).then(s => {
      setServers(s);
      const hasDub = s.dub && s.dub.length > 0;
      const hasSub = s.sub && s.sub.length > 0;
      if (category === 'dub' && !hasDub && hasSub) setCategory('sub');
      if (category === 'sub' && !hasSub && hasDub) setCategory('dub');
    }).catch(console.error);
  }, [fullEpId]);

  useEffect(() => {
    if (!fullEpId) return;
    setLoading(true);
    animeApi.getSource(fullEpId, serverName, category)
      .then(s => {
        setSource(s);
        setPlayerState({
          playing: true,
          animeId: animeId || '',
          animeName: animeInfo?.name || '',
          animePoster: animeInfo?.poster || '',
          episodeId: fullEpId,
          episodeNumber: episodes.find(e => e.episodeId === fullEpId)?.number || 0,
          streamUrl: s.sources?.[0]?.url || '',
          subtitles: s.subtitles || [],
          category, serverName
        });
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [fullEpId, serverName, category]);

  const currentEpNum = episodes.find(e => e.episodeId === fullEpId)?.number || 0;
  const prevEp = episodes.find(e => e.number === currentEpNum - 1);
  const nextEp = episodes.find(e => e.number === currentEpNum + 1);

  return (
    <div style={{ display: 'flex', height: '100%', overflow: 'hidden' }}>
      {/* Player area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <div style={{ position: 'relative', width: '100%', aspectRatio: '16/9', background: '#000', flexShrink: 0 }}>
          {source?.sources?.[0]?.url ? (
            <VideoPlayer />
          ) : loading ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-dim)' }}>
              <div className="skeleton" style={{ width: 48, height: 48, borderRadius: '50%' }} />
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-dim)' }}>
              No source available
            </div>
          )}
        </div>

        {/* Controls bar */}
        <div style={{ padding: '12px 20px', display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          {/* Category toggle */}
          <div style={{ display: 'flex', borderRadius: 'var(--radius)', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)' }}>
            {(['sub', 'dub'] as const).map(c => (
              <button key={c} onClick={() => setCategory(c)} disabled={!servers?.[c]?.length} style={{
                padding: '6px 16px', background: category === c ? 'var(--primary)' : 'transparent',
                color: category === c ? '#fff' : 'var(--text-dim)', border: 'none', cursor: servers?.[c]?.length ? 'pointer' : 'not-allowed',
                fontSize: 13, fontFamily: 'var(--font)', textTransform: 'uppercase', opacity: servers?.[c]?.length ? 1 : 0.4
              }}>{c}</button>
            ))}
          </div>

          {/* Server selector */}
          <div style={{ display: 'flex', gap: 6 }}>
            {(servers?.[category] || []).map(s => (
              <button key={s.serverName} onClick={() => setServerName(s.serverName)} style={{
                padding: '6px 14px', background: serverName === s.serverName ? 'var(--primary)' : 'var(--surface)',
                color: 'var(--text)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 'var(--radius)',
                cursor: 'pointer', fontSize: 12, fontFamily: 'var(--font)'
              }}>{s.serverName}</button>
            ))}
          </div>

          <div style={{ flex: 1 }} />

          {/* Prev / Next */}
          {prevEp && <button onClick={() => nav(`/watch/${animeId}/${prevEp.episodeId}`)} style={{
            background: 'var(--surface)', color: 'var(--text)', border: 'none', borderRadius: 'var(--radius)',
            padding: '6px 14px', cursor: 'pointer', fontSize: 13, fontFamily: 'var(--font)'
          }}>← Prev</button>}
          {nextEp && <button onClick={() => nav(`/watch/${animeId}/${nextEp.episodeId}`)} style={{
            background: 'var(--surface)', color: 'var(--text)', border: 'none', borderRadius: 'var(--radius)',
            padding: '6px 14px', cursor: 'pointer', fontSize: 13, fontFamily: 'var(--font)'
          }}>Next →</button>}
        </div>

        {/* Anime info below player */}
        <div style={{ padding: '16px 20px', overflowY: 'auto', flex: 1 }}>
          <h2 style={{ color: 'var(--text)', fontSize: 18, margin: 0, cursor: 'pointer' }} onClick={() => nav(`/anime/${animeId}`)}>
            {animeInfo?.name || animeId}
          </h2>
          <div style={{ color: 'var(--text-dim)', fontSize: 13, marginTop: 4 }}>
            Episode {currentEpNum} {episodes.find(e => e.episodeId === fullEpId)?.title && `· ${episodes.find(e => e.episodeId === fullEpId)?.title}`}
          </div>
        </div>
      </div>

      {/* Episode sidebar */}
      <div style={{ width: 260, borderLeft: '1px solid rgba(255,255,255,0.06)', overflowY: 'auto', flexShrink: 0 }}>
        <div style={{ padding: '12px 14px', borderBottom: '1px solid rgba(255,255,255,0.06)', color: 'var(--text)', fontSize: 14, fontWeight: 600 }}>
          Episodes ({episodes.length})
        </div>
        {episodes.map(ep => (
          <div key={ep.episodeId} onClick={() => nav(`/watch/${animeId}/${ep.episodeId}`)} style={{
            padding: '10px 14px', cursor: 'pointer', borderLeft: ep.episodeId === fullEpId ? '3px solid var(--primary)' : '3px solid transparent',
            background: ep.episodeId === fullEpId ? 'rgba(255,255,255,0.04)' : 'transparent',
            transition: 'background 0.15s'
          }}
          onMouseEnter={e => { if (ep.episodeId !== fullEpId) e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; }}
          onMouseLeave={e => { if (ep.episodeId !== fullEpId) e.currentTarget.style.background = 'transparent'; }}
          >
            <div style={{ color: ep.episodeId === fullEpId ? 'var(--primary)' : 'var(--text)', fontSize: 13 }}>
              Ep {ep.number}
              {ep.isFiller && <span style={{ color: '#f59e0b', marginLeft: 6, fontSize: 11 }}>FILLER</span>}
            </div>
            {ep.title && <div style={{ color: 'var(--text-dim)', fontSize: 12, marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{ep.title}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}
