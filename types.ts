export enum Screen {
  INPUT = 'INPUT',
  EDITOR = 'EDITOR',
  READER = 'READER',
}

export enum Language {
  ENGLISH = 'en',
  ARABIC = 'ar',
  SWEDISH = 'sv',
}

export interface AppState {
  currentScreen: Screen;
  rawText: string;
  processedWords: string[][]; // Array of chunks
  
  // Settings
  wpm: number;
  chunkSize: number;
  fontSize: number;
  fontFamily: string;
  theme: 'dark' | 'light';
  highlightColor: string;
  backgroundColor: string;
  
  // Reader State
  isPlaying: boolean;
  currentChunkIndex: number;
  isRTL: boolean;

  // Actions
  setScreen: (screen: Screen) => void;
  setText: (text: string) => void;
  setWpm: (wpm: number) => void;
  setChunkSize: (size: number) => void;
  setFontSize: (size: number) => void;
  setFontFamily: (font: string) => void;
  setHighlightColor: (color: string) => void;
  setBackgroundColor: (color: string) => void;
  toggleTheme: () => void;
  play: () => void;
  pause: () => void;
  reset: () => void;
  nextChunk: () => void;
  prevChunk: () => void;
  seekTo: (index: number) => void;
}