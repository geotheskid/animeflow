import { useEffect } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { useStore } from './store/useStore';
import { TitleBar } from './components/TitleBar';
import { Sidebar } from './components/Sidebar';
import { MiniPlayer } from './components/MiniPlayer';
import SearchBar from './components/SearchBar';
import HomePage from './pages/HomePage';
import SearchPage from './pages/SearchPage';
import AnimePage from './pages/AnimePage';
import WatchPage from './pages/WatchPage';
import WatchlistPage from './pages/WatchlistPage';
import HistoryPage from './pages/HistoryPage';
import SettingsPage from './pages/SettingsPage';
import CategoryPage from './pages/CategoryPage';

function ThemeSync() {
  const theme = useStore(s => s.theme);
  useEffect(() => {
    const r = document.documentElement.style;
    r.setProperty('--primary', theme.primary);
    r.setProperty('--accent', theme.accent);
    r.setProperty('--bg', theme.bg);
    r.setProperty('--surface', theme.surface);
    r.setProperty('--text', theme.text);
    r.setProperty('--text-dim', theme.textDim);
    r.setProperty('--font', theme.font);
    r.setProperty('--radius', theme.radius);
    r.setProperty('--glass', theme.glass);
    r.setProperty('--glow', theme.glow);
    document.body.style.background = theme.bg;
    document.body.style.fontFamily = theme.font + ', system-ui, sans-serif';
  }, [theme]);
  return null;
}

export default function App() {
  return (
    <HashRouter>
      <ThemeSync />
      <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden', background: 'var(--bg)' }}>
        <TitleBar />
        <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
          <Sidebar />
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{
              padding: '10px 20px', display: 'flex', alignItems: 'center',
              borderBottom: '1px solid rgba(255,255,255,0.04)'
            }}>
              <SearchBar />
            </div>
            <div style={{ flex: 1, overflow: 'hidden' }}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/search" element={<SearchPage />} />
                <Route path="/anime/:id" element={<AnimePage />} />
                <Route path="/watch/:animeId/:episodeId" element={<WatchPage />} />
                <Route path="/watchlist" element={<WatchlistPage />} />
                <Route path="/history" element={<HistoryPage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="/category/:slug" element={<CategoryPage />} />
              </Routes>
            </div>
          </div>
        </div>
        <MiniPlayer />
      </div>
    </HashRouter>
  );
}
