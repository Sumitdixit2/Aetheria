import React, { useState } from 'react';
import { Sparkle, FilmSlate, BookOpen, Shuffle } from '@phosphor-icons/react';

const MOOD_SUGGESTIONS = [
  'Existential Dread',
  'Cozy & Warm',
  'Brain-Melting Sci-Fi',
  'Melancholic & Beautiful',
  'Whimsical & Magical',
  'Tense & Unsettling',
  'Nostalgic',
  'Intellectually Stimulating'
];

const GENRE_SUGGESTIONS = [
  'Sci-Fi', 'Fantasy', 'Mystery', 'Thriller', 'Horror',
  'Cyberpunk', 'Dystopian', 'Biography', 'Philosophy', 'Adventure'
];

export default function PreferenceForm({ onSubmit, isLoading }) {
  const [mediaType, setMediaType] = useState('Mixed');
  const [mood, setMood] = useState('');
  const [selectedGenres, setSelectedGenres] = useState([]);
  const [pastFavorites, setPastFavorites] = useState('');
  const [tropes, setTropes] = useState('');

  const toggleGenre = (genre) => {
    if (selectedGenres.includes(genre)) {
      setSelectedGenres(selectedGenres.filter((g) => g !== genre));
    } else {
      setSelectedGenres([...selectedGenres, genre]);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      mediaType,
      mood,
      genres: selectedGenres,
      pastFavorites,
      tropes
    });
  };

  return (
    <form onSubmit={handleFormSubmit} className="glass-panel rounded-2xl p-6 md:p-8 border border-zinc-800/80 shadow-2xl relative z-10 flex flex-col gap-6">
      
      {/* 1. Media Type Selector */}
      <div>
        <label className="block text-xs font-semibold uppercase text-zinc-400 tracking-wider mb-3">
          What are you in the mood for?
        </label>
        <div className="grid grid-cols-3 gap-3">
          {[
            { id: 'Movie', label: 'Movies', icon: FilmSlate },
            { id: 'Book', label: 'Books', icon: BookOpen },
            { id: 'Mixed', label: 'Mixed', icon: Shuffle }
          ].map((type) => {
            const Icon = type.icon;
            const isSelected = mediaType === type.id;
            return (
              <button
                key={type.id}
                type="button"
                onClick={() => setMediaType(type.id)}
                className={`pressable flex flex-col items-center justify-center py-4 px-3 rounded-xl border text-sm font-medium transition-all ${
                  isSelected
                    ? 'bg-cyan-950/40 text-cyan-400 border-cyan-500/50 shadow-[0_0_15px_rgba(6,182,212,0.15)]'
                    : 'bg-zinc-900/40 text-zinc-400 border-zinc-800 hover:border-zinc-700 hover:text-zinc-200'
                }`}
              >
                <Icon className="w-5 h-5 mb-2" weight={isSelected ? 'fill' : 'regular'} />
                {type.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Mood Input */}
      <div>
        <label className="block text-xs font-semibold uppercase text-zinc-400 tracking-wider mb-2">
          Describe Your Current Mood / Vibe
        </label>
        <input
          type="text"
          value={mood}
          onChange={(e) => setMood(e.target.value)}
          placeholder="e.g. Feeling lonely on a rainy Sunday, looking for mind-bending twists"
          className="w-full bg-zinc-900/60 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30 transition-all"
        />
        
        {/* Mood suggestions */}
        <div className="flex flex-wrap gap-2 mt-3">
          {MOOD_SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => setMood(suggestion)}
              className={`px-3 py-1 rounded-full text-xs transition-all border ${
                mood === suggestion
                  ? 'bg-cyan-950/40 text-cyan-400 border-cyan-500/30'
                  : 'bg-zinc-900/50 text-zinc-400 border-zinc-800 hover:border-zinc-700 hover:text-zinc-200'
              }`}
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Genre Selector */}
      <div>
        <label className="block text-xs font-semibold uppercase text-zinc-400 tracking-wider mb-2">
          Target Genres (Optional)
        </label>
        <div className="flex flex-wrap gap-2">
          {GENRE_SUGGESTIONS.map((genre) => {
            const isSelected = selectedGenres.includes(genre);
            return (
              <button
                key={genre}
                type="button"
                onClick={() => toggleGenre(genre)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                  isSelected
                    ? 'bg-emerald-950/40 text-emerald-400 border-emerald-500/50 shadow-[0_0_10px_rgba(16,185,129,0.1)]'
                    : 'bg-zinc-900/50 text-zinc-400 border-zinc-800 hover:border-zinc-700 hover:text-zinc-200'
                }`}
              >
                {genre}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Past Favorites */}
      <div>
        <label className="block text-xs font-semibold uppercase text-zinc-400 tracking-wider mb-2">
          Things you loved in the past
        </label>
        <input
          type="text"
          value={pastFavorites}
          onChange={(e) => setPastFavorites(e.target.value)}
          placeholder="e.g. Interstellar, Blade Runner 2049, Neuromancer"
          className="w-full bg-zinc-900/60 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30 transition-all"
        />
      </div>

      {/* 5. Tropes */}
      <div>
        <label className="block text-xs font-semibold uppercase text-zinc-400 tracking-wider mb-2">
          Specific tropes / Themes / Keywords
        </label>
        <input
          type="text"
          value={tropes}
          onChange={(e) => setTropes(e.target.value)}
          placeholder="e.g. Unreliable narrator, time dilation, cyberpunk aesthetics, AI rights"
          className="w-full bg-zinc-900/60 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30 transition-all"
        />
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isLoading}
        className="pressable relative w-full flex items-center justify-center gap-2 py-4 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 text-zinc-950 font-bold hover:shadow-[0_0_25px_rgba(6,182,212,0.3)] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none mt-2"
      >
        <Sparkle className="w-5 h-5 text-zinc-950" weight="fill" />
        {isLoading ? 'Consulting the Oracle...' : 'Generate Recommendations'}
      </button>

    </form>
  );
}
