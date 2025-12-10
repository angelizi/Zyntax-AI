
import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { NotepadView, NotepadCard } from './components/NotepadView';
import { OptimizerPanel } from './components/OptimizerPanel';
import { GeminiChat } from './components/GeminiChat';
import { ViewState, Thread, Theme, Notepad } from './types';
import { getNotepads, getThreads, trashNotepad, getAllTags } from './services/storageService';
import { IconPlus, IconMessageSquare, IconSparkles } from './components/Icons';

export default function App() {
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  const [theme, setTheme] = useState<Theme>('light');
  const [isOptimizerOpen, setIsOptimizerOpen] = useState(false);
  const [activeThread, setActiveThread] = useState<Thread | null>(null);
  const [isCreatingNotepad, setIsCreatingNotepad] = useState(false);
  const [recentNotepads, setRecentNotepads] = useState<Notepad[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [selectedTag, setSelectedTag] = useState<string | undefined>(undefined);

  // Initialize Theme from LocalStorage
  useEffect(() => {
      const storedTheme = localStorage.getItem('promptpad_theme') as Theme;
      if (storedTheme) setTheme(storedTheme);
  }, []);

  const refreshData = () => {
    setRecentNotepads(getNotepads().slice(0, 4));
    setTags(getAllTags());
  };

  useEffect(() => {
      if (currentView === 'dashboard') {
          refreshData();
      } else {
          // Keep tags updated even when not in dashboard
          setTags(getAllTags());
      }
  }, [currentView, isCreatingNotepad]);

  const toggleTheme = () => {
      const newTheme = theme === 'light' ? 'dark' : 'light';
      setTheme(newTheme);
      localStorage.setItem('promptpad_theme', newTheme);
  };

  const handleOpenOptimizer = (thread: Thread) => {
      setIsOptimizerOpen(true);
      setActiveThread(thread);
  };

  const handleUpdateThread = () => {
     // Trigger re-render if needed
     refreshData();
  };

  // Safe navigation handler that resets creation state
  const handleViewChange = (view: ViewState) => {
      setCurrentView(view);
      setIsCreatingNotepad(false);
      setSelectedTag(undefined);
  };

  const handleTagClick = (tag: string) => {
      setSelectedTag(tag);
      setCurrentView('notepad-tag');
      setIsCreatingNotepad(false);
  };

  const handleNavToNotepadCreate = () => {
      setCurrentView('notepad');
      setIsCreatingNotepad(true);
  };

  const handleFabAction = (action: 'new' | 'chat' | 'optimize') => {
      if (action === 'new') handleNavToNotepadCreate();
      if (action === 'chat') setCurrentView('chat');
      if (action === 'optimize') {
          setCurrentView('notepad');
          // Ideally would highlight instructions to select a thread
      }
  }

  const handleDeleteNotepad = (id: string) => {
    if (window.confirm("Are you sure you want to move this notepad to the Trash?\n\nYou can restore it later from the Trash view.")) {
      trashNotepad(id);
      refreshData();
    }
  };

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <div className="flex-1 p-8 overflow-y-auto">
             <div className="max-w-4xl mx-auto w-full relative">
                <h1 className="text-3xl font-bold mb-8 dark:text-white text-[#1a1a1a]">Prompt Pad</h1>
                
                <h2 className="text-sm font-semibold text-gray-500 mb-4 uppercase tracking-wider">Recent Activity</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-24">
                    {recentNotepads.map(notepad => (
                         <NotepadCard 
                            key={notepad.id} 
                            notepad={notepad} 
                            isExpanded={false}
                            toggleExpand={() => setCurrentView('notepad')} 
                            onDelete={() => handleDeleteNotepad(notepad.id)}
                         />
                    ))}
                    {recentNotepads.length === 0 && (
                        <div className="col-span-2 text-center py-12 border-2 border-dashed border-gray-200 rounded-xl text-gray-400">
                            No recent prompts. Create one to get started.
                        </div>
                    )}
                </div>

                {/* FABs - Bottom Right */}
                <div className="fixed bottom-8 right-8 flex flex-col gap-4 z-50">
                    <button 
                        onClick={() => handleFabAction('chat')}
                        className="w-12 h-12 rounded-full bg-white dark:bg-[#2D2D2D] text-[#27AE60] shadow-lg border border-gray-200 dark:border-gray-700 flex items-center justify-center hover:scale-110 transition tooltip-trigger"
                        title="Gemini Chat"
                    >
                        <IconMessageSquare className="w-5 h-5" />
                    </button>
                    <button 
                        onClick={() => handleFabAction('optimize')}
                        className="w-12 h-12 rounded-full bg-white dark:bg-[#2D2D2D] text-[#27AE60] shadow-lg border border-gray-200 dark:border-gray-700 flex items-center justify-center hover:scale-110 transition"
                        title="Optimizer"
                    >
                        <IconSparkles className="w-5 h-5" />
                    </button>
                    <button 
                        onClick={() => handleFabAction('new')}
                        className="w-14 h-14 rounded-full bg-gradient-to-br from-[#A8E6CF] to-[#27AE60] text-white shadow-xl flex items-center justify-center hover:scale-110 transition"
                        title="New Notepad"
                    >
                        <IconPlus className="w-8 h-8" />
                    </button>
                </div>
             </div>
          </div>
        );
      case 'notepad':
        return (
          <NotepadView 
            onOptimize={handleOpenOptimizer}
            isCreating={isCreatingNotepad}
            setIsCreating={setIsCreatingNotepad}
            filter="recent"
            onUpdate={refreshData}
          />
        );
      case 'notepad-best':
        return (
          <NotepadView 
            onOptimize={handleOpenOptimizer}
            isCreating={false}
            setIsCreating={setIsCreatingNotepad}
            filter="best"
            onUpdate={refreshData}
          />
        );
      case 'notepad-tag':
          return (
            <NotepadView
                onOptimize={handleOpenOptimizer}
                isCreating={false}
                setIsCreating={setIsCreatingNotepad}
                filter="tag"
                tag={selectedTag}
                onUpdate={refreshData}
            />
          );
      case 'trash':
          return (
              <NotepadView 
                onOptimize={() => {}} 
                isCreating={false} 
                setIsCreating={() => {}}
                showTrash={true}
                onUpdate={refreshData}
              />
          )
      case 'chat':
        return <GeminiChat />;
      case 'settings':
        return (
             <div className="flex-1 p-8 text-center text-gray-500">
                <h2 className="text-2xl font-bold mb-4 dark:text-white">Settings</h2>
                <p>Global preferences coming soon.</p>
             </div>
        );
      default:
        return <div>Not found</div>;
    }
  };

  return (
    <Layout 
        currentView={currentView} 
        onChangeView={handleViewChange} 
        theme={theme} 
        toggleTheme={toggleTheme}
        isOptimizerOpen={isOptimizerOpen}
        tags={tags}
        onTagClick={handleTagClick}
        selectedTag={selectedTag}
    >
      <div className="flex w-full h-full relative">
        <div className={`flex-1 flex flex-col h-full transition-all duration-300 ${isOptimizerOpen ? 'mr-[350px]' : ''}`}>
             {renderContent()}
        </div>
        
        {/* Right Panel (Optimizer) */}
        <div 
            className={`absolute top-0 right-0 h-full w-[350px] transform transition-transform duration-300 ease-in-out z-40 bg-white dark:bg-[#1A1A1A] border-l dark:border-gray-800 shadow-xl ${
                isOptimizerOpen ? 'translate-x-0' : 'translate-x-full'
            }`}
        >
             <button 
                onClick={() => setIsOptimizerOpen(false)}
                className="absolute top-4 left-[-40px] bg-white dark:bg-[#1A1A1A] p-2 rounded-l-lg shadow-md border border-r-0 border-gray-200 dark:border-gray-700 text-gray-500 hover:text-[#27AE60]"
            >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
             </button>
            <OptimizerPanel 
                activeThread={activeThread} 
                onClose={() => setIsOptimizerOpen(false)} 
                onUpdate={handleUpdateThread}
            />
        </div>
      </div>
    </Layout>
  );
}
