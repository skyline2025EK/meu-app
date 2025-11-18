
import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { generateWallpaper } from './services/geminiService';
import { 
  loadWallpapers, saveWallpapers, 
  loadPasswordHash, savePasswordHash, 
  loadSecretWallpaperIds, saveSecretWallpaperIds,
  loadSettings, saveSettings
} from './services/storageService';
import { hashPassword, verifyPassword } from './utils/crypto';
import type { Wallpaper, GenerationMode, AspectRatio } from './types';
import { WallpaperCard } from './components/WallpaperCard';
import { WallpaperModal } from './components/WallpaperModal';
import { Loader } from './components/Loader';
import { PasswordModal } from './components/PasswordModal';
import { Sidebar } from './components/Sidebar';
import { SettingsModal } from './components/SettingsModal';
import { 
  SparklesIcon, KeyIcon, ImageIcon, CloseIcon, LockClosedIcon, MenuIcon,
  Ratio916Icon, Ratio11Icon, Ratio169Icon, Ratio34Icon
} from './components/icons';

interface AIStudio {
  hasSelectedApiKey: () => Promise<boolean>;
  openSelectKey: () => Promise<void>;
}

const ApiKeySelector: React.FC<{ onKeySelect: () => void }> = ({ onKeySelect }) => (
  <div className="fixed inset-0 bg-gray-900 z-50 flex justify-center items-center p-4">
    <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-2xl p-8 max-w-lg text-center transform transition-all">
      <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-purple-600/20 mb-6">
        <KeyIcon className="h-8 w-8 text-purple-400" />
      </div>
      <h2 className="text-2xl font-bold text-white mb-3">API Key Required</h2>
      <p className="text-gray-400 mb-6">
        To generate images with the Imagen 4.0 model, please select your Google AI Studio API key. Ensure your key is associated with a project that has billing enabled.
      </p>
      <button
        onClick={onKeySelect}
        className="w-full bg-purple-600 text-white font-semibold py-3 px-4 rounded-lg flex items-center justify-center gap-2 hover:bg-purple-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-purple-500"
      >
        Select Your API Key
      </button>
      <a 
        href="https://ai.google.dev/gemini-api/docs/billing" 
        target="_blank" 
        rel="noopener noreferrer" 
        className="text-sm text-gray-500 hover:text-purple-400 mt-4 block transition-colors"
      >
        Learn more about API keys and billing
      </a>
    </div>
  </div>
);

const MODES: { id: GenerationMode; label: string }[] = [
  { id: 'wallpaper', label: 'Wallpaper' },
  { id: 'logo', label: 'Logo Marca' },
  { id: 'photo', label: 'Foto' },
  { id: 'anime', label: 'Anime' },
  { id: 'cyberpunk', label: 'Cyberpunk' },
  { id: 'magic', label: 'Magia' },
];

const ASPECT_RATIOS: { id: AspectRatio; label: string; icon: React.FC<{className?: string}> }[] = [
  { id: '9:16', label: 'Story', icon: Ratio916Icon },
  { id: '3:4', label: 'Portrait', icon: Ratio34Icon },
  { id: '1:1', label: 'Square', icon: Ratio11Icon },
  { id: '16:9', label: 'Landscape', icon: Ratio169Icon },
];

type ViewType = 'gallery' | 'secret';

