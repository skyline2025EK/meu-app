import React from 'react';
import { HomeIcon, LockClosedIcon, SettingsIcon, CloseIcon, ChevronRightIcon, UserIcon } from './icons';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  userName: string;
  onNavigate: (view: 'gallery' | 'secret' | 'settings') => void;
  currentView: 'gallery' | 'secret';
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose, userName, onNavigate, currentView }) => {
  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity duration-300 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />

      {/* Sidebar Panel */}
      <div
        className={`fixed top-0 left-0 h-full w-80 bg-gray-900 border-r border-gray-800 shadow-2xl z-50 transform transition-transform duration-300 ease-out flex flex-col ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="p-6 border-b border-gray-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-purple-600/20 flex items-center justify-center text-purple-400">
              <UserIcon className="w-6 h-6" />
            </div>
            <div>
                <h2 className="text-lg font-bold text-white leading-tight">{userName}</h2>
                <p className="text-xs text-gray-500">Free Plan</p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <CloseIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Navigation Links (Folders) */}
        <nav className="flex-grow p-4 overflow-y-auto">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4 px-2">Folders</p>
          
          <ul className="space-y-2">
            <li>
              <button
                onClick={() => onNavigate('gallery')}
                className={`w-full flex items-center justify-between p-3 rounded-xl transition-all ${
                  currentView === 'gallery'
                    ? 'bg-purple-600 text-white shadow-lg shadow-purple-900/20'
                    : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <HomeIcon className="w-5 h-5" />
                  <span className="font-medium">Gallery</span>
                </div>
                {currentView === 'gallery' && <ChevronRightIcon className="w-4 h-4" />}
              </button>
            </li>

            <li>
              <button
                onClick={() => onNavigate('secret')}
                className={`w-full flex items-center justify-between p-3 rounded-xl transition-all ${
                  currentView === 'secret'
                    ? 'bg-purple-600 text-white shadow-lg shadow-purple-900/20'
                    : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <LockClosedIcon className="w-5 h-5" />
                  <span className="font-medium">Secret Folder</span>
                </div>
                {currentView === 'secret' && <ChevronRightIcon className="w-4 h-4" />}
              </button>
            </li>
          </ul>

           <div className="mt-8">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4 px-2">System</p>
             <button
                onClick={() => onNavigate('settings')}
                className="w-full flex items-center gap-3 p-3 rounded-xl text-gray-300 hover:bg-gray-800 hover:text-white transition-all"
              >
                <SettingsIcon className="w-5 h-5" />
                <span className="font-medium">Settings</span>
              </button>
           </div>
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-gray-800">
          <p className="text-center text-xs text-gray-600">Perfect AI v1.2</p>
        </div>
      </div>
    </>
  );
};
