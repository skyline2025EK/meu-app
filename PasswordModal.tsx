import React, { useState, useEffect, useRef } from 'react';
import { CloseIcon, LockClosedIcon } from './icons';

interface PasswordModalProps {
  mode: 'SET' | 'ENTER';
  onClose: () => void;
  onSetPassword: (password: string) => void;
  onEnterPassword: (password: string) => void;
  error: string | null;
}

export const PasswordModal: React.FC<PasswordModalProps> = ({ mode, onClose, onSetPassword, onEnterPassword, error }) => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const title = mode === 'SET' ? 'Create a PIN' : 'Enter PIN';
  const description = mode === 'SET' ? 'Set a 4-digit PIN to protect your secret folder.' : 'Enter your 4-digit PIN to unlock.';
  const buttonText = mode === 'SET' ? 'Save PIN' : 'Unlock';

  useEffect(() => {
    inputRef.current?.focus();
  }, []);
  
  useEffect(() => {
    setLocalError(error);
  }, [error]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (password.length !== 4 || !/^\d{4}$/.test(password)) {
        setLocalError('PIN must be exactly 4 digits.');
        return;
    }

    if (mode === 'SET') {
      if (password !== confirmPassword) {
        setLocalError("PINs do not match.");
        return;
      }
      onSetPassword(password);
    } else {
      onEnterPassword(password);
    }
    setPassword('');
    setConfirmPassword('');
  };

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-80 backdrop-blur-sm flex justify-center items-center z-50 p-4" onClick={onClose}>
      <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-2xl p-8 max-w-sm w-full text-center transform transition-all" onClick={(e) => e.stopPropagation()}>
        <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-purple-600/20 mb-6">
          <LockClosedIcon className="h-8 w-8 text-purple-400" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">{title}</h2>
        <p className="text-gray-400 mb-6">{description}</p>
        
        <form onSubmit={handleSubmit}>
          <input
            ref={inputRef}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            maxLength={4}
            className="w-full bg-gray-700 text-white text-center text-2xl tracking-[1em] py-3 rounded-lg border border-gray-600 focus:ring-2 focus:ring-purple-500 focus:outline-none"
            placeholder="••••"
            autoComplete="new-password"
          />
          {mode === 'SET' && (
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              maxLength={4}
              className="w-full mt-4 bg-gray-700 text-white text-center text-2xl tracking-[1em] py-3 rounded-lg border border-gray-600 focus:ring-2 focus:ring-purple-500 focus:outline-none"
              placeholder="••••"
              autoComplete="new-password"
            />
          )}

          {(localError) && <p className="text-red-400 text-sm mt-4">{localError}</p>}

          <button
            type="submit"
            className="w-full mt-6 bg-purple-600 text-white font-semibold py-3 px-4 rounded-lg hover:bg-purple-700 transition-colors"
          >
            {buttonText}
          </button>
        </form>
         <button
          onClick={onClose}
          className="absolute top-4 right-4 bg-black/20 p-2 rounded-full text-gray-400 hover:text-white transition-colors"
          aria-label="Close"
        >
          <CloseIcon className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
