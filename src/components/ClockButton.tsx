import React from 'react';
import { Play, Square, Coffee, RotateCcw } from 'lucide-react';

interface ClockButtonProps {
  isClockedIn: boolean;
  isPaused: boolean;
  currentTime: string;
  onClockToggle: () => void;
  onPauseToggle: () => void;
}

const ClockButton: React.FC<ClockButtonProps> = ({ 
  isClockedIn, 
  isPaused, 
  currentTime, 
  onClockToggle, 
  onPauseToggle
}) => {
  return (
    <div className="flex flex-col items-center space-y-6">
      <div className="text-6xl font-bold neon-text text-purple-300 tabular-nums">
        {currentTime}
      </div>
      
      <div className="flex flex-col space-y-4">
        {!isClockedIn ? (
          // Bouton principal : Pointer l'entrée
          <button
            onClick={onClockToggle}
            className="px-12 py-6 rounded-full text-white font-semibold text-lg transition-all transform hover:scale-105 active:scale-95 shadow-xl neon-button bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400"
          >
            <div className="flex items-center space-x-3">
              <Play size={24} />
              <span>Pointer</span>
            </div>
          </button>
        ) : (
          // Quand on est pointé : boutons pause et sortie
          <>
            <button
              onClick={onClockToggle}
              className="px-12 py-6 rounded-full text-white font-semibold text-lg transition-all transform hover:scale-105 active:scale-95 shadow-xl neon-button bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400"
            >
              <div className="flex items-center space-x-3">
                <Square size={24} />
                <span>Pointer la sortie</span>
              </div>
            </button>
            
            <button
              onClick={onPauseToggle}
              className={`px-8 py-3 rounded-full text-white font-medium text-sm transition-all transform hover:scale-105 active:scale-95 shadow-lg neon-button ${
                isPaused 
                  ? 'bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-500 hover:to-orange-500' 
                  : 'bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-500'
              }`}
            >
              <div className="flex items-center space-x-2">
                <Coffee size={18} />
                <span>{isPaused ? 'Reprendre pause' : 'Faire une pause'}</span>
              </div>
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default ClockButton;
