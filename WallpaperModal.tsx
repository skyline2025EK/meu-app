import React, { useEffect } from 'react';
import type { Wallpaper } from '../types';
import { CloseIcon, DownloadIcon } from './icons';

interface WallpaperModalProps {
  wallpaper: Wallpaper | null;
  onClose: () => void;
}

const handleDownload = (url: string, prompt: string) => {
    const link = document.createElement('a');
    link.href = url;
    const safePrompt = prompt.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    link.download = `perfect-ai-wallpaper-${safePrompt.slice(0, 20)}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

export const WallpaperModal: React.FC<WallpaperModalProps> = ({ wallpaper, onClose }) => {
  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('keydown', handleEsc);
    };
  }, [onClose]);

  if (!wallpaper) return null;

  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-md flex justify-center items-center z-50 p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative bg-gray-800 rounded-lg shadow-2xl w-full max-w-md md:max-w-lg lg:max-w-xl h-full max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative flex-grow w-full h-full p-2">
            <img src={wallpaper.url} alt={wallpaper.prompt} className="w-full h-full object-contain rounded-md" />
        </div>
        <div className="p-4 bg-gray-800/50 rounded-b-lg">
          <p className="text-gray-300 text-sm mb-4">{wallpaper.prompt}</p>
          <button
            onClick={() => handleDownload(wallpaper.url, wallpaper.prompt)}
            className="w-full bg-purple-600 text-white font-semibold py-3 px-4 rounded-lg flex items-center justify-center gap-2 hover:bg-purple-700 transition-all duration-200"
          >
            <DownloadIcon className="w-5 h-5" />
            Download
          </button>
        </div>
         <button
          onClick={onClose}
          className="absolute top-2 right-2 bg-black/40 p-2 rounded-full text-white hover:bg-black/60 transition-colors"
          aria-label="Close"
        >
          <CloseIcon className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};