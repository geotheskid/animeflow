import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { animeApi, type AnimeResult } from '../api/animeApi';
import { AnimeCard } from '../components/AnimeCard';

export default function SearchPage() {
  const [params] = useSearchParams();
  const q = params.get('q') || '';
  const [results, setResults] = useState<AnimeResult[]>([]);
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!q) return;
    setLoading(true);
    setPage(1);
    animeApi.search(q, 1).then(r => {
      setResults(r.animes || []);
      setHasNext(r.hasNextPage || false);
    }).catch(() => setResults([])).finally(() => setLoading(false));
  }, [q]);

  const loadMore = async () => {
    const next = page + 1;
    setLoading(true);
    try {
      const r = await animeApi.search(q, next);
      setResults(prev => [...prev, ...(r.animes || [])]);
      setHasNext(r.hasNextPage || false);
      setPage(next);
    } catch {}
    setLoading(false);
  };

  return (
    <div style={{ padding: '20px 28px', overflowY: 'auto', height: '100%' }}>
      <h2 style={{ color: 'var(--text)', fontSize: 20, marginBottom: 20 }}>
        {q ? `Results for "${q}"` : 'Search'}
      </h2>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 16 }}>
        {results.map((a, i) => <AnimeCard key={a.id} anime={a} index={i} />)}
        {loading && Array.from({ length: 12 }).map((_, i) => (
          <div key={`sk-${i}`} className="skeleton" style={{ aspectRatio: '3/4', borderRadius: 'var(--radius)' }} />
        ))}
      </div>

      {!loading && results.length === 0 && q && (
        <div style={{ textAlign: 'center', color: 'var(--text-dim)', marginTop: 60, fontSize: 15 }}>
          No results found for "{q}"
        </div>
      )}

      {hasNext && !loading && (
        <div style={{ textAlign: 'center', marginTop: 24 }}>
          <button onClick={loadMore} style={{
            background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius)',
            padding: '10px 28px', cursor: 'pointer', fontSize: 14, fontFamily: 'var(--font)'
          }}>Load More</button>
        </div>
      )}
    </div>
  );
}
