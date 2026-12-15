import { useEffect, useState } from 'react';
import { animeApi, type AnimeResult } from '../api/animeApi';
import { AnimeCard } from '../components/AnimeCard';
import { useStore } from '../store/useStore';

interface Section { title: string; items: AnimeResult[] }

export default function HomePage() {
  const [sections, setSections] = useState<Section[]>([]);
  const [loading, setLoading] = useState(true);
  const history = useStore(s => s.history);

  useEffect(() => {
    (async () => {
      try {
        const data = await animeApi.getHome();
        const s: Section[] = [];
        if (data.spotlightAnimes?.length) s.push({ title: 'Spotlight', items: data.spotlightAnimes.map((a: any) => ({ id: a.id, name: a.name, poster: a.poster, type: a.type, episodes: a.episodes, rating: a.rating, duration: a.duration, jname: a.jname })) });
        if (data.trendingAnimes?.length) s.push({ title: 'Trending', items: data.trendingAnimes });
        if (data.latestEpisodeAnimes?.length) s.push({ title: 'Latest Episodes', items: data.latestEpisodeAnimes });
        if (data.topUpcomingAnimes?.length) s.push({ title: 'Upcoming', items: data.topUpcomingAnimes });
        if (data.topAiringAnimes?.length) s.push({ title: 'Top Airing', items: data.topAiringAnimes });
        if (data.mostPopularAnimes?.length) s.push({ title: 'Most Popular', items: data.mostPopularAnimes });
        if (data.mostFavoriteAnimes?.length) s.push({ title: 'Most Favorite', items: data.mostFavoriteAnimes });
        if (data.latestCompletedAnimes?.length) s.push({ title: 'Recently Completed', items: data.latestCompletedAnimes });
        setSections(s);
      } catch (e) { console.error('Home fetch failed', e); }
      setLoading(false);
    })();
  }, []);

  const continueWatching = history.filter(h => h.progress > 0 && h.progress < 0.9).slice(0, 12);

  return (
    <div style={{ padding: '20px 28px', overflowY: 'auto', height: '100%' }}>
      {continueWatching.length > 0 && (
        <div style={{ marginBottom: 32 }}>
          <h2 style={{ color: 'var(--text)', fontSize: 18, marginBottom: 14 }}>Continue Watching</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 16 }}>
            {continueWatching.map((h, i) => (
              <AnimeCard key={h.animeId} anime={{ id: h.animeId, name: h.animeName, poster: h.poster, type: '', duration: '', rating: '', episodes: { sub: 0, dub: 0 } }} index={i} />
            ))}
          </div>
        </div>
      )}

      {loading && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 16 }}>
          {Array.from({ length: 18 }).map((_, i) => (
            <div key={i} className="skeleton" style={{ aspectRatio: '3/4', borderRadius: 'var(--radius)' }} />
          ))}
        </div>
      )}

      {sections.map(sec => (
        <div key={sec.title} style={{ marginBottom: 32 }}>
          <h2 style={{ color: 'var(--text)', fontSize: 18, marginBottom: 14 }}>{sec.title}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 16 }}>
            {sec.items.slice(0, 12).map((a, i) => <AnimeCard key={a.id} anime={a} index={i} />)}
          </div>
        </div>
      ))}
    </div>
  );
}
