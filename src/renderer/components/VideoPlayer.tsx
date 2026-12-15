import React, { useRef, useEffect, useState, useCallback } from 'react';
import Hls from 'hls.js';
import { useStore } from '../store/useStore';

export const VideoPlayer: React.FC = () => {
  const theme = useStore((s) => s.theme);
  const player = useStore((s) => s.player);
  const setPlayerState = useStore((s) => s.setPlayerState);
  const addToHistory = useStore((s) => s.addToHistory);

  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [showControls, setShowControls] = useState(true);
  const [buffered, setBuffered] = useState(0);
  const hideTimer = useRef<NodeJS.Timeout>();

  // Load HLS stream
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !player.streamUrl) return;

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    if (player.streamUrl.includes('.m3u8') && Hls.isSupported()) {
      const hls = new Hls({
        maxBufferLength: 30,
        maxMaxBufferLength: 60,
        startLevel: -1,
        enableWorker: true,
      });
      hls.loadSource(player.streamUrl);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        if (player.playing) video.play().catch(() => {});
      });
      hls.on(Hls.Events.ERROR, (_, data) => {
        if (data.fatal) {
          if (data.type === Hls.ErrorTypes.NETWORK_ERROR) hls.startLoad();
          else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) hls.recoverMediaError();
        }
      });
      hlsRef.current = hls;
    } else {
      video.src = player.streamUrl;
      if (player.playing) video.play().catch(() => {});
    }

    return () => {
      hlsRef.current?.destroy();
      hlsRef.current = null;
    };
  }, [player.streamUrl]);

  // Volume sync
  useEffect(() => {
    if (videoRef.current) videoRef.current.volume = player.volume;
  }, [player.volume]);

  // Subtitles
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    while (video.firstChild) video.removeChild(video.firstChild);
    player.subtitles.forEach((sub, i) => {
      const track = document.createElement('track');
      track.kind = 'subtitles';
      track.label = sub.lang;
      track.srclang = sub.lang.toLowerCase().slice(0, 2);
      track.src = sub.url;
      if (i === 0) track.default = true;
      video.appendChild(track);
    });
  }, [player.subtitles]);

  // Time update
  const onTimeUpdate = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    setPlayerState({ currentTime: video.currentTime, duration: video.duration || 0 });
    if (video.buffered.length > 0) {
      setBuffered(video.buffered.end(video.buffered.length - 1));
    }
  }, [setPlayerState]);

  // Save to history periodically
  useEffect(() => {
    const interval = setInterval(() => {
      const video = videoRef.current;
      if (!video || !player.animeId || !player.episodeId) return;
      if (video.currentTime > 10) {
        addToHistory({
          animeId: player.animeId,
          animeName: player.animeName,
          poster: player.animePoster,
          episodeNumber: player.episodeNumber,
          episodeId: player.episodeId,
          watchedAt: Date.now(),
          progress: video.currentTime / (video.duration || 1),
        });
      }
    }, 30000);
    return () => clearInterval(interval);
  }, [player.animeId, player.episodeId, addToHistory]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {});
      setPlayerState({ playing: true });
    } else {
      video.pause();
      setPlayerState({ playing: false });
    }
  };

  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    const video = videoRef.current;
    if (!video || !video.duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    video.currentTime = pct * video.duration;
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  const handleMouseMove = () => {
    setShowControls(true);
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setShowControls(false), 3000);
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (document.fullscreenElement) {
      document.exitFullscreen();
      setPlayerState({ fullscreen: false });
    } else {
      containerRef.current.requestFullscreen();
      setPlayerState({ fullscreen: true });
    }
  };

  const toggleMiniPlayer = () => {
    if (player.miniPlayer) {
      window.electronAPI?.disablePip();
      setPlayerState({ miniPlayer: false });
    } else {
      window.electronAPI?.enablePip();
      setPlayerState({ miniPlayer: true });
    }
  };

  if (!player.streamUrl) return null;

  const pct = player.duration > 0 ? (player.currentTime / player.duration) * 100 : 0;
  const bufPct = player.duration > 0 ? (buffered / player.duration) * 100 : 0;

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setShowControls(false)}
      style={{
        position: 'relative',
        width: '100%',
        aspectRatio: player.miniPlayer ? undefined : '16/9',
        height: player.miniPlayer ? '100%' : undefined,
        background: '#000',
        borderRadius: player.fullscreen ? 0 : theme.radius,
        overflow: 'hidden',
      }}
    >
      <video
        ref={videoRef}
        onTimeUpdate={onTimeUpdate}
        onClick={togglePlay}
        onDoubleClick={toggleFullscreen}
        onEnded={() => setPlayerState({ playing: false })}
        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
      />

      {/* Controls overlay */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          padding: player.miniPlayer ? '4px 8px' : '12px 16px',
          background: 'linear-gradient(transparent, rgba(0,0,0,0.9))',
          opacity: showControls ? 1 : 0,
          transition: 'opacity 0.3s',
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
        }}
      >
        {/* Progress bar */}
        <div
          onClick={seek}
          style={{
            height: 4,
            background: 'rgba(255,255,255,0.15)',
            borderRadius: 2,
            cursor: 'pointer',
            position: 'relative',
          }}
        >
          <div style={{ position: 'absolute', height: '100%', width: `${bufPct}%`, background: 'rgba(255,255,255,0.2)', borderRadius: 2 }} />
          <div style={{ position: 'absolute', height: '100%', width: `${pct}%`, background: theme.primary, borderRadius: 2, transition: 'width 0.1s' }} />
          <div
            style={{
              position: 'absolute', left: `${pct}%`, top: '50%', transform: 'translate(-50%, -50%)',
              width: 12, height: 12, borderRadius: '50%', background: theme.primary,
              boxShadow: `0 0 6px ${theme.primary}`, opacity: showControls ? 1 : 0, transition: 'opacity 0.2s',
            }}
          />
        </div>

        {/* Controls row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={togglePlay} style={{ fontSize: player.miniPlayer ? 16 : 20, color: '#fff' }}>
            {player.playing ? '⏸' : '▶'}
          </button>

          {!player.miniPlayer && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <button onClick={() => setPlayerState({ volume: player.volume > 0 ? 0 : 0.8 })} style={{ fontSize: 16, color: '#fff' }}>
                  {player.volume === 0 ? '🔇' : player.volume < 0.5 ? '🔉' : '🔊'}
                </button>
                <input type="range" min="0" max="1" step="0.05" value={player.volume}
                  onChange={(e) => setPlayerState({ volume: parseFloat(e.target.value) })}
                  style={{ width: 70, accentColor: theme.primary }}
                />
              </div>
              <span style={{ fontSize: 12, color: '#ccc', fontVariantNumeric: 'tabular-nums' }}>
                {formatTime(player.currentTime)} / {formatTime(player.duration)}
              </span>
            </>
          )}

          <div style={{ flex: 1 }} />

          {!player.miniPlayer && player.animeName && (
            <span style={{ fontSize: 12, color: '#aaa', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {player.animeName} - Ep {player.episodeNumber}
            </span>
          )}

          <button onClick={toggleMiniPlayer} style={{ fontSize: 16, color: '#fff' }} title="Mini Player">
            {player.miniPlayer ? '⤢' : '⤡'}
          </button>

          {!player.miniPlayer && (
            <button onClick={toggleFullscreen} style={{ fontSize: 16, color: '#fff' }} title="Fullscreen">
              {player.fullscreen ? '⤓' : '⤢'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
