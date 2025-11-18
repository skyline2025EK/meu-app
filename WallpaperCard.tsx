
import React from 'react';
import type { Wallpaper, AspectRatio } from '../types';
import { DownloadIcon, EyeIcon, EyeSlashIcon } from './icons';

interface WallpaperCardProps {
  wallpaper: Wallpaper;
  onView: (wallpaper: Wallpaper) => void;
  onToggleSecret: (wallpaperId: string) => void;
  isSecret: boolean;
}

const handleDownload = (e: React.MouseEvent, url: string, prompt: string) => {
    e.stopPropagation();
    const link = document.createElement('a');
    link.href = url;
    const safePrompt = prompt.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    link.download = `perfect-ai-art-${safePrompt.slice(0, 20)}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

// Helper to get aspect ratio class
const getAspectRatioClass = (ratio?: AspectRatio) => {
    switch (ratio) {
        case '1:1': return 'aspect-square';
        case '16:9': return 'aspect-video';
        case '3:4': return 'aspect-[3/4]';
        case '9:16':
        default: return 'aspect-[9/16]';
    }
};

export const WallpaperCard: React.FC<WallpaperCardProps> = ({ wallpaper, onView, onToggleSecret, isSecret }) => {
  const aspectClass = getAspectRatioClass(wallpaper.aspectRatio);

  return (
    <div
      className={`group relative w-full mb-4 overflow-hidden rounded-lg shadow-lg cursor-pointer transform transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/20 ${aspectClass}`}
      onClick={() => onView(wallpaper)}
    >
      <img src={wallpaper.url} alt={wallpaper.prompt} className="w-full h-full object-cover" loading="lazy"/>
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      <div className="absolute bottom-0 left-0 right-0 p-4 transform translate-y-full group-hover:translate-y-0 transition-transform duration-300 flex items-end justify-between">
        <p className="text-white text-sm font-medium truncate mr-12">{wallpaper.prompt}</p>
        <div className="flex gap-2">
            <button
              onClick={(e) => { e.stopPropagation(); onToggleSecret(wallpaper.id); }}
              className="bg-white/20 backdrop-blur-sm p-2 rounded-full text-white hover:bg-white/30 transition-colors"
              aria-label={isSecret ? "Unhide" : "Hide"}
            >
              {isSecret ? <EyeIcon className="w-5 h-5" /> : <EyeSlashIcon className="w-5 h-5" />}
            </button>
            <button
              onClick={(e) => handleDownload(e, wallpaper.url, wallpaper.prompt)}
              className="bg-white/20 backdrop-blur-sm p-2 rounded-full text-white hover:bg-white/30 transition-colors"
              aria-label="Download"
            >
              <DownloadIcon className="w-5 h-5" />
            </button>
        </div>
      </div>
    </div>
  );
};
