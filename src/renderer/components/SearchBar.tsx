import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { animeApi } from '../api/animeApi';

interface Suggestion {
  id: string;
  name: string;
  poster: string;
  jname: string;
}

export default function SearchBar() {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const nav = useNavigate();
  const timer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const onChange = (v: string) => {
    setQuery(v);
    clearTimeout(timer.current);
    if (v.length < 2) { setSuggestions([]); setOpen(false); return; }
    timer.current = setTimeout(async () => {
      try {
        const r = await animeApi.suggest(v);
        setSuggestions(r.suggestions || []);
        setOpen(true);
      } catch { setSuggestions([]); }
    }, 300);
  };

  const go = (id: string) => { setOpen(false); setQuery(''); nav(`/anime/${id}`); };
  const submit = () => { if (query.trim()) { setOpen(false); nav(`/search?q=${encodeURIComponent(query.trim())}`); setQuery(''); } };

  return (
    <div ref={ref} style={{ position: 'relative', width: '100%', maxWidth: 480 }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8, background: 'var(--surface)',
        borderRadius: 'var(--radius)', padding: '8px 14px', border: '1px solid rgba(255,255,255,0.06)'
      }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-dim)" strokeWidth="2">
          <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
        </svg>
        <input
          value={query} onChange={e => onChange(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && submit()}
          placeholder="Search anime..."
          style={{
            flex: 1, background: 'none', border: 'none', outline: 'none',
            color: 'var(--text)', fontSize: 14, fontFamily: 'var(--font)'
          }}
        />
      </div>
      {open && suggestions.length > 0 && (
        <div style={{
          position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 4,
          background: 'var(--surface)', borderRadius: 'var(--radius)',
          border: '1px solid rgba(255,255,255,0.08)', overflow: 'hidden', zIndex: 100,
          boxShadow: '0 12px 40px rgba(0,0,0,0.5)'
        }}>
          {suggestions.slice(0, 8).map(s => (
            <div key={s.id} onClick={() => go(s.id)} style={{
              display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px',
              cursor: 'pointer', transition: 'background 0.15s'
            }} onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
               onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
              <img src={s.poster} alt="" style={{ width: 36, height: 50, borderRadius: 4, objectFit: 'cover' }}/>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ color: 'var(--text)', fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.name}</div>
                <div style={{ color: 'var(--text-dim)', fontSize: 11 }}>{s.jname}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
