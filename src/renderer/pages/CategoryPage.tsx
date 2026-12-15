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
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const titles: Record<string, string> = {
    trending: 'Trending',
    'most-popular': 'Most Popular',
    'most-favorite': 'Most Favorite',
    'top-airing': 'Top Airing',
    'recently-completed': 'Recently Completed',
    'latest-episodes': 'Latest Episodes',
  };

  useEffect(() => {
    setAnime([]);
    setPage(1);
    setHasMore(true);
    setLoading(true);
    if (!slug) return;
    animeApi.getCategory(slug, 1).then((res: any) => {
      setAnime(res.data?.animes || []);
      setHasMore(res.data?.hasNextPage ?? false);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [slug]);

  const loadMore = () => {
    if (!slug || !hasMore) return;
    const next = page + 1;
    animeApi.getCategory(slug, next).then((res: any) => {
      setAnime(prev => [...prev, ...(res.data?.animes || [])]);
      setHasMore(res.data?.hasNextPage ?? false);
      setPage(next);
    });
  };

  return (
    <div style={{ padding: 24, overflowY: 'auto', height: '100%' }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, color: theme.text, marginBottom: 20 }}>
        {titles[slug || ''] || slug}
      </h1>

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 16 }}>
          {Array.from({ length: 18 }).map((_, i) => (
            <div key={i} className="skeleton" style={{ aspectRatio: '3/4', borderRadius: theme.radius }} />
          ))}
        </div>
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 16 }}>
            {anime.map((a, i) => <AnimeCard key={a.id} anime={a} index={i} />)}
          </div>
          {hasMore && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 24 }}>
              <button
                onClick={loadMore}
                style={{
                  padding: '10px 32px', borderRadius: theme.radius, background: theme.primary,
                  color: '#fff', fontWeight: 600, fontSize: 14,
                }}
              >
                Load More
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
