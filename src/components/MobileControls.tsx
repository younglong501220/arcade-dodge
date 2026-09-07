import React from 'react';
import { Zap } from 'lucide-react';

interface MobileControlsProps {
  bombs: number;
  onTriggerBomb: () => void;
}

export const MobileControls: React.FC<MobileControlsProps> = ({ bombs, onTriggerBomb }) => {
  return (
    <div className="sm:hidden absolute bottom-3 right-3 z-15 pointer-events-auto">
      <button
        onClick={(e) => {
          e.stopPropagation();
          onTriggerBomb();
        }}
        disabled={bombs <= 0}
        className={`w-14 h-14 rounded-full flex flex-col items-center justify-center border-2 transition-all active:scale-95 ${
          bombs > 0
            ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-[0_0_15px_rgba(0,255,204,0.6)] backdrop-blur-md'
            : 'bg-gray-900/40 border-gray-700 text-gray-600 cursor-not-allowed'
        }`}
        title="EMP 炸彈"
      >
        <Zap size={22} className={bombs > 0 ? 'fill-cyan-400 animate-pulse' : ''} />
        <span className="text-[9px] font-arcade font-bold">EMP x{bombs}</span>
      </button>
    </div>
  );
};
