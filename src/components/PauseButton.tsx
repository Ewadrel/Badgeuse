import React from 'react';
import { Coffee, Square } from 'lucide-react';

interface PauseButtonProps {
  isPaused: boolean;
  onPauseToggle: () => void;
}

const PauseButton: React.FC<PauseButtonProps> = ({ isPaused, onPauseToggle }) => {
  return (
    <button
      onClick={onPauseToggle}
      className={`relative px-8 py-3 rounded-full text-white font-medium text-sm transition-all transform hover:scale-105 active:scale-95 shadow-lg ${
        isPaused 
          ? 'neon-button bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500' 
          : 'neon-button bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-500 hover:to-orange-500'
      }`}
    >
      <div className="flex items-center space-x-2">
        {isPaused ? (
          <>
            <Square size={18} />
            <span>Fin de pause</span>
          </>
        ) : (
          <>
            <Coffee size={18} />
            <span>Début pause</span>
          </>
        )}
      </div>
    </button>
  );
};

export default PauseButton;
