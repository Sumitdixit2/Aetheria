import React, { useState, useRef } from 'react';
import { Sparkle, FilmSlate, BookOpen, Compass, WarningCircle } from '@phosphor-icons/react';
import { motion, AnimatePresence } from 'motion/react';
import PreferenceForm from './components/PreferenceForm';
import RecommendationCard from './components/RecommendationCard';

export default function App() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [streamText, setStreamText] = useState('');
  const [recommendations, setRecommendations] = useState([]);
  const resultsRef = useRef(null);
  const lastFormDataRef = useRef(null);

  // Parser to extract items from the SSE stream in real-time
  const parseRecommendations = (text) => {
    const items = [];
    const parts = text.split('[ITEM]');
    
    for (let i = 1; i < parts.length; i++) {
      const part = parts[i];
      const isComplete = part.includes('[END_ITEM]');
      const content = part.split('[END_ITEM]')[0];
      
      const lines = content.split('\n');
      const item = { isComplete };
      
      for (const line of lines) {
        const cleanLine = line.trim();
        if (cleanLine.startsWith('TITLE:')) {
          item.title = cleanLine.substring(6).trim();
        } else if (cleanLine.startsWith('YEAR:')) {
          item.year = cleanLine.substring(5).trim();
        } else if (cleanLine.startsWith('TYPE:')) {
          item.type = cleanLine.substring(5).trim();
        } else if (cleanLine.startsWith('RATING:')) {
          item.rating = cleanLine.substring(7).trim();
        } else if (cleanLine.startsWith('GENRES:')) {
          const genresStr = cleanLine.substring(7).trim();
          item.genres = genresStr ? genresStr.split(',').map(g => g.trim()) : [];
        } else if (cleanLine.startsWith('MATCH:')) {
          item.match = cleanLine.substring(6).trim();
        } else if (cleanLine.startsWith('WHY:')) {
          item.why = cleanLine.substring(4).trim();
        } else if (cleanLine.startsWith('VISUAL:')) {
          item.visual = cleanLine.substring(7).trim();
        }
      }
      
      // Ensure we have at least started parsing some data before displaying card
      if (Object.keys(item).length > 1) {
        items.push(item);
      }
    }
    return items;
  };

  const handleFormSubmit = async (formData) => {
    lastFormDataRef.current = formData;
    setIsLoading(true);
    setError(null);
    setStreamText('');
    setRecommendations([]);

    // Scroll to results container
    setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);

    try {
      const response = await fetch('/api/recommendations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP error! Status: ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let done = false;
      let accumulatedText = '';

      while (!done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;
        
        if (value) {
          const chunk = decoder.decode(value, { stream: !done });
          
          // Check for explicit error markers streamed from backend
          if (chunk.includes('[ERROR]:')) {
            throw new Error(chunk.replace('[ERROR]:', '').trim());
          }

          accumulatedText += chunk;
          setStreamText(accumulatedText);
          
          // Parse and update the cards in state
          const parsed = parseRecommendations(accumulatedText);
          setRecommendations(parsed);
        }
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'An error occurred while fetching recommendations.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-[100dvh] flex flex-col justify-between overflow-hidden">
      
      {/* Background Glowing Orbs */}
      <div className="bg-orb top-[-100px] left-[-100px] bg-cyan-500" />
      <div className="bg-orb bottom-[-150px] right-[-100px] bg-emerald-500" />

      {/* Header Navigation */}
      <header className="relative z-10 border-b border-zinc-900 bg-zinc-950/60 backdrop-blur-md h-16 max-h-20 flex items-center px-6 lg:px-12 justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-500 to-emerald-500 flex items-center justify-center shadow-lg shadow-cyan-500/20">
            <Sparkle className="w-4 h-4 text-zinc-950" weight="fill" />
          </div>
          <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-zinc-100 to-zinc-400 bg-clip-text text-transparent">
            AETHERIA
          </span>
        </div>
        <nav className="hidden md:flex gap-6 text-sm text-zinc-400 font-medium">
          <a href="#" className="hover:text-cyan-400 transition-colors">Home</a>
          <a href="#recommendations" className="hover:text-cyan-400 transition-colors">Engine</a>
          <a href="https://github.com" target="_blank" rel="noreferrer" className="hover:text-cyan-400 transition-colors">Docs</a>
        </nav>
      </header>

      {/* Main Content Area */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-6 py-12 md:py-16 flex flex-col gap-16">
        
        {/* Hero Section */}
        <section className="text-center max-w-4xl mx-auto flex flex-col items-center">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wider uppercase border border-cyan-500/10 bg-cyan-950/20 text-cyan-400 mb-6"
          >
            <Sparkle className="w-3.5 h-3.5" />
            AI-Powered Discovery Engine
          </motion.div>
          
          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl md:text-6xl font-extrabold tracking-tight leading-none text-zinc-100 mb-6"
          >
            Find your next story.<br />
            Curated by <span className="bg-gradient-to-r from-cyan-400 via-teal-400 to-emerald-400 bg-clip-text text-transparent glow-text-cyan">Aetheria AI</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-zinc-400 text-base md:text-lg max-w-[65ch] leading-relaxed"
          >
            Ditch generic listings. Input your vibe, mood, and favored tropes, and watch as Gemini crafts highly customized cinematic and literary recommendations in real-time.
          </motion.p>
        </section>

        {/* Dashboard Grid */}
        <section id="recommendations" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Form */}
          <div className="lg:col-span-5">
            <PreferenceForm onSubmit={handleFormSubmit} isLoading={isLoading} />
          </div>

          {/* Right Column: Results */}
          <div ref={resultsRef} className="lg:col-span-7 flex flex-col gap-6 scroll-mt-24">
            
            {/* Header for Results */}
            <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
              <h2 className="text-xl font-semibold text-zinc-100 flex items-center gap-2">
                <Compass className="w-5 h-5 text-cyan-400" />
                Recommendations
              </h2>
              {isLoading && (
                <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                  Streaming live...
                </div>
              )}
            </div>

            {/* Recommendations Output Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 min-h-[300px]">
              <AnimatePresence mode="popLayout">
                {recommendations.length > 0 && (
                  recommendations.map((item, idx) => (
                    <RecommendationCard key={idx} item={item} index={idx} />
                  ))
                )}

                {isLoading && recommendations.length === 0 && (
                  // Initial loading card placeholders before streaming items resolve
                  Array.from({ length: 2 }).map((_, idx) => (
                    <div key={idx} className="glass-panel p-6 rounded-2xl flex flex-col justify-between min-h-[350px] shadow-2xl">
                      <div>
                        <div className="flex justify-between items-center mb-4">
                          <div className="w-20 h-5 rounded shimmer" />
                          <div className="w-12 h-5 rounded shimmer" />
                        </div>
                        <div className="w-3/4 h-6 rounded mb-2 shimmer" />
                        <div className="w-1/2 h-3 rounded mb-6 shimmer" />
                        <div className="flex gap-2 mb-6">
                          <div className="w-12 h-5 rounded shimmer" />
                          <div className="w-16 h-5 rounded shimmer" />
                        </div>
                        <div className="flex flex-col gap-2">
                          <div className="w-full h-3 rounded shimmer" />
                          <div className="w-full h-3 rounded shimmer" />
                          <div className="w-2/3 h-3 rounded shimmer" />
                        </div>
                      </div>
                      <div className="mt-4 pt-4 border-t border-zinc-900/50">
                        <div className="flex flex-col gap-2">
                          <div className="w-full h-2.5 rounded shimmer" />
                          <div className="w-2/3 h-2.5 rounded shimmer" />
                        </div>
                      </div>
                    </div>
                  ))
                )}

                {error && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="col-span-full flex flex-col justify-between rounded-2xl border border-rose-500/20 bg-rose-950/10 p-6 shadow-2xl transition-all duration-300 min-h-[300px] relative overflow-hidden"
                  >
                    {/* Decorative border accent */}
                    <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-rose-500 to-rose-600" />
                    <div className="flex flex-col gap-4">
                      <div className="w-10 h-10 rounded-lg bg-rose-500/10 flex items-center justify-center border border-rose-500/20">
                        <WarningCircle className="w-5 h-5 text-rose-400" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-rose-200">Recommendation Stream Disrupted</h3>
                        <p className="text-xs text-zinc-400 mt-2 leading-relaxed max-w-[60ch]">
                          {error}
                        </p>
                      </div>
                    </div>
                    
                    {lastFormDataRef.current && (
                      <div className="mt-6 pt-4 border-t border-zinc-900/50 flex justify-end">
                        <button 
                          onClick={() => handleFormSubmit(lastFormDataRef.current)}
                          className="px-4 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-zinc-100 hover:border-zinc-700 text-xs font-semibold pressable"
                        >
                          Retry Consulting Oracle
                        </button>
                      </div>
                    )}
                  </motion.div>
                )}

                {!isLoading && !error && recommendations.length === 0 && (
                  // Empty state / Intro placeholder
                  <div className="col-span-full flex flex-col items-center justify-center p-12 text-center border border-dashed border-zinc-800 rounded-2xl bg-zinc-900/10 min-h-[300px]">
                    <div className="w-12 h-12 rounded-xl bg-zinc-900 flex items-center justify-center mb-4 text-zinc-500">
                      <Sparkle className="w-6 h-6" />
                    </div>
                    <h3 className="text-zinc-300 font-medium mb-1">Oracle is dormant</h3>
                    <p className="text-zinc-500 text-xs max-w-xs leading-relaxed">
                      Fill out the questionnaire on the left to invoke personalized recommendations.
                    </p>
                  </div>
                )}
              </AnimatePresence>
            </div>

          </div>
        </section>

      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-zinc-900 bg-zinc-950/60 py-8 px-6 lg:px-12 flex flex-col md:flex-row items-center justify-between text-xs text-zinc-500 gap-4 mt-16">
        <div>
          &copy; {new Date().getFullYear()} Aetheria Engine. Built for the Vibe Coding masterclass.
        </div>
        <div className="flex gap-6">
          <a href="#" className="hover:text-zinc-300 transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-zinc-300 transition-colors">Terms of Service</a>
        </div>
      </footer>

    </div>
  );
}
