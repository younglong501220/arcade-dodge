import React from 'react';
import { Play, Shield, Skull, Zap, Award, Sparkles, Flame } from 'lucide-react';

interface StartOverlayProps {
  onStart: () => void;
  highScore: number;
}

export const StartOverlay: React.FC<StartOverlayProps> = ({ onStart, highScore }) => {
  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-between p-3 sm:p-5 bg-[#06060e]/95 backdrop-blur-sm text-center">
      {/* Title */}
      <div className="mt-2 sm:mt-3 flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-3 py-0.5 mb-1.5 rounded-full border border-cyan-500/30 bg-cyan-950/30 text-cyan-300 text-[10px] sm:text-xs font-tech tracking-widest uppercase">
          <Sparkles size={12} className="text-cyan-400" />
          Retro Neon Bullet Hell
        </div>
        <h1 className="text-2xl sm:text-4xl font-arcade text-pink-500 glow-magenta tracking-wider sm:tracking-widest">
          ARCADE DODGE
        </h1>
        <p className="text-[11px] sm:text-xs text-cyan-300 font-tech mt-1 glow-cyan tracking-wider">
          街 機 躲 避 大 作 戰
        </p>
      </div>

      {/* Game Rules and Features Cards */}
      <div className="w-full max-w-sm my-2 flex flex-col gap-2 text-left text-xs font-tech">
        <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
          {/* Feature 1: Boss */}
          <div className="p-2 rounded bg-[#0f101f] border border-red-500/40 flex items-center gap-2">
            <Skull size={16} className="text-red-400 shrink-0 drop-shadow-[0_0_5px_#ff0044]" />
            <div>
              <div className="text-red-400 font-bold text-[11px]">巨大 BOSS 戰</div>
              <div className="text-gray-400 text-[9px]">分數達標降臨，滿屏彈幕</div>
            </div>
          </div>

          {/* Feature 2: Combo */}
          <div className="p-2 rounded bg-[#0f101f] border border-yellow-500/40 flex items-center gap-2">
            <Flame size={16} className="text-yellow-400 shrink-0 drop-shadow-[0_0_5px_#ffcc00]" />
            <div>
              <div className="text-yellow-400 font-bold text-[11px]">擦彈連擊 (COMBO)</div>
              <div className="text-gray-400 text-[9px]">近距擦身積累高達 10x 倍數</div>
            </div>
          </div>

          {/* Feature 3: Bomb */}
          <div className="p-2 rounded bg-[#0f101f] border border-cyan-500/40 flex items-center gap-2">
            <Zap size={16} className="text-cyan-400 shrink-0 drop-shadow-[0_0_5px_#00ffcc]" />
            <div>
              <div className="text-cyan-400 font-bold text-[11px]">EMP 必殺大招</div>
              <div className="text-gray-400 text-[9px]">[空白鍵] 清屏重創 Boss</div>
            </div>
          </div>

          {/* Feature 4: Shield */}
          <div className="p-2 rounded bg-[#0f101f] border border-green-500/40 flex items-center gap-2">
            <Shield size={16} className="text-green-400 shrink-0 drop-shadow-[0_0_5px_#00ff88]" />
            <div>
              <div className="text-green-400 font-bold text-[11px]">能量晶體與護盾</div>
              <div className="text-gray-400 text-[9px]">+200分並吸收一次致命撞擊</div>
            </div>
          </div>
        </div>

        {/* Controls Guide */}
        <div className="p-2 rounded bg-[#090b16] border border-gray-800 text-[10px] sm:text-[11px] text-gray-300 flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <span className="text-cyan-400 font-bold">🎮 鍵盤操作:</span>
            <span className="font-mono text-gray-300">[WASD / 方向鍵] 移動，[Space] 大招</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-cyan-400 font-bold">🖱️ 滑鼠 / 觸控:</span>
            <span className="font-mono text-gray-300">拖曳戰機，自動發射離子炮</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-pink-400 font-bold">⚡ 擦彈翻倍:</span>
            <span className="font-mono text-gray-300">擦過隕石/彈幕可維持連擊倒數條</span>
          </div>
        </div>

        {highScore > 0 && (
          <div className="flex items-center justify-center gap-1.5 text-xs text-yellow-400 py-0.5 font-arcade">
            <Award size={13} />
            <span>BEST RECORD: {highScore}</span>
          </div>
        )}
      </div>

      {/* Start Button */}
      <div className="mb-2 sm:mb-3">
        <button
          id="startBtn"
          onClick={onStart}
          className="group relative inline-flex items-center justify-center gap-2.5 px-7 py-3 bg-cyan-400 hover:bg-cyan-300 text-[#05050a] font-arcade text-xs sm:text-sm font-bold rounded cursor-pointer transition-all duration-200 transform hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(0,255,204,0.7)]"
        >
          <Play size={16} className="fill-[#05050a]" />
          <span>START GAME</span>
        </button>
        <p className="text-[10px] text-gray-500 mt-1.5 font-tech">
          點擊開始遊戲並啟用 8-Bit 街機音效與背景合成音樂
        </p>
      </div>
    </div>
  );
};
