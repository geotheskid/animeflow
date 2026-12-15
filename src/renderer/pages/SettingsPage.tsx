import { useStore, type ThemeConfig } from '../store/useStore';
import { useState } from 'react';

const presets: { name: string; theme: Partial<ThemeConfig> }[] = [
  { name: 'Purple Night', theme: { primary: '#8b5cf6', bg: '#0a0a0f', surface: '#141420', text: '#e4e4e7', accent: '#a78bfa' } },
  { name: 'Ocean Blue', theme: { primary: '#3b82f6', bg: '#0a0f1a', surface: '#111827', text: '#e2e8f0', accent: '#60a5fa' } },
  { name: 'Rose', theme: { primary: '#f43f5e', bg: '#0f0a0c', surface: '#1a1015', text: '#fce7f3', accent: '#fb7185' } },
  { name: 'Emerald', theme: { primary: '#10b981', bg: '#0a0f0d', surface: '#0f1a16', text: '#d1fae5', accent: '#34d399' } },
  { name: 'Amber', theme: { primary: '#f59e0b', bg: '#0f0d0a', surface: '#1a1610', text: '#fef3c7', accent: '#fbbf24' } },
  { name: 'Monochrome', theme: { primary: '#a1a1aa', bg: '#09090b', surface: '#18181b', text: '#e4e4e7', accent: '#d4d4d8' } },
  { name: 'Cyberpunk', theme: { primary: '#06b6d4', bg: '#0a0012', surface: '#120020', text: '#e0f2fe', accent: '#f0abfc' } },
  { name: 'Sakura', theme: { primary: '#ec4899', bg: '#0f0a10', surface: '#1a1018', text: '#fce7f3', accent: '#f9a8d4' } },
];

