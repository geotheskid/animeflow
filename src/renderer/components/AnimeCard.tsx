import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import type { AnimeResult } from '../api/animeApi';

export const AnimeCard: React.FC<{ anime: AnimeResult; index?: number }> = ({ anime, index = 0 }) => {
  const theme = useStore((s) => s.theme);
  const navigate = useNavigate();
  const [hovered, setHovered] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  return (
    <div
      onClick={() => navigate(`/anime/${anime.id}`)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        cursor: 'pointer',
        borderRadius: theme.radius,
        overflow: 'hidden',
        background: theme.surface,
        border: `1px solid ${hovered ? theme.primary + '40' : 'rgba(255,255,255,0.06)'}`,
        transition: 'all 0.25s cubic-bezier(0.4,0,0.2,1)',
        transform: hovered ? 'translateY(-4px) scale(1.02)' : 'none',
        boxShadow: hovered ? `0 12px 40px ${theme.primary}20` : 'none',
        animation: `slideUp 0.4s ease-out ${index * 0.05}s both`,
      }}
    >
      {/* Poster */}
      <div style={{ position: 'relative', aspectRatio: '3/4', overflow: 'hidden' }}>
        {!imgLoaded && <div className="skeleton" style={{ width: '100%', height: '100%', position: 'absolute' }} />}
        <img
          src={anime.poster}
          alt={anime.name}
          loading="lazy"
          onLoad={() => setImgLoaded(true)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: imgLoaded ? 1 : 0,
            transition: 'transform 0.4s, opacity 0.3s',
            transform: hovered ? 'scale(1.08)' : 'scale(1)',
          }}
        />

        {/* Gradient overlay */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '50%',
            background: `linear-gradient(transparent, ${theme.surface})`,
          }}
        />

        {/* Badges */}
        <div style={{ position: 'absolute', top: 8, left: 8, display: 'flex', gap: 4 }}>
          {anime.episodes?.sub != null && anime.episodes.sub > 0 && (
            <span
              style={{
                padding: '2px 6px',
                borderRadius: 4,
                fontSize: 10,
                fontWeight: 700,
                background: theme.primary,
                color: '#fff',
              }}
            >
              SUB {anime.episodes.sub}
            </span>
          )}
          {anime.episodes?.dub != null && anime.episodes.dub > 0 && (
            <span
              style={{
                padding: '2px 6px',
                borderRadius: 4,
                fontSize: 10,
                fontWeight: 700,
                background: '#3b82f6',
                color: '#fff',
              }}
            >
              DUB {anime.episodes.dub}
            </span>
          )}
        </div>

        {/* Rating */}
        {anime.rating && (
          <div
            style={{
              position: 'absolute',
              top: 8,
              right: 8,
              padding: '2px 6px',
              borderRadius: 4,
              fontSize: 10,
              fontWeight: 600,
              background: 'rgba(0,0,0,0.7)',
              color: '#fbbf24',
            }}
          >
            {anime.rating}
          </div>
        )}

        {/* Play icon on hover */}
        {hovered && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'rgba(0,0,0,0.3)',
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: '50%',
                background: theme.primary,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 20,
                boxShadow: `0 0 20px ${theme.primary}60`,
              }}
            >
              ▶
            </div>
          </div>
        )}
      </div>

      {/* Info */}
      <div style={{ padding: '10px 12px' }}>
        <div
          style={{
            fontSize: 13,
            fontWeight: 600,
            lineHeight: 1.3,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            color: hovered ? theme.primary : theme.text,
            transition: 'color 0.2s',
          }}
        >
          {anime.name}
        </div>
        <div style={{ fontSize: 11, color: theme.textDim, marginTop: 4, display: 'flex', gap: 8 }}>
          {anime.type && <span>{anime.type}</span>}
          {anime.duration && <span>{anime.duration}</span>}
        </div>
      </div>
    </div>
  );
};