const App: React.FC = () => {
  // --- State: Data ---
  const [prompt, setPrompt] = useState<string>('');
  const [selectedMode, setSelectedMode] = useState<GenerationMode>('wallpaper');
  const [selectedRatio, setSelectedRatio] = useState<AspectRatio>('9:16');
  const [allWallpapers, setAllWallpapers] = useState<Wallpaper[]>([]);
  const [secretWallpaperIds, setSecretWallpaperIds] = useState<Set<string>>(new Set());
  const [passwordHash, setPasswordHash] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>('Guest');
  
  // --- State: UI & Navigation ---
  const [currentView, setCurrentView] = useState<ViewType>('gallery');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // --- State: Async & Status ---
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedWallpaper, setSelectedWallpaper] = useState<Wallpaper | null>(null);
  const [hasSelectedKey, setHasSelectedKey] = useState(false);
  const [referenceImage, setReferenceImage] = useState<{ data: string; mimeType: string; name: string } | null>(null);
  
  // --- State: Auth & Logic ---
  const [isSecretFolderUnlocked, setIsSecretFolderUnlocked] = useState<boolean>(false);
  const [showPasswordModal, setShowPasswordModal] = useState<'SET' | 'ENTER' | false>(false);
  const [pendingSecretWallpaperId, setPendingSecretWallpaperId] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- Initialization ---
  useEffect(() => {
    const checkApiKey = async () => {
      const aistudio = (window as any).aistudio as AIStudio | undefined;
      if (aistudio) {
        const hasKey = await aistudio.hasSelectedApiKey();
        setHasSelectedKey(hasKey);
      }
      setIsLoading(false);
    };

    checkApiKey();
    
    const loadedWallpapers = loadWallpapers();
    if (loadedWallpapers.length > 0) {
      setAllWallpapers(loadedWallpapers);
    } else {
      const initialWallpapers: Wallpaper[] = [
        { id: '1', url: 'https://picsum.photos/seed/a/540/960', prompt: 'Cosmic Ocean Waves', aspectRatio: '9:16' },
        { id: '2', url: 'https://picsum.photos/seed/b/540/960', prompt: 'Floating Crystal Islands', aspectRatio: '9:16' },
        { id: '3', url: 'https://picsum.photos/seed/c/540/960', prompt: 'Serene Mountain Valley', aspectRatio: '9:16' },
        { id: '4', url: 'https://picsum.photos/seed/d/540/960', prompt: 'Enchanted Forest Path', aspectRatio: '9:16' },
      ];
      setAllWallpapers(initialWallpapers);
    }

    setPasswordHash(loadPasswordHash());
    setSecretWallpaperIds(new Set(loadSecretWallpaperIds()));
    setUserName(loadSettings().userName);
  }, []);

  // --- Persistence Effects ---
  useEffect(() => { saveWallpapers(allWallpapers); }, [allWallpapers]);
  useEffect(() => { saveSecretWallpaperIds(Array.from(secretWallpaperIds)); }, [secretWallpaperIds]);
  useEffect(() => { savePasswordHash(passwordHash); }, [passwordHash]);
  useEffect(() => { saveSettings({ userName }); }, [userName]);

  // --- Handlers: API Key & File ---
  const handleSelectKey = async () => {
    const aistudio = (window as any).aistudio as AIStudio | undefined;
    if (aistudio) {
      await aistudio.openSelectKey();
      setHasSelectedKey(true);
      setError(null);
    }
  };
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please upload a valid image file.');
        return;
      }
      const reader = new FileReader();
      reader.onload = (loadEvent) => {
        const base64String = loadEvent.target?.result as string;
        const pureBase64 = base64String.substring(base64String.indexOf(',') + 1);
        setReferenceImage({ data: pureBase64, mimeType: file.type, name: file.name });
        setError(null);
      };
      reader.onerror = () => { setError('Failed to read the image file.'); };
      reader.readAsDataURL(file);
    }
  };

  const removeReferenceImage = () => {
    setReferenceImage(null);
    if(fileInputRef.current) { fileInputRef.current.value = ""; }
  };

  // --- Handlers: Generation ---
  const handleGenerate = useCallback(async (currentPrompt: string) => {
    if (!currentPrompt.trim()) { setError("Please enter a prompt to generate."); return; }
    if (!hasSelectedKey) { setError("Please select an API key before generating."); return; }

    setIsLoading(true);
    setError(null);

    try {
      const imageUrl = await generateWallpaper(currentPrompt, selectedMode, selectedRatio, referenceImage ?? undefined);
      const newWallpaper: Wallpaper = {
        id: new Date().toISOString(),
        url: imageUrl,
        prompt: currentPrompt,
        aspectRatio: selectedRatio,
      };
      setAllWallpapers(prev => [newWallpaper, ...prev]);
      removeReferenceImage();
    } catch (err: any) {
       const errorMessage = err.toString() || 'Failed to generate image.';
       if (errorMessage.includes('API key not valid') || errorMessage.includes('permission denied') || errorMessage.includes('Forbidden')) {
         setError('Your API key seems invalid or lacks permissions. Please select a valid key.');
         setHasSelectedKey(false);
       } else {
         setError(errorMessage);
       }
    } finally {
      setIsLoading(false);
    }
  }, [hasSelectedKey, referenceImage, selectedMode, selectedRatio]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    handleGenerate(prompt);
  };
  
  // --- Handlers: Security & Secret Folder ---
  const requestAccessToSecretFolder = () => {
    if (!passwordHash) {
      setShowPasswordModal('SET');
    } else if (isSecretFolderUnlocked) {
      setCurrentView('secret');
      setIsSidebarOpen(false);
    } else {
      setShowPasswordModal('ENTER');
    }
  };
  
  const handleSetPassword = async (password: string) => {
    const hash = await hashPassword(password);
    setPasswordHash(hash);
    setIsSecretFolderUnlocked(true);
    setShowPasswordModal(false);
    if (pendingSecretWallpaperId) {
        setSecretWallpaperIds(prev => new Set(prev).add(pendingSecretWallpaperId));
        setPendingSecretWallpaperId(null);
    }
    setCurrentView('secret');
  };
  
  const handleUnlockAttempt = async (password: string) => {
    if (!passwordHash) return;
    const isCorrect = await verifyPassword(password, passwordHash);
    if (isCorrect) {
      setIsSecretFolderUnlocked(true);
      setShowPasswordModal(false);
      setCurrentView('secret');
      setIsSidebarOpen(false);
      setError(null);
    } else {
      setError('Incorrect PIN. Please try again.');
    }
  };

  const handleToggleSecretStatus = (wallpaperId: string) => {
    if (!passwordHash) {
      setPendingSecretWallpaperId(wallpaperId);
      setShowPasswordModal('SET');
      return;
    }
    setSecretWallpaperIds(prev => {
        const newSet = new Set(prev);
        if (newSet.has(wallpaperId)) {
            newSet.delete(wallpaperId);
        } else {
            newSet.add(wallpaperId);
        }
        return newSet;
    });
  };

  // --- Handlers: Navigation & Settings ---
  const handleNavigation = (view: 'gallery' | 'secret' | 'settings') => {
    if (view === 'settings') {
        setIsSettingsOpen(true);
        setIsSidebarOpen(false);
        return;
    }
    
    if (view === 'secret') {
        requestAccessToSecretFolder();
    } else {
        setCurrentView('gallery');
        setIsSidebarOpen(false);
    }
  };

  const handleUpdateName = (newName: string) => {
    setUserName(newName);
    setIsSettingsOpen(false);
  };

  // --- Derived State ---
  const mainGalleryWallpapers = useMemo(() => allWallpapers.filter(w => !secretWallpaperIds.has(w.id)), [allWallpapers, secretWallpaperIds]);
  const secretGalleryWallpapers = useMemo(() => allWallpapers.filter(w => secretWallpaperIds.has(w.id)), [allWallpapers, secretWallpaperIds]);


  if (!hasSelectedKey) {
      return <ApiKeySelector onKeySelect={handleSelectKey} />;
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col">
      {isLoading && <Loader />}
      
      <Sidebar 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)} 
        userName={userName}
        onNavigate={handleNavigation}
        currentView={currentView}
      />

      {isSettingsOpen && (
        <SettingsModal 
            currentName={userName} 
            onSave={handleUpdateName} 
            onClose={() => setIsSettingsOpen(false)} 
        />
      )}

      {showPasswordModal && (
        <PasswordModal
          mode={showPasswordModal}
          onClose={() => { setShowPasswordModal(false); setError(null); }}
          onSetPassword={handleSetPassword}
          onEnterPassword={handleUnlockAttempt}
          error={error}
        />
      )}
      
      {/* App Header */}
      <header className="sticky top-0 z-30 bg-gray-900/90 backdrop-blur-md border-b border-gray-800 px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
            <button 
                onClick={() => setIsSidebarOpen(true)}
                className="p-2 -ml-2 hover:bg-gray-800 rounded-full transition-colors text-gray-300 hover:text-white"
                aria-label="Open Menu"
            >
                <MenuIcon className="w-7 h-7" />
            </button>
             <h1 className="text-xl font-black bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-indigo-600 tracking-tight">
                PERFECT AI
            </h1>
        </div>
        <div className="flex items-center gap-3">
             {currentView === 'secret' && (
                 <div className="flex items-center gap-2 px-3 py-1 bg-purple-900/30 border border-purple-500/30 rounded-full">
                     <LockClosedIcon className="w-4 h-4 text-purple-400" />
                     <span className="text-xs font-bold text-purple-300 uppercase tracking-wider">Secret</span>
                 </div>
             )}
             <div className="text-right hidden sm:block">
                 <p className="text-xs text-gray-400">Hello,</p>
                 <p className="text-sm font-bold text-white leading-none">{userName}</p>
             </div>
        </div>
      </header>

      <main className="flex-grow container mx-auto px-4 py-8">
        {currentView === 'secret' ? (
            // --- Secret Folder View ---
            <div className="animate-fade-in">
                <div className="flex justify-between items-center mb-8">
                    <h2 className="text-2xl font-bold text-white">Secret Folder</h2>
                    <button onClick={() => setCurrentView('gallery')} className="text-sm text-purple-400 hover:text-purple-300 font-medium">
                        Back to Gallery
                    </button>
                </div>
                
                {secretGalleryWallpapers.length > 0 ? (
                    <div className="columns-2 sm:columns-3 md:columns-4 lg:columns-5 xl:columns-6 gap-4 md:gap-6 space-y-4 md:space-y-6">
                      {secretGalleryWallpapers.map((wallpaper) => (
                        <WallpaperCard 
                            key={wallpaper.id} 
                            wallpaper={wallpaper} 
                            onView={setSelectedWallpaper} 
                            onToggleSecret={handleToggleSecretStatus} 
                            isSecret={true} 
                        />
                      ))}
                    </div>
                ) : (
                    <div className="text-center py-20 border-2 border-dashed border-gray-800 rounded-xl">
                        <LockClosedIcon className="w-16 h-16 text-gray-700 mx-auto mb-4" />
                        <h3 className="text-xl font-medium text-gray-500">Folder is Empty</h3>
                        <p className="text-gray-600 mt-2">Hide images from the main gallery to see them here.</p>
                        <button 
                            onClick={() => setCurrentView('gallery')}
                            className="mt-6 px-6 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors"
                        >
                            Go to Gallery
                        </button>
                    </div>
                )}
            </div>
        ) : (
            // --- Main Gallery View ---
            <div className="animate-fade-in">
                <div className="max-w-2xl mx-auto mb-12 flex flex-col items-center">
                  <div className="text-center mb-8">
                      <h2 className="text-3xl md:text-4xl font-bold text-white mb-2">Create Magic</h2>
                      <p className="text-gray-400">Choose a style, format, and describe your vision.</p>
                  </div>

                  {/* Mode Selector */}
                  <div className="w-full overflow-x-auto pb-2 mb-4 no-scrollbar flex gap-2 justify-start md:justify-center px-2">
                    {MODES.map((mode) => (
                      <button
                        key={mode.id}
                        onClick={() => setSelectedMode(mode.id)}
                        className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200 border ${
                          selectedMode === mode.id
                            ? 'bg-purple-600 text-white border-purple-500 shadow-lg shadow-purple-900/50'
                            : 'bg-gray-800 text-gray-300 border-gray-700 hover:bg-gray-700 hover:border-gray-600'
                        }`}
                      >
                        {mode.label}
                      </button>
                    ))}
                  </div>

                  {/* Aspect Ratio Selector (Social Media Formats) */}
                  <div className="flex gap-4 mb-6 justify-center flex-wrap">
                    {ASPECT_RATIOS.map((ratio) => (
                      <button
                        key={ratio.id}
                        onClick={() => setSelectedRatio(ratio.id)}
                        className={`flex flex-col items-center gap-1.5 p-2 rounded-lg transition-all duration-200 group ${
                          selectedRatio === ratio.id
                            ? 'text-purple-400 bg-purple-900/20'
                            : 'text-gray-500 hover:text-gray-300 hover:bg-gray-800'
                        }`}
                        title={ratio.label}
                      >
                        <div className={`p-1.5 rounded-md border transition-all duration-200 ${
                             selectedRatio === ratio.id ? 'border-purple-500 bg-purple-600/20' : 'border-gray-600 group-hover:border-gray-500'
                        }`}>
                             <ratio.icon className="w-5 h-5" />
                        </div>
                        <span className="text-[10px] uppercase font-bold tracking-wide">{ratio.label}</span>
                      </button>
                    ))}
                  </div>

                  {/* Input Form */}
                  <form onSubmit={handleSubmit} className="relative w-full">
                     <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="absolute left-2 top-1/2 -translate-y-1/2 bg-gray-700 hover:bg-gray-600 text-white font-semibold p-2.5 rounded-full flex items-center justify-center transition-all duration-200"
                        aria-label="Upload reference image"
                    >
                        <ImageIcon className="w-5 h-5"/>
                    </button>
                    <input
                      type="text"
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      placeholder={`Describe your ${selectedMode === 'wallpaper' ? 'image' : selectedMode}...`}
                      className="w-full pl-14 pr-32 py-4 bg-gray-800 border border-gray-700 rounded-full text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-200 shadow-xl"
                    />
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="absolute right-2 top-1/2 -translate-y-1/2 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800 disabled:cursor-not-allowed text-white font-semibold py-2.5 px-6 rounded-full flex items-center gap-2 transition-all duration-200 shadow-lg shadow-purple-900/30"
                    >
                      <SparklesIcon className="w-5 h-5"/>
                      <span className="hidden sm:inline">Generate</span>
                    </button>
                  </form>
                  {error && !showPasswordModal && <p className="text-red-400 text-center mt-4 bg-red-900/20 py-2 px-4 rounded-lg">{error}</p>}
                  
                  {referenceImage && (
                    <div className="mt-4 relative self-center w-48 h-auto p-2 border-2 border-dashed border-gray-600 rounded-lg bg-gray-800/50 animate-fade-in">
                        <img src={`data:${referenceImage.mimeType};base64,${referenceImage.data}`} alt="Reference" className="rounded-md w-full" />
                        <p className="text-xs text-gray-400 truncate mt-2 text-center">{referenceImage.name}</p>
                        <button
                            onClick={removeReferenceImage}
                            className="absolute -top-2 -right-2 bg-red-600 text-white p-1 rounded-full hover:bg-red-700 transition-colors z-10 shadow-sm"
                            aria-label="Remove reference image"
                        >
                            <CloseIcon className="w-4 h-4" />
                        </button>
                    </div>
                  )}
                </div>
                
                {/* Grid (Masonry Style) */}
                <div className="columns-2 sm:columns-3 md:columns-4 lg:columns-5 xl:columns-6 gap-4 md:gap-6 space-y-4 md:space-y-6">
                  {mainGalleryWallpapers.map((wallpaper) => (
                    <WallpaperCard 
                        key={wallpaper.id} 
                        wallpaper={wallpaper} 
                        onView={setSelectedWallpaper} 
                        onToggleSecret={handleToggleSecretStatus} 
                        isSecret={false} 
                    />
                  ))}
                </div>
            </div>
        )}
      </main>
      <WallpaperModal wallpaper={selectedWallpaper} onClose={() => setSelectedWallpaper(null)} />
    </div>
  );
};

export default App;