export default function SettingsPage() {
  const { theme, setTheme } = useStore();
  const [apiBase, setApiBase] = useState(() => localStorage.getItem('animeflow_api') || 'http://localhost:4000');

  const saveApi = () => { localStorage.setItem('animeflow_api', apiBase); window.location.reload(); };

  const ColorInput = ({ label, field }: { label: string; field: keyof ThemeConfig }) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <input type="color" value={theme[field]} onChange={e => setTheme({ [field]: e.target.value })} style={{ width: 36, height: 28, border: 'none', borderRadius: 4, cursor: 'pointer', background: 'none' }} />
      <span style={{ color: 'var(--text)', fontSize: 13, flex: 1 }}>{label}</span>
      <span style={{ color: 'var(--text-dim)', fontSize: 12, fontFamily: 'monospace' }}>{theme[field]}</span>
    </div>
  );

  return (
    <div style={{ padding: '20px 28px', overflowY: 'auto', height: '100%', maxWidth: 640 }}>
      <h2 style={{ color: 'var(--text)', fontSize: 20, marginBottom: 24 }}>Settings</h2>

      {/* API Server */}
      <div style={{ marginBottom: 32 }}>
        <h3 style={{ color: 'var(--text)', fontSize: 15, marginBottom: 10 }}>API Server</h3>
        <div style={{ display: 'flex', gap: 8 }}>
          <input value={apiBase} onChange={e => setApiBase(e.target.value)} style={{
            flex: 1, background: 'var(--surface)', border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 'var(--radius)', padding: '8px 12px', color: 'var(--text)',
            fontSize: 14, fontFamily: 'monospace', outline: 'none'
          }} placeholder="http://localhost:4000" />
          <button onClick={saveApi} style={{
            background: 'var(--primary)', color: '#fff', border: 'none',
            borderRadius: 'var(--radius)', padding: '8px 18px', cursor: 'pointer', fontSize: 13, fontFamily: 'var(--font)'
          }}>Save</button>
        </div>
        <p style={{ color: 'var(--text-dim)', fontSize: 12, marginTop: 6 }}>
          URL of your self-hosted HiAnime API instance
        </p>
      </div>

      {/* Theme presets */}
      <div style={{ marginBottom: 32 }}>
        <h3 style={{ color: 'var(--text)', fontSize: 15, marginBottom: 10 }}>Theme Presets</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 8 }}>
          {presets.map(p => (
            <button key={p.name} onClick={() => setTheme(p.theme as ThemeConfig)} style={{
              background: p.theme.surface, border: `2px solid ${theme.primary === p.theme.primary ? p.theme.primary! : 'transparent'}`,
              borderRadius: 'var(--radius)', padding: '10px 12px', cursor: 'pointer', textAlign: 'left'
            }}>
              <div style={{ display: 'flex', gap: 4, marginBottom: 6 }}>
                <div style={{ width: 14, height: 14, borderRadius: '50%', background: p.theme.primary }} />
                <div style={{ width: 14, height: 14, borderRadius: '50%', background: p.theme.accent }} />
                <div style={{ width: 14, height: 14, borderRadius: '50%', background: p.theme.bg }} />
              </div>
              <div style={{ color: p.theme.text, fontSize: 12 }}>{p.name}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Custom colors */}
      <div style={{ marginBottom: 32 }}>
        <h3 style={{ color: 'var(--text)', fontSize: 15, marginBottom: 10 }}>Custom Colors</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, background: 'var(--surface)', borderRadius: 'var(--radius)', padding: 16 }}>
          <ColorInput label="Primary" field="primary" />
          <ColorInput label="Accent" field="accent" />
          <ColorInput label="Background" field="bg" />
          <ColorInput label="Surface" field="surface" />
          <ColorInput label="Text" field="text" />
          <ColorInput label="Text Dim" field="textDim" />
        </div>
      </div>

      {/* Typography */}
      <div style={{ marginBottom: 32 }}>
        <h3 style={{ color: 'var(--text)', fontSize: 15, marginBottom: 10 }}>Typography</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, background: 'var(--surface)', borderRadius: 'var(--radius)', padding: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ color: 'var(--text)', fontSize: 13, flex: 1 }}>Font</span>
            <select value={theme.font} onChange={e => setTheme({ font: e.target.value })} style={{
              background: 'var(--bg)', color: 'var(--text)', border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 6, padding: '4px 10px', fontSize: 13
            }}>
              {['Inter', 'system-ui', 'JetBrains Mono', 'Fira Code', 'Poppins', 'Nunito', 'Outfit'].map(f => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ color: 'var(--text)', fontSize: 13, flex: 1 }}>Border Radius</span>
            <input type="range" min="0" max="20" value={parseInt(theme.radius)} onChange={e => setTheme({ radius: e.target.value + 'px' })} style={{ width: 120 }} />
            <span style={{ color: 'var(--text-dim)', fontSize: 12, width: 36 }}>{theme.radius}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ color: 'var(--text)', fontSize: 13, flex: 1 }}>Glass Effect</span>
            <input type="range" min="0" max="30" value={parseInt(theme.glass)} onChange={e => setTheme({ glass: e.target.value + 'px' })} style={{ width: 120 }} />
            <span style={{ color: 'var(--text-dim)', fontSize: 12, width: 36 }}>{theme.glass}</span>
          </div>
        </div>
      </div>

      {/* About */}
      <div style={{ background: 'var(--surface)', borderRadius: 'var(--radius)', padding: 16, marginBottom: 40 }}>
        <h3 style={{ color: 'var(--text)', fontSize: 15, margin: '0 0 8px' }}>AnimeFlow</h3>
        <p style={{ color: 'var(--text-dim)', fontSize: 13, margin: 0, lineHeight: 1.6 }}>
          A beautiful, ad-free anime streaming app for Linux. Built with Electron, React, and hls.js.
          Powered by HiAnime API for a comprehensive anime library with sub, dub, and multiple server options.
        </p>
      </div>
    </div>
  );
}
