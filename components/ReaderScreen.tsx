import React, { useEffect, useState, useRef } from 'react';
import { Play, Pause, RotateCcw, Settings, ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Screen } from '../types';
import { SettingsModal } from './SettingsModal';

export const ReaderScreen: React.FC = () => {
  const { 
    processedWords, 
    currentChunkIndex, 
    isPlaying, 
    wpm, 
    fontSize,
    fontFamily,
    isRTL,
    highlightColor,
    setScreen, 
    play, 
    pause, 
    nextChunk, 
    prevChunk, 
    seekTo,
    reset 
  } = useStore();

  const [showSettings, setShowSettings] = useState(false);
  const [speedChanged, setSpeedChanged] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevWpmRef = useRef(wpm);

  // Detect speed change for visual feedback
  useEffect(() => {
    if (prevWpmRef.current !== wpm) {
      setSpeedChanged(true);
      const t = setTimeout(() => setSpeedChanged(false), 600);
      prevWpmRef.current = wpm;
      return () => clearTimeout(t);
    }
  }, [wpm]);

  // RSVP Logic
  useEffect(() => {
    if (isPlaying) {
      const chunkLen = processedWords[currentChunkIndex]?.length || 1;
      const interval = chunkLen * (60000 / wpm);

      timerRef.current = setTimeout(() => {
        nextChunk();
      }, interval);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isPlaying, currentChunkIndex, wpm, processedWords, nextChunk]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        isPlaying ? pause() : play();
      } else if (e.code === 'ArrowLeft') {
        prevChunk();
      } else if (e.code === 'ArrowRight') {
        nextChunk();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, pause, play, nextChunk, prevChunk]);

  const progress = (currentChunkIndex / (processedWords.length - 1)) * 100;
  const currentChunk = processedWords[currentChunkIndex] || [];
  
  // Highlighting Logic
  const getWordStyle = (index: number, total: number) => {
    // Logic to always highlight the middle word.
    // If even number (e.g. 2), it highlights the first one (index 0). 
    // If odd (e.g. 3), it highlights index 1.
    const mid = Math.floor((total - 1) / 2);
    const isFocus = index === mid;

    if (isFocus) {
      return {
        color: highlightColor,
        fontWeight: 800, // Extra Bold
        transform: 'scale(1.15)', // Noticeable scale up
        opacity: 1,
        filter: 'none',
        zIndex: 10,
        textShadow: `0 0 20px ${highlightColor}40` // Subtle glow
      };
    }
    
    // Dimmed surrounding words
    return {
        // Inherit color but reduce opacity
        opacity: 0.15,
        fontWeight: 400, // Normal
        filter: 'blur(1.5px)', // Blur effect for peripheral words
        transform: 'scale(0.9)', // Slight scale down
        transition: 'all 0.2s ease'
    };
  };

  return (
    <div className="flex flex-col h-full w-full max-w-4xl mx-auto relative">
      
      {/* Header */}
      <div className="flex items-center justify-between p-4 md:p-6 z-10">
        <button 
          onClick={() => { pause(); setScreen(Screen.INPUT); }}
          className="p-3 bg-white/50 dark:bg-slate-800/50 hover:bg-white/80 dark:hover:bg-slate-700/50 backdrop-blur rounded-full text-slate-700 dark:text-slate-300 transition-colors shadow-sm"
        >
          <ArrowLeft size={24} />
        </button>
        <div className="text-sm font-mono text-slate-500 dark:text-slate-500">
          {currentChunkIndex + 1} / {processedWords.length}
        </div>
        <button 
          onClick={() => { pause(); setShowSettings(true); }}
          className="p-3 bg-white/50 dark:bg-slate-800/50 hover:bg-white/80 dark:hover:bg-slate-700/50 backdrop-blur rounded-full text-slate-700 dark:text-slate-300 transition-colors shadow-sm"
        >
          <Settings size={24} />
        </button>
      </div>

      {/* Main Display */}
      <div className="flex-1 flex items-center justify-center p-4 relative overflow-hidden">
        {/* Focus Guide Lines - Colored by highlight color but faint */}
        <div 
          className="absolute top-1/2 left-0 right-0 h-[2px] -mt-[1px] opacity-10 pointer-events-none transition-colors duration-300" 
          style={{ backgroundColor: highlightColor }}
        />
        <div 
          className="absolute top-0 bottom-0 left-1/2 w-[2px] -ml-[1px] opacity-10 pointer-events-none transition-colors duration-300" 
          style={{ backgroundColor: highlightColor }}
        />

        <div 
          className={`text-center leading-tight select-none flex flex-wrap justify-center items-center gap-6 transition-all duration-100 ${isRTL ? 'flex-row-reverse' : ''}`}
          style={{ 
            fontSize: `${fontSize}px`, 
            fontFamily: isRTL ? '"Noto Sans Arabic", sans-serif' : `"${fontFamily}", sans-serif`
          }}
          dir={isRTL ? 'rtl' : 'ltr'}
        >
          {currentChunk.map((word, i) => (
             <span 
                key={i} 
                className="transition-all duration-200"
                style={getWordStyle(i, currentChunk.length)}
             >
               {word}
             </span>
          ))}
        </div>
      </div>

      {/* Controls */}
      <div className="p-6 pb-10 space-y-6 z-10">
        {/* Progress Bar */}
        <div className="group relative h-2 bg-slate-200 dark:bg-slate-700/50 rounded-full cursor-pointer"
             onClick={(e) => {
               const rect = e.currentTarget.getBoundingClientRect();
               const pct = (e.clientX - rect.left) / rect.width;
               seekTo(Math.floor(pct * processedWords.length));
             }}
        >
          <div 
            className="absolute left-0 top-0 bottom-0 rounded-full transition-all duration-100"
            style={{ width: `${progress}%`, backgroundColor: highlightColor }}
          />
          {/* Scrubber Knob */}
          <div 
             className="absolute top-1/2 -mt-2 h-4 w-4 bg-white shadow-md rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
             style={{ left: `${progress}%`, marginLeft: '-8px' }}
          />
        </div>

        {/* Playback Buttons */}
        <div className="flex items-center justify-center gap-8">
          <button 
            onClick={reset}
            className="p-4 text-slate-400 hover:text-slate-600 dark:hover:text-white dark:hover:bg-white/5 rounded-full transition-colors"
          >
            <RotateCcw size={24} />
          </button>

          <button 
            onClick={prevChunk}
             className="p-4 text-slate-400 hover:text-slate-600 dark:hover:text-white dark:hover:bg-white/5 rounded-full transition-colors hidden md:block"
          >
             <ChevronLeft size={32} />
          </button>

          <button 
            onClick={isPlaying ? pause : play}
            className={`p-8 text-white rounded-3xl shadow-xl transition-all active:scale-95 flex items-center justify-center ${
              speedChanged ? 'ring-4 ring-offset-2 ring-offset-transparent ring-white/50 scale-105' : ''
            }`}
            style={{ backgroundColor: highlightColor, boxShadow: `0 10px 20px -5px ${highlightColor}66` }}
          >
            {isPlaying ? <Pause size={40} fill="currentColor" /> : <Play size={40} fill="currentColor" className="ml-2" />}
          </button>

          <button 
            onClick={nextChunk}
             className="p-4 text-slate-400 hover:text-slate-600 dark:hover:text-white dark:hover:bg-white/5 rounded-full transition-colors hidden md:block"
          >
             <ChevronRight size={32} />
          </button>

           {/* Empty spacer to balance layout if needed */}
           <div className="w-14 hidden md:block" />
        </div>
      </div>

      <SettingsModal isOpen={showSettings} onClose={() => setShowSettings(false)} />
    </div>
  );
};