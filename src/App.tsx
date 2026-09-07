import React, { useState, useCallback, useEffect } from 'react';
import { GameState, GameStats } from './types';
import { ArcadeHeader } from './components/ArcadeHeader';
import { GameCanvas } from './components/GameCanvas';
import { StartOverlay } from './components/StartOverlay';
import { GameOverOverlay } from './components/GameOverOverlay';
import { PauseOverlay } from './components/PauseOverlay';
import { MobileControls } from './components/MobileControls';
import { audio } from './utils/audio';

export default function App() {
  const [gameState, setGameState] = useState<GameState>('start');
  const [score, setScore] = useState<number>(0);
  const [highScore, setHighScore] = useState<number>(0);
  const [lives, setLives] = useState<number>(3);
  const [hasShield, setHasShield] = useState<boolean>(false);
  const [bombs, setBombs] = useState<number>(2);
  const [comboMultiplier, setComboMultiplier] = useState<number>(1);
  const [bossActive, setBossActive] = useState<boolean>(false);

  // Settings
  const [isMuted, setIsMuted] = useState<boolean>(audio.isMuted);
  const [bgmEnabled, setBgmEnabled] = useState<boolean>(audio.bgmEnabled);
  const [scanlines, setScanlines] = useState<boolean>(true);

  // Stats on game over
  const [finalStats, setFinalStats] = useState<GameStats>({
    score: 0,
    highScore: 0,
    survivalSeconds: 0,
    coinsCollected: 0,
    grazes: 0,
    bombsUsed: 0,
    maxCombo: 1,
    bossesDefeated: 0,
  });
  const [isNewRecord, setIsNewRecord] = useState<boolean>(false);

  // Token to trigger bomb from UI button
  const [bombTriggerToken, setBombTriggerToken] = useState<number>(0);

  // Load high score & preferences on mount
  useEffect(() => {
    try {
      const savedHi = localStorage.getItem('arcade_dodge_hi');
      if (savedHi) {
        setHighScore(parseInt(savedHi, 10) || 0);
      }
      const savedScan = localStorage.getItem('arcade_dodge_scanlines');
      if (savedScan !== null) {
        setScanlines(savedScan === 'true');
      }
    } catch {
      // ignore
    }
  }, []);

  // Toggle Mute
  const handleToggleMute = useCallback(() => {
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    audio.setMuted(nextMute);
  }, [isMuted]);

  // Toggle BGM
  const handleToggleBgm = useCallback(() => {
    const nextBgm = audio.toggleBgm();
    setBgmEnabled(nextBgm);
  }, []);

  // Toggle Scanlines
  const handleToggleScanlines = useCallback(() => {
    setScanlines((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('arcade_dodge_scanlines', String(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  // Toggle Pause
  const handleTogglePause = useCallback(() => {
    setGameState((prev) => {
      if (prev === 'playing') return 'paused';
      if (prev === 'paused') return 'playing';
      return prev;
    });
  }, []);

  // Start game handler
  const handleStartGame = useCallback(() => {
    setScore(0);
    setLives(3);
    setHasShield(false);
    setBombs(2);
    setComboMultiplier(1);
    setBossActive(false);
    setGameState('playing');
  }, []);

  // Game over handler
  const handleGameOver = useCallback((stats: GameStats) => {
    const isNew = stats.score > stats.highScore || (stats.score > 0 && stats.score >= stats.highScore);
    setIsNewRecord(isNew);
    if (stats.score > stats.highScore) {
      setHighScore(stats.score);
    }
    setFinalStats(stats);
    setGameState('gameover');
  }, []);

  // Stats update from canvas loop
  const handleUpdateStats = useCallback(
    (
      s: number,
      l: number,
      shield: boolean,
      b: number,
      comboMult: number,
      isBoss: boolean
    ) => {
      setScore(s);
      setLives(l);
      setHasShield(shield);
      setBombs(b);
      setComboMultiplier(comboMult);
      setBossActive(isBoss);
    },
    []
  );

  // Trigger bomb request
  const handleTriggerBomb = useCallback(() => {
    setBombTriggerToken((prev) => prev + 1);
  }, []);

  // Keyboard shortcut for pause [P] and quick restart [Space/Enter]
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'p') {
        if (gameState === 'playing' || gameState === 'paused') {
          handleTogglePause();
        }
      } else if (e.key === 'Enter' || e.code === 'Space') {
        if (gameState === 'gameover') {
          e.preventDefault();
          handleStartGame();
        } else if (gameState === 'start') {
          e.preventDefault();
          handleStartGame();
        }
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [gameState, handleTogglePause, handleStartGame]);

  return (
    <main className="relative min-h-screen w-full flex flex-col items-center justify-center p-2 sm:p-4 bg-[#080811] text-white">
      {/* Background ambient neon glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/2 -translate-x-1/2 translate-y-1/2 w-80 h-80 bg-pink-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main Arcade Cabinet Layout */}
      <div className="relative z-10 w-full max-w-[500px] flex flex-col items-center">
        {/* Header HUD */}
        <ArcadeHeader
          score={score}
          highScore={highScore}
          lives={lives}
          maxLives={3}
          hasShield={hasShield}
          bombs={bombs}
          comboMultiplier={comboMultiplier}
          bossActive={bossActive}
          isMuted={isMuted}
          bgmEnabled={bgmEnabled}
          scanlines={scanlines}
          isPaused={gameState === 'paused'}
          isPlaying={gameState === 'playing'}
          onToggleMute={handleToggleMute}
          onToggleBgm={handleToggleBgm}
          onToggleScanlines={handleToggleScanlines}
          onTogglePause={handleTogglePause}
          onTriggerBomb={handleTriggerBomb}
        />

        {/* Playfield Container */}
        <div id="game-container" className="relative w-full flex justify-center">
          <GameCanvas
            gameState={gameState}
            onGameOver={handleGameOver}
            onUpdateStats={handleUpdateStats}
            bombTriggerToken={bombTriggerToken}
            scanlines={scanlines}
          />

          {/* Overlays */}
          {gameState === 'start' && (
            <StartOverlay onStart={handleStartGame} highScore={highScore} />
          )}

          {gameState === 'gameover' && (
            <GameOverOverlay
              stats={finalStats}
              isNewRecord={isNewRecord}
              onRestart={handleStartGame}
            />
          )}

          {gameState === 'paused' && (
            <PauseOverlay
              onResume={() => setGameState('playing')}
              onRestart={handleStartGame}
            />
          )}

          {/* Mobile on-screen Bomb control */}
          {gameState === 'playing' && (
            <MobileControls bombs={bombs} onTriggerBomb={handleTriggerBomb} />
          )}
        </div>

        {/* Footer shortcuts hint */}
        <footer className="mt-2 text-center text-[11px] text-cyan-400/60 font-tech">
          <span>[WASD/方向鍵] 移動</span>
          <span className="mx-2">•</span>
          <span>[空白鍵] EMP大招</span>
          <span className="mx-2">•</span>
          <span>[P] 暫停</span>
          <span className="mx-2">•</span>
          <span>極限擦彈積累連擊倍數</span>
        </footer>
      </div>
    </main>
  );
}
