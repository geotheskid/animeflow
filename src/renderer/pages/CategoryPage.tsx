import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { animeApi, type AnimeResult } from '../api/animeApi';
import { AnimeCard } from '../components/AnimeCard';
import { useStore } from '../store/useStore';

export default function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const theme = useStore((s) => s.theme);
  const [anime, setAnime] = useState<AnimeResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState('');

  const titles: Record<string, string> = {
    trending: 'Trending', 'most-popular': 'Most Popular', 'most-favorite': 'Most Favorite',
    'top-airing': 'Top Airing', 'recently-completed': 'Recently Completed',
    'latest-episodes': 'Recently Updated',
  };

  useEffect(() => {
    let active = true;
    setAnime([]);
    setPage(1);
    setHasMore(false);
    setLoading(true);
    setError('');
    if (!slug) { setLoading(false); return; }
    animeApi.getCategory(slug, 1)
      .then(res => {
        if (!active) return;
        setAnime(res.animes || []);
        setHasMore(Boolean(res.hasNextPage));
      })
      .catch(e => { if (active) setError(e instanceof Error ? e.message : 'Could not load this category.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [slug]);

  const loadMore = async () => {
    if (!slug || !hasMore || loadingMore) return;
    setLoadingMore(true);
    try {
      const next = page + 1;
      const res = await animeApi.getCategory(slug, next);
      setAnime(prev => [...prev, ...(res.animes || [])]);
      setHasMore(Boolean(res.hasNextPage));
      setPage(next);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load more titles.');
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <div style={{ padding: 24, overflowY: 'auto', height: '100%' }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, color: theme.text, marginBottom: 20 }}>
        {titles[slug || ''] || slug}
      </h1>
      {error && <p role="alert" style={{ color: '#fca5a5', fontSize: 13 }}>{error}</p>}
      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 16 }}>
          {Array.from({ length: 18 }).map((_, i) => <div key={i} className="skeleton" style={{ aspectRatio: '3/4', borderRadius: theme.radius }} />)}
        </div>
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 16 }}>
            {anime.map((a, i) => <AnimeCard key={a.id} anime={a} index={i} />)}
          </div>
          {!anime.length && !error && <p style={{ color: 'var(--text-dim)' }}>No titles found in this category.</p>}
          {hasMore && <div style={{ display: 'flex', justifyContent: 'center', marginTop: 24 }}>
            <button onClick={loadMore} disabled={loadingMore} style={{ padding: '10px 32px', borderRadius: theme.radius, background: theme.primary, color: '#fff', fontWeight: 600, fontSize: 14, opacity: loadingMore ? 0.6 : 1 }}>
              {loadingMore ? 'Loading…' : 'Load More'}
            </button>
          </div>}
        </>
      )}
    </div>
  );
}
