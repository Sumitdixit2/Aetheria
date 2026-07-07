import React, { useRef } from 'react';
import { FilmSlate, BookOpen, Star, Sparkle, Compass } from '@phosphor-icons/react';
import { motion } from 'motion/react';

export default function RecommendationCard({ item, index }) {
  const cardRef = useRef(null);
  const isMovie = item.type?.toLowerCase() === 'movie';
  const matchNum = parseInt(item.match?.replace('%', '') || '90', 10);
  
  // Format percentage colors
  const getMatchColor = (score) => {
    if (score >= 95) return 'text-cyan-400 border-cyan-500/30 bg-cyan-950/40';
    if (score >= 90) return 'text-emerald-400 border-emerald-500/30 bg-emerald-950/40';
    return 'text-indigo-400 border-indigo-500/30 bg-indigo-950/40';
  };

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    cardRef.current.style.setProperty('--mouse-x', `${x}px`);
    cardRef.current.style.setProperty('--mouse-y', `${y}px`);
  };

  const glowColor = isMovie ? 'rgba(34, 211, 238, 0.25)' : 'rgba(52, 211, 153, 0.25)';

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ 
        duration: 0.6, 
        delay: index * 0.1,
        ease: [0.16, 1, 0.3, 1] 
      }}
      style={{ '--glow-color': glowColor }}
      className="relative flex flex-col justify-between overflow-hidden rounded-2xl glass-panel p-6 shadow-2xl transition-all duration-300 hover:border-cyan-500/20 hover:shadow-cyan-950/20 group hover:-translate-y-1 glow-card"
    >
      {/* Decorative Top Gradient Line */}
      <div className={`absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r ${isMovie ? 'from-cyan-500 to-blue-600' : 'from-emerald-500 to-teal-600'}`} />

      <div>
        {/* Card Header: Type, Match, and Rating */}
        <div className="flex items-center justify-between mb-4">
          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wider uppercase border ${isMovie ? 'bg-cyan-950/30 text-cyan-400 border-cyan-500/20' : 'bg-emerald-950/30 text-emerald-400 border-emerald-500/20'}`}>
            {isMovie ? <FilmSlate className="w-3.5 h-3.5" /> : <BookOpen className="w-3.5 h-3.5" />}
            {item.type || 'Media'}
          </span>
          
          <div className="flex items-center gap-3">
            {item.match ? (
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getMatchColor(matchNum)}`}>
                {item.match} Match
              </span>
            ) : (
              <div className="w-16 h-5 rounded shimmer" />
            )}
            
            {item.rating ? (
              <div className="flex items-center gap-1 text-amber-400 text-sm font-medium">
                <Star weight="fill" className="w-4 h-4" />
                {item.rating}
              </div>
            ) : (
              <div className="w-8 h-5 rounded shimmer" />
            )}
          </div>
        </div>

        {/* Title and Year */}
        <h3 className="text-xl font-bold text-zinc-100 group-hover:text-cyan-400 transition-colors line-clamp-2">
          {item.title || <span className="inline-block w-48 h-6 rounded shimmer" />}
        </h3>
        
        <p className="text-xs font-mono text-zinc-500 mt-1 mb-4">
          {item.year ? `RELEASED/PUBLISHED: ${item.year}` : <span className="inline-block w-24 h-4 rounded shimmer" />}
        </p>

        {/* Genres */}
        <div className="flex flex-wrap gap-1.5 mb-5">
          {item.genres && item.genres.length > 0 ? (
            item.genres.map((genre, gIdx) => (
              <span key={gIdx} className="px-2 py-0.5 bg-zinc-900/80 text-zinc-400 border border-zinc-800 rounded text-xs">
                {genre}
              </span>
            ))
          ) : (
            <div className="flex gap-2 w-full">
              <div className="w-12 h-5 rounded shimmer" />
              <div className="w-16 h-5 rounded shimmer" />
            </div>
          )}
        </div>

        {/* Why You'll Love It Section */}
        <div className="mb-5">
          <h4 className="text-xs font-semibold uppercase text-zinc-400 tracking-wider mb-2 flex items-center gap-1.5">
            <Sparkle className="w-3.5 h-3.5 text-cyan-400" />
            Why you'll love it
          </h4>
          <p className="text-sm text-zinc-300 leading-relaxed min-h-[50px]">
            {item.why || (
              <span className="flex flex-col gap-2">
                <span className="w-full h-3 rounded shimmer" />
                <span className="w-5/6 h-3 rounded shimmer" />
                <span className="w-2/3 h-3 rounded shimmer" />
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Director/Artist Visual Concept (Premium Feature) */}
      <div className="mt-4 pt-4 border-t border-zinc-900">
        <h4 className="text-xs font-semibold uppercase text-zinc-400 tracking-wider mb-2 flex items-center gap-1.5">
          <Compass className="w-3.5 h-3.5 text-emerald-400" />
          Visual Concept Art
        </h4>
        <p className="text-xs text-zinc-400 italic leading-relaxed bg-zinc-900/30 p-3 rounded-lg border border-zinc-900/50">
          {item.visual || (
            <span className="flex flex-col gap-1.5">
              <span className="w-full h-2 rounded shimmer" />
              <span className="w-full h-2 rounded shimmer" />
            </span>
          )}
        </p>
      </div>
    </motion.div>
  );
}
