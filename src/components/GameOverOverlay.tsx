import React from 'react';
import { RotateCcw, Trophy, Clock, Crosshair, Shield, Skull, Flame } from 'lucide-react';
import { GameStats } from '../types';

interface GameOverOverlayProps {
  stats: GameStats;
  isNewRecord: boolean;
  onRestart: () => void;
}

export const GameOverOverlay: React.FC<GameOverOverlayProps> = ({
  stats,
  isNewRecord,
  onRestart,
}) => {
  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-between p-3 sm:p-5 bg-[#070710]/95 backdrop-blur-md text-center animate-fade-in">
      <div className="mt-2 sm:mt-3">
        {isNewRecord ? (
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 mb-1.5 rounded-full border border-yellow-400 bg-yellow-950/60 text-yellow-300 text-[10px] sm:text-xs font-arcade animate-bounce shadow-[0_0_15px_rgba(255,220,0,0.5)]">
            <Trophy size={13} /> NEW RECORD!
          </div>
        ) : (
          <div className="text-rose-500/80 font-tech text-[10px] tracking-widest uppercase mb-0.5">
            MISSION TERMINATED
          </div>
        )}

        <h1 className="text-2xl sm:text-4xl font-arcade text-rose-500 glow-magenta tracking-wider">
          GAME OVER
        </h1>
        <p className="text-[11px] text-gray-400 font-tech mt-1">
          戰機已損毀，感謝你的英勇奮戰！
        </p>
      </div>

      {/* Stats Breakdown */}
      <div className="w-full max-w-xs my-2 bg-[#0d0e1b] border border-rose-500/30 rounded-lg p-3 sm:p-3.5 flex flex-col gap-2 font-tech text-xs">
        <div className="flex items-center justify-between border-b border-gray-800 pb-1.5">
          <span className="text-gray-400">本次得分 (SCORE)</span>
          <span className="text-cyan-300 font-bold text-lg font-mono glow-cyan">
            {stats.score}
          </span>
        </div>

        <div className="flex items-center justify-between border-b border-gray-800 pb-1.5">
          <span className="text-gray-400 flex items-center gap-1">
            <Trophy size={13} className="text-yellow-400" />
            最高歷史記錄 (BEST)
          </span>
          <span className="text-yellow-400 font-bold text-base font-mono">
            {stats.highScore}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1.5 pt-0.5 text-center">
          <div className="p-1 rounded bg-black/40 border border-gray-800 flex flex-col items-center">
            <Flame size={12} className="text-yellow-400 mb-0.5" />
            <span className="text-[9px] text-gray-400">最高連擊</span>
            <span className="text-yellow-300 font-bold text-xs">{stats.maxCombo}x</span>
          </div>

          <div className="p-1 rounded bg-black/40 border border-gray-800 flex flex-col items-center">
            <Skull size={12} className="text-rose-400 mb-0.5" />
            <span className="text-[9px] text-gray-400">擊敗 BOSS</span>
            <span className="text-rose-300 font-bold text-xs">{stats.bossesDefeated} 隻</span>
          </div>

          <div className="p-1 rounded bg-black/40 border border-gray-800 flex flex-col items-center">
            <Crosshair size={12} className="text-pink-400 mb-0.5" />
            <span className="text-[9px] text-gray-400">極限擦彈</span>
            <span className="text-pink-300 font-bold text-xs">{stats.grazes} 次</span>
          </div>

          <div className="p-1 rounded bg-black/40 border border-gray-800 flex flex-col items-center">
            <Clock size={12} className="text-cyan-400 mb-0.5" />
            <span className="text-[9px] text-gray-400">存活時間</span>
            <span className="text-cyan-300 font-bold text-xs">{stats.survivalSeconds}s</span>
          </div>

          <div className="p-1 rounded bg-black/40 border border-gray-800 flex flex-col items-center">
            <Shield size={12} className="text-green-400 mb-0.5" />
            <span className="text-[9px] text-gray-400">能量晶體</span>
            <span className="text-green-300 font-bold text-xs">{stats.coinsCollected} 枚</span>
          </div>

          <div className="p-1 rounded bg-black/40 border border-gray-800 flex flex-col items-center">
            <span className="text-[10px] text-cyan-400 mb-0.5 font-bold">⚡</span>
            <span className="text-[9px] text-gray-400">消耗大招</span>
            <span className="text-cyan-300 font-bold text-xs">{stats.bombsUsed} 次</span>
          </div>
        </div>
      </div>

      {/* Retry Button */}
      <div className="mb-2 sm:mb-3">
        <button
          id="restartBtn"
          onClick={onRestart}
          className="inline-flex items-center justify-center gap-2 px-7 py-3 bg-rose-500 hover:bg-rose-400 text-white font-arcade text-xs sm:text-sm font-bold rounded cursor-pointer transition-all duration-200 transform hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(255,0,85,0.7)]"
        >
          <RotateCcw size={16} />
          <span>RETRY</span>
        </button>
        <p className="text-[10px] text-gray-500 mt-1 font-tech">
          按 [Space] 或 [Enter] 亦可快速重新開始
        </p>
      </div>
    </div>
  );
};
