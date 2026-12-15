import React from 'react';

function highlightKeywords(text, query) {
  if (!query || !text) return text;
  const words = query.split(/\s+/).filter((w) => w.length > 3);
  if (!words.length) return text;
  const regex = new RegExp(`(${words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');
  const parts = text.split(regex);
  return parts.map((part, i) =>
    regex.test(part) ? <mark key={i}>{part}</mark> : part
  );
}

function SkeletonCard() {
  return (
    <div className="py-5 border-b border-[#1a3530] animate-pulse">
      <div className="flex justify-between items-start mb-2">
        <div>
          <div className="h-4 bg-[#0b1a14] rounded w-48 mb-1.5"></div>
          <div className="h-2.5 bg-[#081410] rounded w-20"></div>
        </div>
        <div className="h-6 bg-[#0b1a14] rounded w-14"></div>
      </div>
      <div className="h-3 bg-[#081410] rounded w-full mb-1"></div>
      <div className="h-3 bg-[#081410] rounded w-3/4"></div>
    </div>
  );
}

export function ResultsList({ results, confident, activeVideoId, activeStartSec, onJump, isLoading, query }) {
  if (isLoading) {
    return (
      <div className="divide-y divide-[#1a3530]">
        {[1, 2, 3].map(n => <SkeletonCard key={n} />)}
      </div>
    );
  }

  if (!results || results.length === 0) {
    return (
      <div className="py-8 text-[#3a6a5a] text-xs tracking-widest text-center uppercase">
        [ NO_RESULTS — run a query to begin ]
      </div>
    );
  }

  return (
    <div>
      {!confident && (
        <div className="mb-3 px-3 py-2 border border-[#00e5a020] bg-[#00e5a008] text-[#3a6a5a] text-[11px] tracking-wide">
          ⚠ LOW_CONFIDENCE — topic may not be directly covered
        </div>
      )}
      <div className="space-y-0">
        {results.map((r, i) => {
          const isActive = activeVideoId === r.video_id && activeStartSec === r.start_sec;
          return (
            <button
              key={i}
              type="button"
              onClick={() => onJump(r.video_id, r.start_sec, r.title)}
              className={`w-full text-left py-5 border-b border-[#1a3530] group transition-all cursor-pointer ${
                isActive ? 'result-active' : 'hover:bg-[#081410]'
              } px-0`}
            >
              <div className="flex justify-between items-start gap-4 mb-1.5">
                <div>
                  <div className={`font-semibold text-sm tracking-wide ${isActive ? 'text-[#00e5a0]' : 'text-[#c8ede3] group-hover:text-[#00e5a0]'} transition-colors`}>
                    {r.title}
                  </div>
                  <div className="text-[10px] text-[#3a6a5a] tracking-widest uppercase mt-0.5">
                    LECTURE_{String(i + 1).padStart(2, '0')}
                  </div>
                </div>
                <span className={`flex-none px-2.5 py-1 text-xs font-bold tracking-widest border rounded-sm ${
                  isActive
                    ? 'bg-[#00e5a0] text-[#050d0a] border-[#00e5a0]'
                    : 'text-[#00e5a0] border-[#00e5a040] bg-[#00e5a010]'
                }`}>
                  {r.timestamp}
                </span>
              </div>
              <p className="text-[12px] text-[#5a8a78] leading-relaxed line-clamp-2">
                {highlightKeywords(r.preview, query)}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
