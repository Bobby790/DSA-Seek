import React, { useState } from 'react';

export function AISummary({ query, onJump }) {
  const [loading, setLoading] = useState(false);
  const [summaryData, setSummaryData] = useState(null);
  const [error, setError] = useState(null);
  const [asked, setAsked] = useState(false);

  // Reset when query changes
  React.useEffect(() => {
    setSummaryData(null);
    setError(null);
    setAsked(false);
  }, [query]);

  const fetchSummary = async () => {
    if (!query) return;
    setLoading(true);
    setAsked(true);
    setError(null);

    try {
      const res = await fetch('/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: query }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || `Error ${res.status}`);
      setSummaryData(data);
    } catch (err) {
      setError(err.message || 'Failed to generate summary');
    } finally {
      setLoading(false);
    }
  };

  const renderAnswer = (text, citations = []) => {
    if (!text) return null;
    const parts = text.split(/(\[\d+\])/g);
    return parts.map((part, i) => {
      const m = part.match(/^\[(\d+)\]$/);
      if (m) {
        const c = citations[Number(m[1]) - 1];
        if (c) {
          return (
            <button
              key={i}
              onClick={() => onJump(c.video_id, c.start_sec, c.title)}
              className="inline-flex items-center px-1.5 py-0.5 mx-0.5 text-[10px] font-bold border border-[#00e5a040] bg-[#00e5a010] text-[#00e5a0] hover:bg-[#00e5a0] hover:text-[#050d0a] rounded-sm transition-colors cursor-pointer align-middle"
            >
              {part}
            </button>
          );
        }
      }
      return <span key={i}>{part}</span>;
    });
  };

  return (
    <div className="mt-5">
      {!asked && (
        <button
          type="button"
          onClick={fetchSummary}
          className="text-[11px] tracking-widest uppercase text-[#3a6a5a] hover:text-[#00e5a0] border border-[#1a3530] hover:border-[#00e5a040] px-4 py-2 transition-all cursor-pointer bg-transparent"
        >
          [ GENERATE_AI_SUMMARY ]
        </button>
      )}

      {loading && (
        <div className="border border-[#1a3530] border-l-2 border-l-[#00e5a0] bg-[#081410] p-4">
          <div className="text-[10px] tracking-widest text-[#3a6a5a] uppercase mb-3">AI_PROCESSING...</div>
          <div className="space-y-2">
            <div className="h-2.5 bg-[#0b1a14] rounded animate-pulse w-full"></div>
            <div className="h-2.5 bg-[#0b1a14] rounded animate-pulse w-5/6"></div>
            <div className="h-2.5 bg-[#0b1a14] rounded animate-pulse w-4/6"></div>
          </div>
        </div>
      )}

      {error && (
        <div className="border border-[#1a3530] border-l-2 border-l-[#e05a40] bg-[#081410] p-4 text-[#e05a40] text-xs flex items-center justify-between">
          <span>ERR: {error}</span>
          <button onClick={fetchSummary} className="text-[#00e5a0] border border-[#00e5a040] px-3 py-1 text-[10px] tracking-widest">RETRY</button>
        </div>
      )}

      {summaryData && !loading && (
        <div className={`border border-[#1a3530] border-l-2 bg-[#081410] p-4 text-xs leading-relaxed text-[#5a8a78] ${
          summaryData.grounded ? 'border-l-[#00e5a0]' : 'border-l-[#e0a840]'
        }`}>
          <div className="text-[10px] tracking-widest text-[#3a6a5a] uppercase mb-2">AI_OUTPUT</div>
          <div className="text-[#c8ede3] whitespace-pre-wrap">
            {renderAnswer(summaryData.answer, summaryData.citations)}
          </div>
          {!summaryData.grounded && (
            <div className="mt-3 pt-3 border-t border-[#1a3530] text-[#3a6a5a] text-[10px]">
              LOW_CONFIDENCE: topic not directly covered in indexed lectures.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
