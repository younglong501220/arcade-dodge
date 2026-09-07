import React from 'react';
import { Play, RotateCcw } from 'lucide-react';

interface PauseOverlayProps {
  onResume: () => void;
  onRestart: () => void;
}

export const PauseOverlay: React.FC<PauseOverlayProps> = ({ onResume, onRestart }) => {
  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 bg-[#070710]/85 backdrop-blur-sm text-center">
      <h2 className="text-2xl sm:text-3xl font-arcade text-purple-400 glow-cyan mb-2">
        PAUSED
      </h2>
      <p className="text-xs text-gray-400 font-tech mb-6">
        遊戲已暫停，深呼吸，準備重新進入戰場！
      </p>

      <div className="flex flex-col sm:flex-row gap-3">
        <button
          onClick={onResume}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-cyan-400 hover:bg-cyan-300 text-black font-arcade text-xs font-bold rounded cursor-pointer transition-all hover:scale-105 shadow-[0_0_15px_rgba(0,255,204,0.5)]"
        >
          <Play size={16} /> 繼續遊戲
        </button>

        <button
          onClick={onRestart}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gray-800 hover:bg-gray-700 text-white font-arcade text-xs font-bold rounded cursor-pointer transition-all"
        >
          <RotateCcw size={16} /> 重新開始
        </button>
      </div>
    </div>
  );
};
