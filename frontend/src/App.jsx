import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { SearchForm } from './components/SearchForm';
import { ResultsList } from './components/ResultsList';
import { AISummary } from './components/AISummary';
import { YouTubePlayer } from './components/YouTubePlayer';

export function App() {
  const [query, setQuery] = useState('');
  const [lastQuery, setLastQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [activeVideo, setActiveVideo] = useState(null);
  const [stats, setStats] = useState({ lectures: '126', hours: '68.6h', chunks: '2,933' });

  useEffect(() => {
    fetch('/meta')
      .then(r => r.json())
      .then(m => setStats(prev => ({ ...prev, lectures: String(m.lectures).padStart(2, '0'), hours: m.hours + 'h' })))
      .catch(() => {});
    fetch('/stats')
      .then(r => r.json())
      .then(s => setStats(prev => ({ ...prev, chunks: (s.chunks || 0).toLocaleString() })))
      .catch(() => {});
  }, []);

  const handleSearch = async (searchQuery) => {
    setIsSearching(true);
    setLastQuery(searchQuery);

    try {
      const res = await fetch('/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: searchQuery }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || `Error ${res.status}`);
      setSearchResults(data);

      if (data.results?.length > 0) {
        const b = data.results[0];
        setActiveVideo({ videoId: b.video_id, startSec: b.start_sec, title: b.title });
      }
    } catch (err) {
      setSearchResults({ results: [], confident: false });
    } finally {
      setIsSearching(false);
    }
  };

  const handleJump = (videoId, startSec, title) => {
    setActiveVideo({ videoId, startSec, title });
    // Smooth scroll to video player on mobile
    if (window.innerWidth < 1024) {
      const el = document.getElementById('player-section');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-[#050d0a] lg:overflow-hidden">
      <Header stats={stats} />

      <div className="flex flex-col lg:flex-row flex-1 lg:min-h-0">
        {/* LEFT PANEL: Search & Timestamp Results */}
        <div className="flex flex-col w-full lg:w-[55%] border-b lg:border-b-0 lg:border-r border-[#1a3530] lg:overflow-hidden">
          
          {/* Header hero section & stats counter */}
          <div className="px-4 sm:px-6 lg:px-8 pt-5 lg:pt-8 pb-4 border-b border-[#1a3530] flex-none">
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold leading-tight tracking-tight mb-4 sm:mb-6">
              Find the exact{' '}
              <span className="text-[#00e5a0]">second</span>{' '}
              a topic<br className="hidden sm:inline" /> was explained.
            </h1>

            {/* Stats bar */}
            <div className="flex gap-6 sm:gap-8 mb-5 sm:mb-7">
              <div>
                <div className="text-[9px] tracking-widest text-[#3a6a5a] uppercase mb-1">Lectures</div>
                <div className="text-xl sm:text-2xl font-bold text-[#00e5a0] tabular-nums">{stats.lectures}</div>
              </div>
              <div>
                <div className="text-[9px] tracking-widest text-[#3a6a5a] uppercase mb-1">Indexed</div>
                <div className="text-xl sm:text-2xl font-bold text-[#00e5a0] tabular-nums">{stats.hours}</div>
              </div>
              <div>
                <div className="text-[9px] tracking-widest text-[#3a6a5a] uppercase mb-1">Moments</div>
                <div className="text-xl sm:text-2xl font-bold text-[#00e5a0] tabular-nums">{stats.chunks}</div>
              </div>
            </div>

            {/* Search Input Bar */}
            <SearchForm
              query={query}
              setQuery={setQuery}
              onSearch={handleSearch}
              isLoading={isSearching}
            />
          </div>

          {/* Timestamps results section */}
          <div className="px-4 sm:px-6 lg:px-8 py-4 lg:flex-1 lg:overflow-y-auto">
            <div className="text-[9px] tracking-widest text-[#3a6a5a] uppercase mb-3">
              WHERE THIS WAS EXPLAINED
            </div>

            <ResultsList
              results={searchResults?.results}
              confident={searchResults?.confident !== false}
              activeVideoId={activeVideo?.videoId}
              activeStartSec={activeVideo?.startSec}
              onJump={handleJump}
              isLoading={isSearching}
              query={lastQuery}
            />

            {searchResults?.results?.length > 0 && (
              <AISummary query={lastQuery} onJump={handleJump} />
            )}
          </div>

          {/* Disclaimer Footer */}
          <div className="border-t border-[#1a3530] px-4 sm:px-6 lg:px-8 py-2.5 text-[9px] text-[#3a6a5a] tracking-wide flex-none">
            [!] Answers are generated strictly from indexed transcripts.
          </div>
        </div>

        {/* RIGHT PANEL: Video Player */}
        <div
          id="player-section"
          className="w-full lg:flex-1 flex flex-col bg-[#081410] border-t lg:border-t-0 border-[#1a3530] flex-none lg:flex-1"
        >
          <YouTubePlayer
            videoId={activeVideo?.videoId}
            startSec={activeVideo?.startSec}
            title={activeVideo?.title}
          />
        </div>
      </div>
    </div>
  );
}

export default App;
