import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';

export default function HistoryPage() {
  const { history, clearHistory } = useStore();
  const nav = useNavigate();

  return (
    <div style={{ padding: '20px 28px', overflowY: 'auto', height: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={{ color: 'var(--text)', fontSize: 20, margin: 0 }}>History ({history.length})</h2>
        {history.length > 0 && (
          <button onClick={clearHistory} style={{
            background: 'rgba(239,68,68,0.15)', color: '#ef4444', border: 'none',
            borderRadius: 'var(--radius)', padding: '6px 16px', cursor: 'pointer', fontSize: 13, fontFamily: 'var(--font)'
          }}>Clear All</button>
        )}
      </div>

      {history.length === 0 ? (
        <div style={{ textAlign: 'center', color: 'var(--text-dim)', marginTop: 60, fontSize: 15 }}>
          No watch history yet
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {history.map(h => (
            <div key={`${h.animeId}-${h.episodeId}-${h.watchedAt}`}
              onClick={() => nav(`/watch/${h.animeId}/${h.episodeId}`)}
              style={{
                display: 'flex', alignItems: 'center', gap: 14, padding: '10px 14px',
                background: 'var(--surface)', borderRadius: 'var(--radius)', cursor: 'pointer',
                transition: 'background 0.15s'
              }}
              onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.06)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'var(--surface)')}
            >
              <div style={{ position: 'relative', width: 60, height: 80, flexShrink: 0 }}>
                <img src={h.poster} alt="" style={{ width: '100%', height: '100%', borderRadius: 6, objectFit: 'cover' }} />
                {h.progress > 0 && (
                  <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 3, background: 'rgba(0,0,0,0.5)', borderRadius: '0 0 6px 6px' }}>
                    <div style={{ height: '100%', width: `${h.progress * 100}%`, background: 'var(--primary)', borderRadius: '0 0 6px 6px' }} />
                  </div>
                )}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ color: 'var(--text)', fontSize: 14, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{h.animeName}</div>
                <div style={{ color: 'var(--text-dim)', fontSize: 12, marginTop: 2 }}>Episode {h.episodeNumber}</div>
                <div style={{ color: 'var(--text-dim)', fontSize: 11, marginTop: 4 }}>{new Date(h.watchedAt).toLocaleDateString()}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
