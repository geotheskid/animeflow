import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useStore } from '../store/useStore';

interface NavItem {
  icon: string;
  label: string;
  path: string;
}

const navItems: NavItem[] = [
  { icon: '🏠', label: 'Home', path: '/' },
  { icon: '🔍', label: 'Search', path: '/search' },
  { icon: '📺', label: 'Trending', path: '/category/trending' },
  { icon: '⭐', label: 'Popular', path: '/category/most-popular' },
  { icon: '📑', label: 'Watchlist', path: '/watchlist' },
  { icon: '📜', label: 'History', path: '/history' },
  { icon: '⚙️', label: 'Settings', path: '/settings' },
];

export const Sidebar: React.FC = () => {
  const theme = useStore((s) => s.theme);
  const collapsed = useStore((s) => s.sidebarCollapsed);
  const setCollapsed = useStore((s) => s.setSidebarCollapsed);
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div
      style={{
        width: collapsed ? 60 : 200,
        background: theme.surface,
        borderRight: `1px solid ${theme.primary}15`,
        display: 'flex',
        flexDirection: 'column',
        padding: '12px 8px',
        gap: 4,
        transition: 'width 0.25s cubic-bezier(0.4,0,0.2,1)',
        flexShrink: 0,
        overflow: 'hidden',
      }}
    >
      <button
        onClick={() => setCollapsed(!collapsed)}
        style={{
          width: '100%',
          padding: '8px',
          borderRadius: 8,
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'flex-start',
          gap: 10,
          fontSize: 13,
          color: theme.textDim,
          marginBottom: 8,
        }}
      >
        <span style={{ fontSize: 16 }}>{collapsed ? '☰' : '◀'}</span>
        {!collapsed && <span>Collapse</span>}
      </button>

      {navItems.map((item) => {
        const active = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
        return (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            style={{
              width: '100%',
              padding: collapsed ? '10px 0' : '10px 12px',
              borderRadius: 10,
              display: 'flex',
              alignItems: 'center',
              justifyContent: collapsed ? 'center' : 'flex-start',
              gap: 10,
              fontSize: 13,
              fontWeight: active ? 600 : 400,
              color: active ? theme.primary : theme.textDim,
              background: active ? `${theme.primary}15` : 'transparent',
              transition: 'all 0.15s',
            }}
            onMouseEnter={(e) => {
              if (!active) e.currentTarget.style.background = `${theme.primary}08`;
            }}
            onMouseLeave={(e) => {
              if (!active) e.currentTarget.style.background = 'transparent';
            }}
          >
            <span style={{ fontSize: 16, flexShrink: 0 }}>{item.icon}</span>
            {!collapsed && <span style={{ whiteSpace: 'nowrap' }}>{item.label}</span>}
          </button>
        );
      })}

      <div style={{ flex: 1 }} />

      {!collapsed && (
        <div style={{ padding: '12px 8px', fontSize: 11, color: theme.textDim, opacity: 0.5 }}>
          AnimeFlow v1.0
        </div>
      )}
    </div>
  );
};
