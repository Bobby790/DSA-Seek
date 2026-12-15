import React, { useEffect, useRef, useState } from 'react';

const WAVE_BARS = 38;
// Pre-generate stable heights so they don't change on re-renders
const STABLE_HEIGHTS = Array.from({ length: WAVE_BARS }, (_, i) => {
  const base = 20 + Math.sin(i * 0.8) * 18 + Math.sin(i * 1.7) * 10;
  return Math.max(12, Math.min(52, base));
});

function Waveform({ active }) {
  return (
    <div className="flex items-end gap-[2px] h-14 px-4 pb-2">
      {STABLE_HEIGHTS.map((h, i) => (
        <div
          key={i}
          className="wave-bar flex-1"
          style={{
            height: `${h}%`,
            opacity: active ? (0.4 + (i % 5) * 0.12) : 0.18,
            animation: active ? `waveform-pulse ${0.6 + (i % 7) * 0.12}s ease-in-out ${(i * 0.04).toFixed(2)}s infinite alternate` : 'none',
            background: active ? '#00e5a0' : '#1a3530',
          }}
        />
      ))}
    </div>
  );
}

export function YouTubePlayer({ videoId, startSec, title }) {
  const playerRef = useRef(null);
  const [playerError, setPlayerError] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [status, setStatus] = useState('READY_TO_SEEK');

  useEffect(() => {
    if (!videoId) {
      setStatus('READY_TO_SEEK');
      setIsPlaying(false);
      return;
    }

    const seconds = Math.floor(startSec || 0);
    setStatus('SYNCING_TIMESTAMPS...');
    setPlayerError(null);

    const initPlayer = () => {
      if (playerRef.current) {
        const currentId = playerRef.current.getVideoData?.()?.video_id;
        if (currentId === videoId) {
          playerRef.current.seekTo(seconds, true);
          playerRef.current.playVideo();
        } else {
          playerRef.current.loadVideoById({ videoId, startSeconds: seconds });
        }
        setIsPlaying(true);
        setStatus('STREAM_ACTIVE');
        return;
      }

      if (window.YT && window.YT.Player) {
        playerRef.current = new window.YT.Player('yt-player-box', {
          videoId,
          playerVars: { rel: 0, modestbranding: 1, playsinline: 1, start: seconds, autoplay: 1 },
          events: {
            onReady: (e) => { e.target.playVideo(); setIsPlaying(true); setStatus('STREAM_ACTIVE'); },
            onStateChange: (e) => {
              if (e.data === window.YT.PlayerState.PLAYING) { setIsPlaying(true); setStatus('STREAM_ACTIVE'); }
              if (e.data === window.YT.PlayerState.PAUSED)  { setIsPlaying(false); setStatus('STREAM_PAUSED'); }
              if (e.data === window.YT.PlayerState.ENDED)   { setIsPlaying(false); setStatus('STREAM_ENDED'); }
            },
            onError: (e) => { setPlayerError(`ERR_${e.data}`); setIsPlaying(false); setStatus('STREAM_ERROR'); },
          },
        });
      }
    };

    if (window.YT && window.YT.Player) {
      initPlayer();
    } else {
      const id = setInterval(() => {
        if (window.YT && window.YT.Player) { clearInterval(id); initPlayer(); }
      }, 200);
      return () => clearInterval(id);
    }
  }, [videoId, startSec]);

  const formatTs = (sec) => {
    const t = Math.max(0, Math.floor(sec || 0));
    const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
    const mm = String(m).padStart(2, '0'), ss = String(s).padStart(2, '0');
    return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
  };

  return (
    <div className="flex flex-col h-full">
      {/* Panel header */}
      <div className="flex items-center justify-end px-5 py-3 border-b border-[#1a3530]">
        <div className="flex gap-1">
          <span className="w-3 h-3 border border-[#1a3530] bg-[#081410]"></span>
          <span className="w-3 h-3 border border-[#00e5a060] bg-[#00e5a0]"></span>
        </div>
      </div>

      {/* Video area */}
      <div className="relative bg-black aspect-video mx-4 mt-4 border border-[#1a3530] scanlines overflow-hidden">
        <div id="yt-player-box" className="w-full h-full absolute inset-0 z-0" />

        {!videoId && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#050d0a]">
            <div className="text-center">
              <div className="text-[#00e5a050] text-[11px] tracking-[0.3em] uppercase animate-pulse">
                SYNCING_TIMESTAMPS...
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Waveform */}
      <div className="mx-4 border border-t-0 border-[#1a3530] bg-[#081410]">
        <Waveform active={isPlaying} />
      </div>

      {/* Ready / Playing state */}
      <div className="flex-1 flex flex-col items-center justify-center gap-3 px-6 text-center">
        {!videoId ? (
          <>
            <div className="w-10 h-10 rounded-full border-2 border-[#1a3530] flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1a3530" strokeWidth="1.5">
                <circle cx="12" cy="12" r="10" />
                <polygon points="10 8 16 12 10 16 10 8" fill="#1a3530" stroke="none" />
              </svg>
            </div>
            <div>
              <div className="text-[11px] tracking-widest text-[#3a6a5a] uppercase mb-1.5">READY TO SEEK</div>
              <div className="text-[11px] text-[#3a6a5a] leading-relaxed max-w-[200px]">
                Click any timestamp chip on the left to jump the video to the specific concept explanation.
              </div>
            </div>
          </>
        ) : (
          <div className="text-[10px] tracking-widest text-[#3a6a5a] uppercase">
            <span className={`inline-block w-1.5 h-1.5 rounded-full mr-2 align-middle ${isPlaying ? 'bg-[#00e5a0] shadow-[0_0_6px_#00e5a0]' : 'bg-[#3a6a5a]'}`}></span>
            {status}
          </div>
        )}
      </div>

      {/* Error fallback */}
      {playerError && (
        <div className="mx-4 mb-4 px-3 py-2 border border-[#e05a4030] bg-[#081410] text-[#e05a40] text-[10px] flex justify-between items-center">
          <span>{playerError}</span>
          <a
            href={`https://www.youtube.com/watch?v=${videoId}&t=${Math.floor(startSec || 0)}s`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#00e5a0] tracking-widest"
          >
            OPEN_YT ↗
          </a>
        </div>
      )}
    </div>
  );
}
