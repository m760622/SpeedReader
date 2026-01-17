import React, { useEffect } from 'react';
import { useStore } from './store/useStore';
import { Screen } from './types';
import { InputScreen } from './components/InputScreen';
import { EditorScreen } from './components/EditorScreen';
import { ReaderScreen } from './components/ReaderScreen';

const App: React.FC = () => {
  const { currentScreen, theme, backgroundColor } = useStore();

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  return (
    <div 
      className="w-full h-screen text-slate-900 dark:text-slate-50 flex flex-col overflow-hidden transition-colors duration-500 ease-in-out"
      style={{ backgroundColor }}
    >
      <main className="flex-1 w-full relative">
        {/* Background Gradients for Aesthetics - Adjusted for both themes */}
        <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] bg-blue-600/20 dark:bg-blue-600/20 rounded-full blur-[128px] pointer-events-none mix-blend-multiply dark:mix-blend-screen" />
        <div className="absolute bottom-[-20%] left-[-10%] w-[500px] h-[500px] bg-purple-600/20 dark:bg-purple-600/20 rounded-full blur-[128px] pointer-events-none mix-blend-multiply dark:mix-blend-screen" />

        <div className="absolute inset-0 z-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 pointer-events-none"></div>

        <div className="relative z-10 w-full h-full">
          {currentScreen === Screen.INPUT && <InputScreen />}
          {currentScreen === Screen.EDITOR && <EditorScreen />}
          {currentScreen === Screen.READER && <ReaderScreen />}
        </div>
      </main>
    </div>
  );
};

export default App;