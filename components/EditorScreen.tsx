import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Screen } from '../types';
import { Button } from './Button';

export const EditorScreen: React.FC = () => {
  const { rawText, setText, setScreen } = useStore();
  const [text, setLocalText] = useState(rawText);
  const [wordCount, setWordCount] = useState(0);

  useEffect(() => {
    const count = text.trim().split(/\s+/).filter(w => w.length > 0).length;
    setWordCount(count);
  }, [text]);

  const handleSave = () => {
    setText(text);
    setScreen(Screen.READER);
  };

  const handleBack = () => {
    setScreen(Screen.INPUT);
  };

  return (
    <div className="flex flex-col h-full max-w-2xl mx-auto p-4 md:p-6 space-y-4">
      <div className="flex items-center justify-between">
        <button 
          onClick={handleBack}
          className="p-2 hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition-colors"
        >
          <ArrowLeft className="text-slate-600 dark:text-slate-300" />
        </button>
        <div className="flex flex-col items-center">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Editor</h2>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                {wordCount} word{wordCount !== 1 ? 's' : ''}
            </span>
        </div>
        <div className="w-10" /> {/* Spacer for alignment */}
      </div>

      <div className="flex-1 bg-white/50 dark:bg-slate-800/30 rounded-2xl p-1 border border-slate-200 dark:border-white/10 shadow-sm relative">
        <textarea
          className="w-full h-full bg-transparent border-none p-4 text-lg text-slate-800 dark:text-slate-200 focus:outline-none resize-none"
          value={text}
          onChange={(e) => setLocalText(e.target.value)}
          dir="auto"
          placeholder="Start typing..."
        />
      </div>

      <Button variant="primary" onClick={handleSave}>
        <Save size={20} /> Save & Read
      </Button>
    </div>
  );
};