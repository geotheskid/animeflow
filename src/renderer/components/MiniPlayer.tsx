import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';

export const MiniPlayer: React.FC = () => {
  const theme = useStore((s) => s.theme);
  const player = useStore((s) => s.player);
  const setPlayerState = useStore((s) => s.setPlayerState);
  const navigate = useNavigate();

  if (!player.streamUrl || !player.miniPlayer) return null;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: 72,
        background: `${theme.surface}ee`,
        borderTop: `1px solid ${theme.primary}20`,
        display: 'flex',
        alignItems: 'center',
        padding: '0 16px',
        gap: 12,
        zIndex: 1000,
        backdropFilter: `blur(${theme.glass})`,
      }}
    >
      {/* Mini thumbnail */}
      <div
        onClick={() => {
          setPlayerState({ miniPlayer: false });
          navigate(`/watch/${player.animeId}/${player.episodeId}`);
        }}
        style={{
          width: 100, height: 56, borderRadius: 8, overflow: 'hidden',
          cursor: 'pointer', flexShrink: 0, position: 'relative',
        }}
      >
        <img src={player.animePoster} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        <div
          style={{
            position: 'absolute', bottom: 0, left: 0, height: 3,
            width: `${player.duration ? (player.currentTime / player.duration) * 100 : 0}%`,
            background: theme.primary,
          }}
        />
      </div>

      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: theme.text }}>
          {player.animeName}
        </div>
        <div style={{ fontSize: 11, color: theme.textDim }}>
          Episode {player.episodeNumber}
        </div>
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <button
          onClick={() => {
            const video = document.querySelector('video');
            if (video) {
              if (video.paused) { video.play(); setPlayerState({ playing: true }); }
              else { video.pause(); setPlayerState({ playing: false }); }
            }
          }}
          style={{ fontSize: 22, color: theme.text }}
        >
          {player.playing ? '⏸' : '▶'}
        </button>

        <button
          onClick={() => {
            setPlayerState({ miniPlayer: false });
            navigate(`/watch/${player.animeId}/${player.episodeId}`);
          }}
          style={{ fontSize: 16, color: theme.textDim }}
          title="Expand"
        >
          ⤢
        </button>

        <button
          onClick={() => setPlayerState({ streamUrl: '', animeId: '', animeName: '', animePoster: '', playing: false, miniPlayer: false })}
          style={{ fontSize: 16, color: theme.textDim }}
          title="Close"
        >
          ✕
        </button>
      </div>
    </div>
  );
};
