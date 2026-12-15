import React from 'react';
import { useStore } from '../store/useStore';

declare global {
  interface Window {
    electronAPI?: {
      minimize: () => void;
      maximize: () => void;
      close: () => void;
      isMaximized: () => Promise<boolean>;
      enablePip: () => void;
      disablePip: () => void;
    };
  }
}

export const TitleBar: React.FC = () => {
  const theme = useStore((s) => s.theme);

  return (
    <div
      className="titlebar-drag"
      style={{
        height: 38,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 12px',
        background: theme.surface,
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        zIndex: 9999,
        flexShrink: 0,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: 18 }}>🌊</span>
        <span style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.5px', color: theme.primary }}>
          ANIMEFLOW
        </span>
      </div>

      <div className="titlebar-no-drag" style={{ display: 'flex', gap: 2 }}>
        {[
          { icon: '─', action: () => window.electronAPI?.minimize() },
          { icon: '□', action: () => window.electronAPI?.maximize() },
          { icon: '✕', action: () => window.electronAPI?.close(), hover: '#e11d48' },
        ].map((btn, i) => (
          <button
            key={i}
            onClick={btn.action}
            style={{
              width: 36,
              height: 28,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 6,
              fontSize: 12,
              color: theme.textDim,
              transition: 'all 0.15s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = btn.hover || 'rgba(255,255,255,0.08)';
              e.currentTarget.style.color = theme.text;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.color = theme.textDim;
            }}
          >
            {btn.icon}
          </button>
        ))}
      </div>
    </div>
  );
};
