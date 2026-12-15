import { useEffect, useState } from 'react';
import { animeApi, type AnimeResult } from '../api/animeApi';
import { AnimeCard } from '../components/AnimeCard';
import { useStore } from '../store/useStore';

interface Section { title: string; items: AnimeResult[] }

export default function HomePage() {
  const [sections, setSections] = useState<Section[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const history = useStore(s => s.history);

  useEffect(() => {
    let active = true;
    animeApi.getHome()
      .then(data => {
        if (!active) return;
        const next: Section[] = [];
        if (data.spotlightAnimes?.length) next.push({ title: 'Trending Now', items: data.spotlightAnimes });
        if (data.trendingAnimes?.length) next.push({ title: 'Popular This Week', items: data.trendingAnimes });
        if (data.latestEpisodeAnimes?.length) next.push({ title: 'Recently Updated', items: data.latestEpisodeAnimes });
        if (data.topUpcomingAnimes?.length) next.push({ title: 'Upcoming', items: data.topUpcomingAnimes });
        if (data.topAiringAnimes?.length) next.push({ title: 'Top Rated', items: data.topAiringAnimes });
        if (data.mostPopularAnimes?.length) next.push({ title: 'Most Popular', items: data.mostPopularAnimes });
        if (data.mostFavoriteAnimes?.length) next.push({ title: 'Fan Favorites', items: data.mostFavoriteAnimes });
        if (data.latestCompletedAnimes?.length) next.push({ title: 'Recently Completed', items: data.latestCompletedAnimes });
        setSections(next);
        if (!next.length) setError('The catalogue returned no titles. Please try again later.');
      })
      .catch(e => { if (active) setError(e instanceof Error ? e.message : 'Could not connect to the anime catalogue.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const continueWatching = history.filter(h => h.progress > 0 && h.progress < 0.9).slice(0, 12);

  return (
    <div style={{ padding: '20px 28px', overflowY: 'auto', height: '100%' }}>
      {continueWatching.length > 0 && <div style={{ marginBottom: 32 }}>
        <h2 style={{ color: 'var(--text)', fontSize: 18, marginBottom: 14 }}>Continue Watching</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 16 }}>
          {continueWatching.map((h, i) => <AnimeCard key={h.animeId} anime={{ id: h.animeId, name: h.animeName, poster: h.poster, type: '', duration: '', rating: '', episodes: { sub: 0, dub: 0 } }} index={i} />)}
        </div>
      </div>}
      {error && !loading && <div role="alert" style={{ color: 'var(--text-dim)', padding: '24px 0' }}>
        <h3 style={{ color: 'var(--text)' }}>Anime catalogue unavailable</h3>
        <p>{error}</p>
        <button onClick={() => window.location.reload()} style={{ background: 'var(--primary)', color: '#fff', border: 0, borderRadius: 'var(--radius)', padding: '9px 16px', cursor: 'pointer' }}>Try Again</button>
      </div>}
      {loading && <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 16 }}>
        {Array.from({ length: 18 }).map((_, i) => <div key={i} className="skeleton" style={{ aspectRatio: '3/4', borderRadius: 'var(--radius)' }} />)}
      </div>}
      {sections.map(sec => <div key={sec.title} style={{ marginBottom: 32 }}>
        <h2 style={{ color: 'var(--text)', fontSize: 18, marginBottom: 14 }}>{sec.title}</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 16 }}>
          {sec.items.slice(0, 12).map((a, i) => <AnimeCard key={a.id} anime={a} index={i} />)}
        </div>
      </div>)}
    </div>
  );
}
