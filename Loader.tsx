
import React, { useState, useEffect } from 'react';
import { SparklesIcon } from './icons';

const loadingMessages = [
  "Conjuring pixels from the digital ether...",
  "Painting with artificial intelligence...",
  "Crafting your unique masterpiece...",
  "Assembling stardust into a wallpaper...",
  "Translating your vision into reality..."
];

export const Loader: React.FC = () => {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const intervalId = setInterval(() => {
      setMessageIndex((prevIndex) => (prevIndex + 1) % loadingMessages.length);
    }, 2500);

    return () => clearInterval(intervalId);
  }, []);

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-80 backdrop-blur-sm flex flex-col justify-center items-center z-50">
      <div className="relative flex items-center justify-center">
        <div className="absolute h-24 w-24 rounded-full border-t-4 border-b-4 border-purple-500 animate-spin"></div>
        <SparklesIcon className="h-12 w-12 text-purple-400" />
      </div>
      <p className="mt-6 text-lg text-gray-300 text-center px-4 transition-opacity duration-500">{loadingMessages[messageIndex]}</p>
    </div>
  );
};
