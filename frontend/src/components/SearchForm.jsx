import React from 'react';

const EXAMPLES = [
  { text: 'memoization aur tabulation ka difference', highlight: 'memoization' },
  { text: 'sliding window kab use kare', highlight: 'sliding' },
  { text: 'dijkstra kaise kaam karta hai', highlight: null },
  { text: 'recursion template', highlight: null },
  { text: 'number of islands kaise solve kare', highlight: null },
  { text: 'aggressive cows problem', highlight: null },
];

function HighlightChip({ text, highlight, onClick }) {
  if (!highlight) {
    return (
      <button
        onClick={() => onClick(text)}
        className="px-3 py-1.5 border border-[#1a3530] hover:border-[#00e5a040] text-[#3a6a5a] hover:text-[#c8ede3] text-[11px] tracking-wide transition-all cursor-pointer bg-transparent rounded-sm"
      >
        {text}
      </button>
    );
  }
  const parts = text.split(highlight);
  return (
    <button
      onClick={() => onClick(text)}
      className="px-3 py-1.5 border border-[#1a3530] hover:border-[#00e5a040] text-[#3a6a5a] hover:text-[#c8ede3] text-[11px] tracking-wide transition-all cursor-pointer bg-transparent rounded-sm"
    >
      {parts[0]}<span className="text-[#00e5a0]">{highlight}</span>{parts[1]}
    </button>
  );
}

export function SearchForm({ query, setQuery, onSearch, isLoading }) {
  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) onSearch(query.trim());
  };

  return (
    <div>
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-0 border border-[#1a3530] hover:border-[#00e5a040] focus-within:border-[#00e5a080] focus-within:shadow-[0_0_16px_#00e5a020] bg-[#081410] rounded-sm transition-all"
      >
        <span className="pl-4 pr-2 text-[#00e5a0] font-bold text-sm select-none">$</span>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          maxLength={500}
          autoFocus
          autoComplete="off"
          placeholder="Ask about a DSA concept..."
          className="flex-1 min-w-0 bg-transparent text-[#c8ede3] placeholder-[#3a6a5a] focus:outline-none py-3 text-sm tracking-wide font-mono"
        />
        <button
          type="submit"
          disabled={isLoading || !query.trim()}
          className="px-5 py-3 bg-[#00e5a0] hover:bg-[#00ffb0] text-[#050d0a] font-bold text-xs tracking-widest uppercase transition-all disabled:opacity-40 disabled:cursor-default rounded-sm"
        >
          {isLoading ? '...' : 'ASK_EXEC'}
        </button>
      </form>

      <div className="flex flex-wrap gap-2 mt-4">
        {EXAMPLES.map((ex, i) => (
          <HighlightChip
            key={i}
            text={ex.text}
            highlight={ex.highlight}
            onClick={(t) => { setQuery(t); onSearch(t); }}
          />
        ))}
      </div>
    </div>
  );
}
