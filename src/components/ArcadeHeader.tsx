import React from 'react';
import { Volume2, VolumeX, Music, Tv, Pause, Play, Heart, Zap, Sparkles, Skull } from 'lucide-react';

interface ArcadeHeaderProps {
  score: number;
  highScore: number;
  lives: number;
  maxLives: number;
  hasShield: boolean;
  bombs: number;
  comboMultiplier: number;
  bossActive: boolean;
  isMuted: boolean;
  bgmEnabled: boolean;
  scanlines: boolean;
  isPaused: boolean;
  isPlaying: boolean;
  onToggleMute: () => void;
  onToggleBgm: () => void;
  onToggleScanlines: () => void;
  onTogglePause: () => void;
  onTriggerBomb?: () => void;
}

export const ArcadeHeader: React.FC<ArcadeHeaderProps> = ({
  score,
  highScore,
  lives,
  maxLives,
  hasShield,
  bombs,
  comboMultiplier,
  bossActive,
  isMuted,
  bgmEnabled,
  scanlines,
  isPaused,
  isPlaying,
  onToggleMute,
  onToggleBgm,
  onToggleScanlines,
  onTogglePause,
  onTriggerBomb,
}) => {
  return (
    <header className="w-full max-w-[480px] mb-2 px-3 py-2 bg-[#0d0e1b]/95 border border-cyan-500/40 rounded-lg flex flex-col gap-2 shadow-[0_0_15px_rgba(0,255,204,0.15)]">
      {/* Top row: Status indicators & control buttons */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
          <span className="font-arcade text-[10px] sm:text-xs text-cyan-300 tracking-wider">
            ARCADE DODGE
          </span>
          {bossActive && (
            <span className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-red-950/80 border border-red-500 text-[10px] font-arcade text-red-400 animate-pulse">
              <Skull size={11} /> BOSS
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          {/* Audio toggle */}
          <button
            id="header-mute-btn"
            onClick={onToggleMute}
            className={`p-1.5 rounded transition-all ${
              isMuted
                ? 'text-gray-500 hover:text-gray-300 bg-gray-900/60'
                : 'text-cyan-300 hover:text-cyan-100 bg-cyan-950/50 border border-cyan-500/40'
            }`}
            title={isMuted ? '開啟音效' : '靜音音效'}
            aria-label={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
          </button>

          {/* BGM toggle */}
          <button
            id="header-bgm-btn"
            onClick={onToggleBgm}
            className={`p-1.5 rounded transition-all ${
              !bgmEnabled
                ? 'text-gray-500 hover:text-gray-300 bg-gray-900/60'
                : 'text-yellow-300 hover:text-yellow-100 bg-yellow-950/40 border border-yellow-500/40'
            }`}
            title={bgmEnabled ? '關閉背景節奏' : '開啟背景節奏'}
            aria-label={bgmEnabled ? 'Disable BGM' : 'Enable BGM'}
          >
            <Music size={15} />
          </button>

          {/* Scanlines toggle */}
          <button
            id="header-scanlines-btn"
            onClick={onToggleScanlines}
            className={`p-1.5 rounded transition-all ${
              !scanlines
                ? 'text-gray-500 hover:text-gray-300 bg-gray-900/60'
                : 'text-pink-400 hover:text-pink-200 bg-pink-950/40 border border-pink-500/40'
            }`}
            title={scanlines ? '關閉 CRT 掃描線' : '開啟 CRT 掃描線'}
            aria-label="Toggle scanlines"
          >
            <Tv size={15} />
          </button>

          {/* Pause toggle (only when active playing) */}
          {isPlaying && (
            <button
              id="header-pause-btn"
              onClick={onTogglePause}
              className="p-1.5 rounded bg-purple-950/50 border border-purple-500/40 text-purple-300 hover:text-purple-100"
              title={isPaused ? '繼續遊戲' : '暫停遊戲'}
              aria-label={isPaused ? 'Resume' : 'Pause'}
            >
              {isPaused ? <Play size={15} /> : <Pause size={15} />}
            </button>
          )}
        </div>
      </div>

      {/* Stats Bar */}
      <div className="flex items-center justify-between font-tech text-sm sm:text-base border-t border-cyan-900/50 pt-1.5">
        {/* Score & Combo */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-cyan-400/80 font-mono tracking-wider">SCORE</span>
              {comboMultiplier > 1 && (
                <span className="px-1 py-0.2 rounded bg-yellow-400 text-black text-[9px] font-arcade font-bold shadow-[0_0_8px_#ffff00] animate-pulse">
                  x{comboMultiplier}
                </span>
              )}
            </div>
            <span className="text-cyan-300 font-bold tracking-widest text-base sm:text-lg glow-cyan">
              {score.toString().padStart(6, '0')}
            </span>
          </div>

          <div className="flex flex-col border-l border-gray-800 pl-2 sm:pl-3">
            <span className="text-[10px] text-pink-400/80 font-mono tracking-wider">BEST</span>
            <span className="text-pink-300 font-bold tracking-widest text-sm sm:text-base">
              {highScore.toString().padStart(6, '0')}
            </span>
          </div>
        </div>

        {/* Lives, Shield & Bombs */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Shield indicator */}
          {hasShield && (
            <div className="flex items-center gap-1 bg-yellow-950/80 border border-yellow-400/60 px-1.5 py-0.5 rounded text-yellow-300 text-xs animate-pulse">
              <Sparkles size={11} />
              <span className="text-[10px] font-bold">SHIELD</span>
            </div>
          )}

          {/* Bombs (EMP) */}
          <div className="flex items-center gap-1">
            <span className="text-[10px] text-cyan-400/70 font-mono">EMP</span>
            <div className="flex gap-0.5">
              {Array.from({ length: 3 }).map((_, idx) => (
                <button
                  key={idx}
                  onClick={onTriggerBomb}
                  disabled={!isPlaying || isPaused || idx >= bombs}
                  className={`p-0.5 rounded transition-all ${
                    idx < bombs
                      ? 'text-cyan-300 hover:text-cyan-100 hover:scale-110 cursor-pointer'
                      : 'text-gray-700 cursor-not-allowed'
                  }`}
                  title={idx < bombs ? '點擊施放 EMP 大招 (清空全屏障礙與彈幕，重創 Boss)' : '炸彈未就緒'}
                >
                  <Zap size={14} className={idx < bombs ? 'fill-cyan-400 drop-shadow-[0_0_4px_#00ffcc]' : ''} />
                </button>
              ))}
            </div>
          </div>

          {/* Lives */}
          <div className="flex items-center gap-0.5">
            {Array.from({ length: maxLives }).map((_, idx) => (
              <Heart
                key={idx}
                size={16}
                className={`transition-all duration-300 ${
                  idx < lives
                    ? 'text-rose-500 fill-rose-500 drop-shadow-[0_0_6px_#ff0055]'
                    : 'text-gray-700'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </header>
  );
};
