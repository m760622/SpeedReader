import { create } from 'zustand';
import { AppState, Screen, Language } from '../types';

// Helper to detect RTL (Arabic)
const isArabicText = (text: string): boolean => {
  const arabicPattern = /[\u0600-\u06FF]/;
  return arabicPattern.test(text);
};

// Helper to chunk text
const chunkText = (text: string, size: number): string[][] => {
  if (!text || !text.trim()) return [['']];
  
  // Normalize whitespace and split
  const words = text.trim().split(/\s+/);
  const chunks: string[][] = [];
  
  for (let i = 0; i < words.length; i += size) {
    chunks.push(words.slice(i, i + size));
  }
  
  return chunks.length > 0 ? chunks : [['']];
};

export const useStore = create<AppState>((set, get) => ({
  currentScreen: Screen.INPUT,
  rawText: '',
  processedWords: [['']],
  
  wpm: 300,
  chunkSize: 1,
  fontSize: 32,
  fontFamily: 'Inter',
  theme: 'dark',
  highlightColor: '#ef4444', 
  backgroundColor: '#0f172a', 
  
  isPlaying: false,
  currentChunkIndex: 0,
  isRTL: false,

  setScreen: (screen) => set({ currentScreen: screen }),
  
  setText: (text) => {
    const isRTL = isArabicText(text);
    
    /**
     * Intelligent Initial Chunking:
     * - Arabic (RTL): Default to 1 word. Arabic words are often morphologically 
     *   rich and visually complex, so 1 word at a time is superior for RSVP.
     * - English/Swedish/Latin-based: Default to 3 words. These languages 
     *   are typically read in small groups more efficiently at speed.
     */
    const initialChunkSize = isRTL ? 1 : 3;

    const processedWords = chunkText(text, initialChunkSize);
    
    set({ 
      rawText: text, 
      processedWords,
      isRTL,
      chunkSize: initialChunkSize,
      currentChunkIndex: 0,
      isPlaying: false
    });
  },

  setWpm: (wpm) => set({ wpm }),
  
  setChunkSize: (size) => {
    if (size < 1) return;
    const { rawText } = get();
    const processedWords = chunkText(rawText, size);
    set({ chunkSize: size, processedWords, currentChunkIndex: 0, isPlaying: false }); 
  },
  
  setFontSize: (size) => set({ fontSize: size }),

  setFontFamily: (font) => set({ fontFamily: font }),
  
  setHighlightColor: (color) => set({ highlightColor: color }),
  
  setBackgroundColor: (color) => set({ backgroundColor: color }),

  toggleTheme: () => set((state) => {
    const newTheme = state.theme === 'dark' ? 'light' : 'dark';
    const newBg = newTheme === 'dark' ? '#0f172a' : '#f8fafc';
    return { theme: newTheme, backgroundColor: newBg };
  }),
  
  play: () => set({ isPlaying: true }),
  
  pause: () => set({ isPlaying: false }),
  
  reset: () => set({ currentChunkIndex: 0, isPlaying: false }),
  
  nextChunk: () => {
    const { currentChunkIndex, processedWords } = get();
    if (currentChunkIndex < processedWords.length - 1) {
      set({ currentChunkIndex: currentChunkIndex + 1 });
    } else {
      set({ isPlaying: false });
    }
  },

  prevChunk: () => {
    const { currentChunkIndex } = get();
    if (currentChunkIndex > 0) {
      set({ currentChunkIndex: currentChunkIndex - 1 });
    }
  },

  seekTo: (index) => {
    const { processedWords } = get();
    const safeIndex = Math.max(0, Math.min(index, processedWords.length - 1));
    set({ currentChunkIndex: safeIndex });
  }
}));