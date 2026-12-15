import { useStore } from '../store/useStore';
import { AnimeCard } from '../components/AnimeCard';

export default function WatchlistPage() {
  const { watchlist } = useStore();

  return (
    <div style={{ padding: '20px 28px', overflowY: 'auto', height: '100%' }}>
      <h2 style={{ color: 'var(--text)', fontSize: 20, marginBottom: 20 }}>Watchlist ({watchlist.length})</h2>
      {watchlist.length === 0 ? (
        <div style={{ textAlign: 'center', color: 'var(--text-dim)', marginTop: 60, fontSize: 15 }}>
          Your watchlist is empty. Browse anime and add some!
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 16 }}>
          {watchlist.map((w, i) => (
            <AnimeCard key={w.animeId} anime={{ id: w.animeId, name: w.name, poster: w.poster, type: '', duration: '', rating: '', episodes: { sub: 0, dub: 0 } }} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
