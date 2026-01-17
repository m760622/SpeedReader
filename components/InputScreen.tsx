import React, { useState, useRef, useEffect } from 'react';
import { Camera, Clipboard, Play, Edit3, Loader2, Moon, Sun, Info } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Screen } from '../types';
import { Button } from './Button';
import { extractTextFromImage } from '../services/geminiService';

export const InputScreen: React.FC = () => {
  const { setText, setScreen, rawText, theme, toggleTheme } = useStore();
  const [inputText, setInputText] = useState(rawText);
  const [isLoading, setIsLoading] = useState(false);
  const [showPasteHint, setShowPasteHint] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleNext = () => {
    if (!inputText.trim()) return;
    setText(inputText);
    setScreen(Screen.READER);
  };

  const handleEdit = () => {
    setText(inputText);
    setScreen(Screen.EDITOR);
  };

  const handlePaste = async () => {
    try {
      // Modern browsers require a user gesture and HTTPS/Secure context for readText.
      // Many platforms block this by default for privacy.
      if (!navigator.clipboard || !navigator.clipboard.readText) {
        throw new Error('Clipboard API not available or limited');
      }
      
      const text = await navigator.clipboard.readText();
      if (text) {
        setInputText(prev => prev + (prev ? '\n' : '') + text);
        // Focus textarea after pasting for convenience
        textareaRef.current?.focus();
      } else {
        // If it worked but was empty, show hint anyway as feedback
        triggerPasteHint();
      }
    } catch (err) {
      console.warn('Programmatic paste blocked by browser security policy:', err);
      // Fallback: Guide the user to perform the action manually
      triggerPasteHint();
    }
  };

  const triggerPasteHint = () => {
    setShowPasteHint(true);
    // Focusing the textarea allows the user to immediately press Ctrl+V
    textareaRef.current?.focus();
    // Auto-hide hint after a few seconds
    setTimeout(() => setShowPasteHint(false), 4000);
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        const base64Data = base64String.split(',')[1];
        const mimeType = file.type || "image/jpeg";
        
        const extractedText = await extractTextFromImage(base64Data, mimeType);
        setInputText(prev => prev + (prev ? '\n' : '') + extractedText);
        setIsLoading(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error("OCR failed", error);
      alert("Failed to extract text. Please try again.");
      setIsLoading(false);
    }
  };

  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="flex flex-col h-full w-full max-w-md mx-auto p-6 space-y-6 relative">
      <button 
        onClick={toggleTheme}
        className="absolute top-4 right-4 p-2 bg-white/10 dark:bg-white/5 hover:bg-black/5 dark:hover:bg-white/10 rounded-full text-slate-600 dark:text-slate-300 transition-colors z-20"
      >
        {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
      </button>

      <div className="flex-1 flex flex-col space-y-4 pt-8">
        <h1 className="text-3xl font-bold text-center bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent">
          Speed Reader
        </h1>
        
        <div className="relative flex-1 group">
          <textarea
            ref={textareaRef}
            className="w-full h-full bg-white/50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 text-lg text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-none transition-all shadow-sm"
            placeholder="Paste text here or scan an image..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={isLoading}
            dir="auto"
          />
          
          {/* Paste Hint Overlay (Animated Fallback) */}
          {showPasteHint && (
             <div className="absolute top-4 left-1/2 -translate-x-1/2 w-max px-5 py-3 bg-slate-900 dark:bg-blue-600 text-white text-sm font-bold rounded-2xl shadow-2xl flex items-center gap-3 animate-in slide-in-from-top-4 fade-in duration-300 z-30 border border-white/20">
                <div className="p-1.5 bg-white/20 rounded-lg">
                  <Info size={16} />
                </div>
                <div className="flex flex-col">
                  <span className="leading-tight">Browser blocked direct paste.</span>
                  <span className="text-xs opacity-80 font-normal">Press Ctrl+V (or ⌘V) to Paste manually.</span>
                </div>
             </div>
          )}

          {inputText.length === 0 && !isLoading && !showPasteHint && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-30 text-slate-500 dark:text-slate-400">
              <Clipboard size={48} />
            </div>
          )}
          
          {isLoading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm rounded-2xl z-10">
              <Loader2 className="w-10 h-10 text-blue-500 animate-spin mb-2" />
              <span className="text-sm text-blue-600 dark:text-blue-300 font-medium">Gemini is reading your image...</span>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Button variant="secondary" onClick={handlePaste} disabled={isLoading}>
          <Clipboard size={20} /> Paste
        </Button>
        <Button variant="secondary" onClick={triggerFileUpload} disabled={isLoading}>
          <Camera size={20} /> Scan
        </Button>
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept="image/*" 
          onChange={handleImageUpload}
        />
      </div>

      {inputText.length > 0 && (
        <div className="flex gap-3 animate-in fade-in slide-in-from-bottom-4 duration-500">
           <Button variant="secondary" onClick={handleEdit} className="flex-1">
            <Edit3 size={20} /> Edit
          </Button>
          <Button variant="primary" onClick={handleNext} className="flex-1">
            <Play size={20} /> Read
          </Button>
        </div>
      )}
    </div>
  );
};