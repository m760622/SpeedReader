import React from 'react';
import { X, Type, Zap, Layers, Moon, Sun, Palette, LayoutTemplate, Plus, ALargeSmall } from 'lucide-react';
import { useStore } from '../store/useStore';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// Reusable Color Option Component
const ColorOption: React.FC<{ 
  color: string; 
  isSelected: boolean; 
  onClick: () => void; 
  name: string; 
}> = ({ 
  color, 
  isSelected, 
  onClick, 
  name 
}) => (
  <button
    onClick={onClick}
    className={`w-10 h-10 rounded-full border-2 flex-shrink-0 transition-all ${
      isSelected 
        ? 'border-blue-500 dark:border-white scale-110 shadow-lg' 
        : 'border-slate-200 dark:border-slate-700'
    }`}
    style={{ backgroundColor: color }}
    title={name}
    aria-label={`Select ${name}`}
  />
);

// Custom Color Picker Component
const CustomColorPicker = ({
  value,
  onChange,
  title
}: {
  value: string;
  onChange: (val: string) => void;
  title: string;
}) => (
  <div className="relative group w-10 h-10 flex-shrink-0">
    <input 
      type="color" 
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full rounded-full z-10"
      title={title}
    />
    <div className={`w-full h-full rounded-full border-2 border-slate-200 dark:border-slate-600 flex items-center justify-center shadow-sm overflow-hidden transition-transform group-active:scale-95 ${
       // If the current value isn't one of the presets (rudimentary check handled by parent usually, but here we just show the picker icon)
       'bg-gradient-to-br from-slate-100 to-slate-300 dark:from-slate-700 dark:to-slate-800'
    }`}>
      {/* Show the actual selected color as a ring or background if custom? 
          For now, we keep the 'Plus' metaphor for 'Custom', 
          but we can overlay the current color if it's custom.
      */}
      <div className="absolute inset-0 opacity-50 bg-gradient-to-tr from-blue-400/20 to-purple-400/20" />
      <Plus size={16} className="text-slate-500 dark:text-slate-400 relative z-10" />
    </div>
  </div>
);

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const { 
    wpm, setWpm, 
    chunkSize, setChunkSize, 
    fontSize, setFontSize,
    fontFamily, setFontFamily, 
    theme, toggleTheme,
    highlightColor, setHighlightColor,
    backgroundColor, setBackgroundColor
  } = useStore();

  if (!isOpen) return null;

  const intervalSeconds = (60 / wpm).toFixed(2);
  const isSlow = wpm < 30;

  // Preset Colors
  const highlightColors = [
    { name: 'Red', value: '#ef4444' },
    { name: 'Cyan', value: '#06b6d4' },
    { name: 'Yellow', value: '#eab308' },
    { name: 'Green', value: '#22c55e' },
    { name: 'Pink', value: '#d946ef' },
    { name: 'Orange', value: '#f97316' },
  ];

  const darkBackgrounds = [
    { name: 'Slate', value: '#0f172a' },
    { name: 'Black', value: '#000000' },
    { name: 'Midnight', value: '#020617' },
    { name: 'Forest', value: '#022c22' },
    { name: 'Deep', value: '#171717' },
  ];

  const lightBackgrounds = [
    { name: 'Paper', value: '#f8fafc' },
    { name: 'White', value: '#ffffff' },
    { name: 'Sepia', value: '#fffbeb' },
    { name: 'Mist', value: '#f0f9ff' },
    { name: 'Cream', value: '#fafaf9' },
  ];

  const backgroundOptions = theme === 'dark' ? darkBackgrounds : lightBackgrounds;

  const fonts = [
      { name: 'Inter', value: 'Inter' },
      { name: 'Open Sans', value: 'Open Sans' },
      { name: 'Lato', value: 'Lato' },
      { name: 'Roboto Slab', value: 'Roboto Slab' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/40 dark:bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 md:rounded-3xl rounded-t-3xl p-6 shadow-2xl space-y-8 animate-in slide-in-from-bottom-10 duration-300 max-h-[85vh] overflow-y-auto">
        
        <div className="flex items-center justify-between sticky top-0 bg-inherit z-10 pb-2 border-b border-transparent">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">Settings</h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-white/10 rounded-full transition-colors">
            <X size={24} className="text-slate-500 dark:text-slate-400" />
          </button>
        </div>

        <div className="space-y-6">
           {/* Theme Toggle */}
           <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-white/5 rounded-xl">
            <div className="flex items-center gap-2 text-sm text-slate-900 dark:text-slate-200 font-semibold">
              {theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
              <span>{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>
            </div>
            <button 
              onClick={toggleTheme}
              className="px-4 py-2 rounded-lg bg-white dark:bg-white/10 text-slate-900 dark:text-white text-sm font-medium border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/20 transition-colors shadow-sm"
            >
              Switch to {theme === 'dark' ? 'Light' : 'Dark'}
            </button>
           </div>

           {/* Color Pickers */}
           <div className="space-y-4">
              {/* Background Color */}
              <div className="space-y-2">
                 <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                    <LayoutTemplate size={16} /> <span>Background Style</span>
                 </div>
                 <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar items-center">
                    {backgroundOptions.map((bg) => (
                      <ColorOption
                        key={bg.value}
                        color={bg.value}
                        isSelected={backgroundColor === bg.value}
                        onClick={() => setBackgroundColor(bg.value)}
                        name={bg.name}
                      />
                    ))}
                    <CustomColorPicker 
                      value={backgroundColor} 
                      onChange={setBackgroundColor} 
                      title="Custom Background" 
                    />
                 </div>
              </div>

              {/* Highlight Color */}
              <div className="space-y-2">
                 <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                    <Palette size={16} /> <span>Highlight Color</span>
                 </div>
                 <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar items-center">
                    {highlightColors.map((color) => (
                       <ColorOption
                        key={color.value}
                        color={color.value}
                        isSelected={highlightColor === color.value}
                        onClick={() => setHighlightColor(color.value)}
                        name={color.name}
                      />
                    ))}
                    <CustomColorPicker 
                      value={highlightColor} 
                      onChange={setHighlightColor} 
                      title="Custom Highlight" 
                    />
                 </div>
              </div>
           </div>

           {/* Font Selection */}
           <div className="space-y-3">
             <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                <ALargeSmall size={16} /> <span>Typeface</span>
             </div>
             <div className="grid grid-cols-2 gap-2">
                {fonts.map((f) => (
                    <button
                      key={f.value}
                      onClick={() => setFontFamily(f.value)}
                      className={`py-3 px-4 rounded-xl text-sm transition-all border ${
                          fontFamily === f.value 
                          ? 'bg-blue-600 text-white border-blue-600 shadow-md'
                          : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10'
                      }`}
                      style={{ fontFamily: f.value }}
                    >
                        {f.name}
                    </button>
                ))}
             </div>
           </div>

          {/* Speed (WPM) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-300">
              <span className="flex items-center gap-2"><Zap size={16} /> Speed</span>
              <div className="flex flex-col items-end">
                <span className="font-mono bg-blue-100 text-blue-700 dark:bg-blue-600/20 dark:text-blue-300 px-2 py-1 rounded">
                    {wpm} WPM
                </span>
                {isSlow && (
                    <span className="text-xs text-slate-400 mt-1 font-mono">
                        1 word / {Number(intervalSeconds).toFixed(1)}s
                    </span>
                )}
              </div>
            </div>
            <input 
              type="range" 
              min="2" 
              max="1000" 
              step="2" 
              value={wpm} 
              onChange={(e) => setWpm(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
            <div className="flex justify-between text-xs text-slate-400">
                <span>Slow (30s)</span>
                <span>Fast</span>
            </div>
          </div>

          {/* Chunk Size */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-300">
              <span className="flex items-center gap-2"><Layers size={16} /> Chunk Size</span>
              <span className="font-mono bg-purple-100 text-purple-700 dark:bg-purple-600/20 dark:text-purple-300 px-2 py-1 rounded">{chunkSize} Word{chunkSize > 1 ? 's' : ''}</span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {Array.from({ length: 10 }, (_, i) => i + 1).map((size) => (
                <button
                  key={size}
                  onClick={() => setChunkSize(size)}
                  className={`py-2 rounded-lg font-medium transition-all text-sm ${
                    chunkSize === size 
                      ? 'bg-purple-600 text-white shadow-lg shadow-purple-900/50' 
                      : 'bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Font Size */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-300">
              <span className="flex items-center gap-2"><Type size={16} /> Font Size</span>
              <span className="font-mono bg-emerald-100 text-emerald-700 dark:bg-emerald-600/20 dark:text-emerald-300 px-2 py-1 rounded">{fontSize}px</span>
            </div>
            <input 
              type="range" 
              min="20" 
              max="96" 
              step="4" 
              value={fontSize} 
              onChange={(e) => setFontSize(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
          </div>
        </div>

        <div className="pt-2">
           <button 
             onClick={onClose}
             className="w-full py-4 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl text-slate-900 dark:text-slate-200 font-semibold transition-colors"
           >
             Done
           </button>
        </div>

      </div>
    </div>
  );
};