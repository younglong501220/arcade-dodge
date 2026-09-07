import React, { useEffect, useRef, useCallback } from 'react';
import {
  GameState,
  Player,
  Enemy,
  Boss,
  BossBullet,
  PlayerBullet,
  Item,
  Particle,
  FloatingText,
  Shockwave,
  ComboState,
  GameStats,
} from '../types';
import { audio } from '../utils/audio';

interface GameCanvasProps {
  gameState: GameState;
  onGameOver: (stats: GameStats) => void;
  onUpdateStats: (
    score: number,
    lives: number,
    hasShield: boolean,
    bombs: number,
    comboMultiplier: number,
    bossActive: boolean
  ) => void;
  bombTriggerToken: number;
  scanlines: boolean;
}

const CANVAS_WIDTH = 480;
const CANVAS_HEIGHT = 640;

export const GameCanvas: React.FC<GameCanvasProps> = ({
  gameState,
  onGameOver,
  onUpdateStats,
  bombTriggerToken,
  scanlines,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // High score ref
  const highScoreRef = useRef<number>(0);
  useEffect(() => {
    try {
      const saved = localStorage.getItem('arcade_dodge_hi');
      if (saved) {
        highScoreRef.current = parseInt(saved, 10) || 0;
      }
    } catch {
      // ignore
    }
  }, []);

  // Player state
  const playerRef = useRef<Player>({
    x: CANVAS_WIDTH / 2,
    y: CANVAS_HEIGHT - 100,
    radius: 13,
    speed: 6.2,
    lives: 3,
    maxLives: 3,
    invulnerable: 0,
    hasShield: false,
    bombs: 2,
    maxBombs: 3,
    trail: [],
    shootCooldown: 0,
  });

  // Entities refs
  const enemiesRef = useRef<Enemy[]>([]);
  const bossRef = useRef<Boss | null>(null);
  const bossBulletsRef = useRef<BossBullet[]>([]);
  const playerBulletsRef = useRef<PlayerBullet[]>([]);
  const itemsRef = useRef<Item[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const floatingTextsRef = useRef<FloatingText[]>([]);
  const shockwavesRef = useRef<Shockwave[]>([]);

  // Input refs
  const keysRef = useRef<{ [key: string]: boolean }>({});
  const mousePosRef = useRef<{ x: number; y: number } | null>(null);

  // Game tracking refs
  const scoreRef = useRef<number>(0);
  const spawnCounterRef = useRef<number>(0);
  const shakeTimeRef = useRef<number>(0);
  const shakeIntensityRef = useRef<number>(6);
  const startTimeRef = useRef<number>(Date.now());
  const grazesRef = useRef<number>(0);
  const coinsCollectedRef = useRef<number>(0);
  const bombsUsedRef = useRef<number>(0);
  const bossesDefeatedRef = useRef<number>(0);

  // Combo system ref
  const comboRef = useRef<ComboState>({
    count: 0,
    multiplier: 1,
    timer: 0,
    maxTimer: 180, // 3 seconds at 60fps
  });
  const maxComboRef = useRef<number>(1);

  // Boss milestone ref (First boss at 800, then every 1200 score)
  const nextBossScoreRef = useRef<number>(800);
  const warningTimerRef = useRef<number>(0);

  // Background stars
  const starsRef = useRef<{ x: number; y: number; speed: number; size: number; alpha: number }[]>([]);
  useEffect(() => {
    const stars = [];
    for (let i = 0; i < 45; i++) {
      stars.push({
        x: Math.random() * CANVAS_WIDTH,
        y: Math.random() * CANVAS_HEIGHT,
        speed: Math.random() * 1.5 + 0.5,
        size: Math.random() * 1.8 + 0.8,
        alpha: Math.random() * 0.7 + 0.3,
      });
    }
    starsRef.current = stars;
  }, []);

  // Particle explosion
  const createExplosion = useCallback(
    (x: number, y: number, color: string, count = 16, maxSpeed = 4.5) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * maxSpeed + 0.8;
        particlesRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: Math.random() * 2.8 + 1,
          color,
          alpha: 1,
          decay: Math.random() * 0.025 + 0.02,
          shape: Math.random() > 0.4 ? 'circle' : 'spark',
        });
      }
    },
    []
  );

  // Floating text
  const addFloatingText = useCallback(
    (text: string, x: number, y: number, color: string, size = 12) => {
      floatingTextsRef.current.push({
        id: Math.random(),
        text,
        x,
        y,
        color,
        alpha: 1,
        vy: -1.2,
        size,
      });
    },
    []
  );

  // EMP Bomb / Ultimate Skill
  const triggerBomb = useCallback(() => {
    if (gameState !== 'playing') return;
    const p = playerRef.current;
    if (p.bombs <= 0) return;

    p.bombs--;
    bombsUsedRef.current++;
    audio.play('bomb');

    // Create massive expanding shockwave
    shockwavesRef.current.push({
      x: p.x,
      y: p.y,
      radius: 10,
      maxRadius: Math.hypot(CANVAS_WIDTH, CANVAS_HEIGHT),
      alpha: 1,
      color: '#00ffcc',
      lineWidth: 7,
    });

    shakeTimeRef.current = 24;
    shakeIntensityRef.current = 14;

    const mult = comboRef.current.multiplier;

    // 1. Clear all normal enemies
    let destroyed = 0;
    enemiesRef.current.forEach((e) => {
      createExplosion(e.x, e.y, e.color, 12, 4);
      scoreRef.current += 50 * mult;
      destroyed++;
    });
    enemiesRef.current = [];

    // 2. Clear all boss bullets
    bossBulletsRef.current.forEach((b) => {
      createExplosion(b.x, b.y, b.color, 6, 2.5);
      scoreRef.current += 10 * mult;
      destroyed++;
    });
    bossBulletsRef.current = [];

    // 3. Heavy damage to Boss if present
    const boss = bossRef.current;
    if (boss && boss.alive) {
      const bombDamage = 160;
      boss.hp -= bombDamage;
      boss.hitFlash = 10;
      createExplosion(boss.x, boss.y + 20, '#00ffff', 25, 5);
      addFloatingText(`EMP STRIKE -${bombDamage}!`, boss.x, boss.y + 40, '#00ffff', 14);
    }

    addFloatingText(`EMP BLAST CLEAR!`, p.x, p.y - 30, '#00ffcc', 13);

    onUpdateStats(
      scoreRef.current,
      p.lives,
      p.hasShield,
      p.bombs,
      comboRef.current.multiplier,
      !!bossRef.current?.alive
    );
  }, [gameState, createExplosion, addFloatingText, onUpdateStats]);

  // Handle external bomb trigger from props
  const lastTokenRef = useRef(bombTriggerToken);
  useEffect(() => {
    if (bombTriggerToken > lastTokenRef.current) {
      lastTokenRef.current = bombTriggerToken;
      triggerBomb();
    }
  }, [bombTriggerToken, triggerBomb]);

  // Reset Game
  const resetGame = useCallback(() => {
    playerRef.current = {
      x: CANVAS_WIDTH / 2,
      y: CANVAS_HEIGHT - 100,
      radius: 13,
      speed: 6.2,
      lives: 3,
      maxLives: 3,
      invulnerable: 60,
      hasShield: false,
      bombs: 2,
      maxBombs: 3,
      trail: [],
      shootCooldown: 0,
    };
    enemiesRef.current = [];
    bossRef.current = null;
    bossBulletsRef.current = [];
    playerBulletsRef.current = [];
    itemsRef.current = [];
    particlesRef.current = [];
    floatingTextsRef.current = [];
    shockwavesRef.current = [];
    scoreRef.current = 0;
    spawnCounterRef.current = 0;
    shakeTimeRef.current = 0;
    startTimeRef.current = Date.now();
    grazesRef.current = 0;
    coinsCollectedRef.current = 0;
    bombsUsedRef.current = 0;
    bossesDefeatedRef.current = 0;
    warningTimerRef.current = 0;
    nextBossScoreRef.current = 800;

    comboRef.current = {
      count: 0,
      multiplier: 1,
      timer: 0,
      maxTimer: 180,
    };
    maxComboRef.current = 1;

    mousePosRef.current = null;

    audio.play('start');
    audio.startBgm();

    onUpdateStats(0, 3, false, 2, 1, false);
  }, [onUpdateStats]);

  // End Game
  const handleGameOver = useCallback(() => {
    audio.play('over');
    audio.stopBgm();

    const finalScore = scoreRef.current;
    let hi = highScoreRef.current;
    if (finalScore > hi) {
      hi = finalScore;
      highScoreRef.current = hi;
      try {
        localStorage.setItem('arcade_dodge_hi', String(hi));
      } catch {
        // ignore
      }
    }

    const survivalSeconds = Math.max(1, Math.floor((Date.now() - startTimeRef.current) / 1000));

    onGameOver({
      score: finalScore,
      highScore: hi,
      survivalSeconds,
      coinsCollected: coinsCollectedRef.current,
      grazes: grazesRef.current,
      bombsUsed: bombsUsedRef.current,
      maxCombo: maxComboRef.current,
      bossesDefeated: bossesDefeatedRef.current,
    });
  }, [onGameOver]);

  // Handle game state transitions
  useEffect(() => {
    if (gameState === 'playing') {
      if (scoreRef.current === 0 && playerRef.current.lives === 3 && enemiesRef.current.length === 0) {
        resetGame();
      } else {
        audio.startBgm();
      }
    } else {
      audio.stopBgm();
    }
  }, [gameState, resetGame]);

  // Keyboard controls listener
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      keysRef.current[k] = true;

      // Spacebar for EMP Bomb
      if (e.code === 'Space') {
        e.preventDefault();
        triggerBomb();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      keysRef.current[k] = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [triggerBomb]);

  // Mouse and touch listeners
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const getCanvasCoords = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = CANVAS_WIDTH / rect.width;
      const scaleY = CANVAS_HEIGHT / rect.height;
      return {
        x: (clientX - rect.left) * scaleX,
        y: (clientY - rect.top) * scaleY,
      };
    };

    const onMouseMove = (e: MouseEvent) => {
      if (gameState === 'playing') {
        mousePosRef.current = getCanvasCoords(e.clientX, e.clientY);
      }
    };

    const onMouseLeave = () => {
      mousePosRef.current = null;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0 && gameState === 'playing') {
        e.preventDefault();
        const touch = e.touches[0];
        mousePosRef.current = getCanvasCoords(touch.clientX, touch.clientY);
      }
    };

    const onTouchEnd = () => {
      mousePosRef.current = null;
    };

    canvas.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('mouseleave', onMouseLeave);
    canvas.addEventListener('touchmove', onTouchMove, { passive: false });
    canvas.addEventListener('touchend', onTouchEnd);
    canvas.addEventListener('touchcancel', onTouchEnd);

    return () => {
      canvas.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('mouseleave', onMouseLeave);
      canvas.removeEventListener('touchmove', onTouchMove);
      canvas.removeEventListener('touchend', onTouchEnd);
      canvas.removeEventListener('touchcancel', onTouchEnd);
    };
  }, [gameState]);

  // Graze trigger handler (updates Combo system & plays sound)
  const handleGraze = useCallback(
    (targetX: number, targetY: number) => {
      grazesRef.current++;
      const combo = comboRef.current;
      combo.count++;

      // Multiplier increases every 2 grazes up to 10x
      const nextMultiplier = Math.min(10, 1 + Math.floor(combo.count / 2));
      const multChanged = nextMultiplier > combo.multiplier;
      combo.multiplier = nextMultiplier;
      combo.timer = 180; // refresh combo timer (3 seconds)

      if (combo.multiplier > maxComboRef.current) {
        maxComboRef.current = combo.multiplier;
      }

      if (multChanged) {
        audio.play('combo');
        addFloatingText(`COMBO x${combo.multiplier}!`, targetX, targetY - 20, '#ffff00', 14);
      } else {
        audio.play('graze');
      }

      const grazePoints = 25 * combo.multiplier;
      scoreRef.current += grazePoints;
      addFloatingText(`+${grazePoints} GRAZE`, targetX, targetY - 5, '#00ffcc', 10);

      // Cyan sparkle sparks
      createExplosion(targetX, targetY, '#00ffcc', 5, 2);
    },
    [addFloatingText, createExplosion]
  );

  // Spawn Boss
  const spawnBoss = useCallback(() => {
    audio.play('warning');
    warningTimerRef.current = 120; // 2 seconds flashing warning

    const bossNum = bossesDefeatedRef.current + 1;
    const baseHp = 450 + bossNum * 150;

    bossRef.current = {
      id: Date.now(),
      name: bossNum === 1 ? 'MK-I CYBER GOLIATH' : `MK-${bossNum} DREADNOUGHT`,
      x: CANVAS_WIDTH / 2,
      y: -100,
      targetY: 90,
      width: 130,
      height: 70,
      hp: baseHp,
      maxHp: baseHp,
      phase: 1,
      attackTimer: 0,
      moveDir: 1,
      alive: true,
      hitFlash: 0,
    };
  }, []);

  // Main 60 FPS Game Loop
  useEffect(() => {
    let animId: number;

    const update = () => {
      if (gameState !== 'playing') return;

      const p = playerRef.current;
      const combo = comboRef.current;

      // Passive score accumulation (multiplied by combo)
      scoreRef.current += 1 * combo.multiplier;
      const currentScore = scoreRef.current;
      const difficultyMultiplier = 1 + Math.floor(currentScore / 500) * 0.15;

      // Update Combo Timer
      if (combo.timer > 0) {
        combo.timer--;
        if (combo.timer <= 0) {
          // Combo expires
          combo.count = 0;
          combo.multiplier = 1;
        }
      }

      // Check Boss Spawn Milestone
      if (!bossRef.current && currentScore >= nextBossScoreRef.current) {
        spawnBoss();
      }

      // Warning countdown
      if (warningTimerRef.current > 0) {
        warningTimerRef.current--;
      }

      // Player Movement (Keyboard)
      let moveX = 0;
      let moveY = 0;
      if (keysRef.current['arrowleft'] || keysRef.current['a']) moveX -= 1;
      if (keysRef.current['arrowright'] || keysRef.current['d']) moveX += 1;
      if (keysRef.current['arrowup'] || keysRef.current['w']) moveY -= 1;
      if (keysRef.current['arrowdown'] || keysRef.current['s']) moveY += 1;

      if (moveX !== 0 && moveY !== 0) {
        const norm = 1 / Math.SQRT2;
        p.x += moveX * p.speed * norm;
        p.y += moveY * p.speed * norm;
      } else {
        p.x += moveX * p.speed;
        p.y += moveY * p.speed;
      }

      // Player Movement (Mouse / Touch smoothing)
      if (mousePosRef.current) {
        p.x += (mousePosRef.current.x - p.x) * 0.18;
        p.y += (mousePosRef.current.y - p.y) * 0.18;
      }

      // Boundaries
      p.x = Math.max(p.radius + 2, Math.min(CANVAS_WIDTH - p.radius - 2, p.x));
      p.y = Math.max(p.radius + 2, Math.min(CANVAS_HEIGHT - p.radius - 2, p.y));

      // Player Auto-Firing Twin Plasma Blasters
      p.shootCooldown--;
      if (p.shootCooldown <= 0) {
        p.shootCooldown = 9; // fire every 9 frames (~6.6 shots/sec)
        playerBulletsRef.current.push(
          {
            id: Math.random(),
            x: p.x - 7,
            y: p.y - p.radius,
            vy: -11,
            radius: 3,
            color: '#00ffff',
          },
          {
            id: Math.random(),
            x: p.x + 7,
            y: p.y - p.radius,
            vy: -11,
            radius: 3,
            color: '#00ffff',
          }
        );
        audio.play('shoot');
      }

      // Thruster flame particles
      if (Math.random() > 0.3) {
        particlesRef.current.push({
          x: p.x + (Math.random() - 0.5) * 6,
          y: p.y + p.radius + 2,
          vx: (Math.random() - 0.5) * 1.5,
          vy: Math.random() * 2 + 2,
          radius: Math.random() * 2.5 + 1,
          color: p.hasShield ? '#ffff00' : combo.multiplier > 1 ? '#ff00ff' : '#00ffcc',
          alpha: 0.8,
          decay: 0.04,
        });
      }

      // Invulnerability tick
      if (p.invulnerable > 0) p.invulnerable--;
      // Screen shake decay
      if (shakeTimeRef.current > 0) shakeTimeRef.current--;

      // Update Player Bullets
      const pBullets = playerBulletsRef.current;
      for (let i = pBullets.length - 1; i >= 0; i--) {
        const pb = pBullets[i];
        pb.y += pb.vy;

        // Check collision with Boss
        const boss = bossRef.current;
        if (boss && boss.alive) {
          const hitBossX = Math.abs(pb.x - boss.x) < boss.width / 2;
          const hitBossY = Math.abs(pb.y - boss.y) < boss.height / 2;
          if (hitBossX && hitBossY) {
            boss.hp -= 6;
            boss.hitFlash = 3;
            scoreRef.current += 5 * combo.multiplier;
            audio.play('boss_hit');
            createExplosion(pb.x, pb.y, '#00ffff', 3, 2);
            pBullets.splice(i, 1);
            continue;
          }
        }

        // Check collision with Normal Meteors
        let hitEnemy = false;
        const enemies = enemiesRef.current;
        for (let j = enemies.length - 1; j >= 0; j--) {
          const e = enemies[j];
          if (Math.hypot(pb.x - e.x, pb.y - e.y) < pb.radius + e.radius) {
            createExplosion(e.x, e.y, e.color, 12, 3);
            scoreRef.current += 30 * combo.multiplier;
            enemies.splice(j, 1);
            hitEnemy = true;
            break;
          }
        }
        if (hitEnemy) {
          pBullets.splice(i, 1);
          continue;
        }

        // Remove off-screen bullets
        if (pb.y < -20) {
          pBullets.splice(i, 1);
        }
      }

      // Spawn Normal Obstacles & Items (slowed down when boss is active)
      spawnCounterRef.current++;
      const isBossActive = !!(bossRef.current && bossRef.current.alive);
      const baseSpawnRate = isBossActive ? 75 : Math.max(15, Math.floor(38 / difficultyMultiplier));

      if (spawnCounterRef.current % baseSpawnRate === 0) {
        const isHoming = Math.random() < 0.28;
        const radius = isHoming ? 11 : Math.random() * 9 + 8;
        const color = isHoming ? '#ff00ee' : '#ff2244';
        const glowColor = isHoming ? 'rgba(255,0,238,0.8)' : 'rgba(255,34,68,0.8)';

        enemiesRef.current.push({
          id: Math.random(),
          x: Math.random() * (CANVAS_WIDTH - 40) + 20,
          y: -20,
          radius,
          speedY: (Math.random() * 2.2 + 2.8) * difficultyMultiplier,
          speedX: isHoming ? 0 : (Math.random() - 0.5) * 1.2,
          type: isHoming ? 'homing' : 'meteor',
          isHoming,
          color,
          glowColor,
          pulse: 0,
        });
      }

      // Spawn Shield Coin (every 320 frames)
      if (spawnCounterRef.current % 320 === 0) {
        itemsRef.current.push({
          id: Math.random(),
          x: Math.random() * (CANVAS_WIDTH - 50) + 25,
          y: -15,
          radius: 9,
          speedY: 2.2,
          type: 'shield_coin',
          color: '#ffea00',
          rotation: 0,
        });
      }

      // Spawn EMP Bomb Pickup (every 850 frames)
      if (spawnCounterRef.current % 850 === 0 && p.bombs < p.maxBombs) {
        itemsRef.current.push({
          id: Math.random(),
          x: Math.random() * (CANVAS_WIDTH - 60) + 30,
          y: -15,
          radius: 11,
          speedY: 1.8,
          type: 'bomb',
          color: '#00ffff',
          rotation: 0,
        });
      }

      // ----------------- BOSS LOGIC -----------------
      const boss = bossRef.current;
      if (boss && boss.alive) {
        // Boss entrance movement
        if (boss.y < boss.targetY) {
          boss.y += 1.2;
        } else {
          // Horizontal patrol
          boss.x += boss.moveDir * 1.5;
          if (boss.x > CANVAS_WIDTH - boss.width / 2 - 15) {
            boss.moveDir = -1;
          } else if (boss.x < boss.width / 2 + 15) {
            boss.moveDir = 1;
          }
        }

        if (boss.hitFlash > 0) boss.hitFlash--;

        // Boss Attack Patterns
        boss.attackTimer++;
        const cycle = boss.attackTimer % 240;

        // Pattern 1: 5-way spread barrage (every 45 frames during 0-90)
        if (cycle < 90 && cycle % 45 === 0) {
          const angles = [-0.5, -0.25, 0, 0.25, 0.5];
          angles.forEach((ang) => {
            const speed = 4.2;
            bossBulletsRef.current.push({
              id: Math.random(),
              x: boss.x,
              y: boss.y + boss.height / 2,
              vx: Math.sin(ang) * speed,
              vy: Math.cos(ang) * speed,
              radius: 6,
              color: '#ff00aa',
              glowColor: '#ff00aa',
            });
          });
        }

        // Pattern 2: Circular Ring Burst (at cycle = 120)
        if (cycle === 120) {
          const count = 12;
          for (let k = 0; k < count; k++) {
            const rad = (Math.PI * 2 * k) / count;
            const speed = 3.5;
            bossBulletsRef.current.push({
              id: Math.random(),
              x: boss.x,
              y: boss.y + 10,
              vx: Math.cos(rad) * speed,
              vy: Math.sin(rad) * speed,
              radius: 5.5,
              color: '#00ffcc',
              glowColor: '#00ffcc',
            });
          }
        }

        // Pattern 3: Aimed Plasma Bursts directly at player (at cycle = 180, 195, 210)
        if (cycle === 180 || cycle === 195 || cycle === 210) {
          const angleToPlayer = Math.atan2(p.y - boss.y, p.x - boss.x);
          const speed = 5.2;
          bossBulletsRef.current.push({
            id: Math.random(),
            x: boss.x,
            y: boss.y + boss.height / 2,
            vx: Math.cos(angleToPlayer) * speed,
            vy: Math.sin(angleToPlayer) * speed,
            radius: 7,
            color: '#ffff00',
            glowColor: '#ffff00',
          });
        }

        // Check Boss Death
        if (boss.hp <= 0) {
          boss.alive = false;
          bossesDefeatedRef.current++;
          audio.play('boss_death');

          shakeTimeRef.current = 30;
          shakeIntensityRef.current = 15;

          // Huge explosion
          createExplosion(boss.x, boss.y, '#ff0055', 40, 7);
          createExplosion(boss.x, boss.y, '#ffff00', 30, 6);
          createExplosion(boss.x, boss.y, '#00ffff', 30, 6);

          // Clear remaining boss bullets
          bossBulletsRef.current = [];

          // Massive reward bonus
          const reward = 1000 * combo.multiplier;
          scoreRef.current += reward;
          addFloatingText(`BOSS DEFEATED! +${reward}`, boss.x, boss.y, '#ffff00', 16);

          // Drop guaranteed Shield Coin + EMP Bomb
          itemsRef.current.push(
            {
              id: Math.random(),
              x: boss.x - 25,
              y: boss.y,
              radius: 10,
              speedY: 2,
              type: 'shield_coin',
              color: '#ffea00',
              rotation: 0,
            },
            {
              id: Math.random(),
              x: boss.x + 25,
              y: boss.y,
              radius: 11,
              speedY: 1.8,
              type: 'bomb',
              color: '#00ffff',
              rotation: 0,
            }
          );

          // Schedule next boss
          nextBossScoreRef.current = scoreRef.current + 1200;
          bossRef.current = null;
        }
      }

      // Update Boss Bullets
      const bBullets = bossBulletsRef.current;
      for (let i = bBullets.length - 1; i >= 0; i--) {
        const bb = bBullets[i];
        bb.x += bb.vx;
        bb.y += bb.vy;

        const dist = Math.hypot(p.x - bb.x, p.y - bb.y);

        // 1. Graze Check on Boss Bullet
        const grazeRange = p.radius + bb.radius + 16;
        if (!bb.grazed && dist < grazeRange && dist >= p.radius + bb.radius) {
          bb.grazed = true;
          handleGraze(bb.x, bb.y);
        }

        // 2. Collision with Player
        if (dist < p.radius + bb.radius) {
          if (p.invulnerable <= 0) {
            shakeTimeRef.current = 14;
            shakeIntensityRef.current = 8;
            createExplosion(p.x, p.y, '#ff0055', 20, 5);

            if (p.hasShield) {
              p.hasShield = false;
              p.invulnerable = 45;
              audio.play('hit');
              addFloatingText('SHIELD BROKE!', p.x, p.y - 20, '#ffcc00');
            } else {
              p.lives--;
              p.invulnerable = 65;
              audio.play('hit');
              if (p.lives <= 0) {
                bBullets.splice(i, 1);
                handleGameOver();
                return;
              }
            }
          }
          bBullets.splice(i, 1);
          continue;
        }

        // Remove offscreen
        if (bb.x < -30 || bb.x > CANVAS_WIDTH + 30 || bb.y < -30 || bb.y > CANVAS_HEIGHT + 30) {
          bBullets.splice(i, 1);
        }
      }

      // Update Normal Enemies
      const enemies = enemiesRef.current;
      for (let i = enemies.length - 1; i >= 0; i--) {
        const e = enemies[i];
        e.y += e.speedY;
        if (e.speedX) e.x += e.speedX;
        e.pulse += 0.08;

        if (e.isHoming) {
          e.x += (p.x - e.x) * 0.024;
        }

        const dist = Math.hypot(p.x - e.x, p.y - e.y);

        // 1. Graze Check
        const grazeRange = p.radius + e.radius + 16;
        if (!e.grazed && dist < grazeRange && dist >= p.radius + e.radius) {
          e.grazed = true;
          handleGraze(e.x, e.y);
        }

        // 2. Collision Check
        if (dist < p.radius + e.radius) {
          if (p.invulnerable <= 0) {
            shakeTimeRef.current = 14;
            shakeIntensityRef.current = 8;
            createExplosion(p.x, p.y, '#ff0055', 22, 5);

            if (p.hasShield) {
              p.hasShield = false;
              p.invulnerable = 45;
              audio.play('hit');
              addFloatingText('SHIELD BROKE!', p.x, p.y - 20, '#ffcc00');
            } else {
              p.lives--;
              p.invulnerable = 65;
              audio.play('hit');
              if (p.lives <= 0) {
                enemies.splice(i, 1);
                handleGameOver();
                return;
              }
            }
          }
          enemies.splice(i, 1);
          continue;
        }

        if (e.y > CANVAS_HEIGHT + 30) {
          enemies.splice(i, 1);
        }
      }

      // Update Items
      const items = itemsRef.current;
      for (let i = items.length - 1; i >= 0; i--) {
        const item = items[i];
        item.y += item.speedY;
        item.rotation += 0.04;

        const dist = Math.hypot(p.x - item.x, p.y - item.y);
        if (dist < p.radius + item.radius) {
          if (item.type === 'shield_coin') {
            const pts = 200 * combo.multiplier;
            scoreRef.current += pts;
            p.hasShield = true;
            coinsCollectedRef.current++;
            createExplosion(item.x, item.y, '#ffff00', 16, 4);
            audio.play('coin');
            addFloatingText(`+${pts} SHIELD!`, item.x, item.y - 15, '#ffff00');
          } else if (item.type === 'bomb') {
            if (p.bombs < p.maxBombs) {
              p.bombs++;
            }
            const pts = 300 * combo.multiplier;
            scoreRef.current += pts;
            createExplosion(item.x, item.y, '#00ffff', 18, 4);
            audio.play('coin');
            addFloatingText(`+${pts} EMP BOMB!`, item.x, item.y - 15, '#00ffff');
          }

          items.splice(i, 1);
          continue;
        }

        if (item.y > CANVAS_HEIGHT + 30) {
          items.splice(i, 1);
        }
      }

      // Update Shockwaves
      const shockwaves = shockwavesRef.current;
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.radius += 24;
        sw.alpha = 1 - sw.radius / sw.maxRadius;
        if (sw.radius >= sw.maxRadius || sw.alpha <= 0) {
          shockwaves.splice(i, 1);
        }
      }

      // Update Particles
      const particles = particlesRef.current;
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.alpha -= pt.decay;
        if (pt.alpha <= 0) {
          particles.splice(i, 1);
        }
      }

      // Update Floating Texts
      const floatingTexts = floatingTextsRef.current;
      for (let i = floatingTexts.length - 1; i >= 0; i--) {
        const ft = floatingTexts[i];
        ft.y += ft.vy;
        ft.alpha -= 0.02;
        if (ft.alpha <= 0) {
          floatingTexts.splice(i, 1);
        }
      }

      // Periodically sync stats to parent header
      if (spawnCounterRef.current % 5 === 0) {
        onUpdateStats(
          scoreRef.current,
          p.lives,
          p.hasShield,
          p.bombs,
          combo.multiplier,
          !!bossRef.current?.alive
        );
      }
    };

    const draw = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.save();

      // Screen Shake
      if (shakeTimeRef.current > 0) {
        const intensity = shakeIntensityRef.current;
        const dx = (Math.random() - 0.5) * intensity;
        const dy = (Math.random() - 0.5) * intensity;
        ctx.translate(dx, dy);
      }

      // Dark Neon Background
      ctx.fillStyle = '#06060f';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Stars
      starsRef.current.forEach((st) => {
        st.y += st.speed;
        if (st.y > CANVAS_HEIGHT) st.y = 0;
        ctx.fillStyle = `rgba(180, 220, 255, ${st.alpha})`;
        ctx.fillRect(st.x, st.y, st.size, st.size);
      });

      // Scrolling Grid
      ctx.strokeStyle = 'rgba(22, 28, 55, 0.7)';
      ctx.lineWidth = 1;
      const gridSize = 40;
      const offset = (scoreRef.current * 1.8) % gridSize;

      for (let x = 0; x < CANVAS_WIDTH; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, CANVAS_HEIGHT);
        ctx.stroke();
      }
      for (let y = offset; y < CANVAS_HEIGHT; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(CANVAS_WIDTH, y);
        ctx.stroke();
      }

      // Shockwaves (EMP Bomb effect)
      shockwavesRef.current.forEach((sw) => {
        ctx.save();
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(0, 255, 204, ${sw.alpha})`;
        ctx.lineWidth = sw.lineWidth;
        ctx.shadowColor = '#00ffcc';
        ctx.shadowBlur = 25;
        ctx.stroke();
        ctx.restore();
      });

      // Draw Items
      itemsRef.current.forEach((it) => {
        ctx.save();
        ctx.translate(it.x, it.y);
        ctx.rotate(it.rotation);

        if (it.type === 'shield_coin') {
          ctx.shadowColor = '#ffff00';
          ctx.shadowBlur = 14;
          ctx.fillStyle = '#ffff00';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;

          ctx.beginPath();
          ctx.moveTo(0, -it.radius);
          ctx.lineTo(it.radius, 0);
          ctx.lineTo(0, it.radius);
          ctx.lineTo(-it.radius, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(0, 0, it.radius * 0.35, 0, Math.PI * 2);
          ctx.fill();
        } else if (it.type === 'bomb') {
          ctx.shadowColor = '#00ffff';
          ctx.shadowBlur = 14;
          ctx.fillStyle = '#00ffff';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;

          ctx.beginPath();
          ctx.arc(0, 0, it.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#05050a';
          ctx.font = 'bold 11px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('EMP', 0, 0);
        }

        ctx.restore();
      });

      // Draw Player Bullets
      playerBulletsRef.current.forEach((pb) => {
        ctx.save();
        ctx.shadowColor = pb.color;
        ctx.shadowBlur = 8;
        ctx.fillStyle = pb.color;
        ctx.fillRect(pb.x - 2, pb.y - 8, 4, 12);
        ctx.restore();
      });

      // Draw Normal Enemies
      enemiesRef.current.forEach((e) => {
        ctx.save();
        ctx.shadowColor = e.color;
        ctx.shadowBlur = 12;

        if (e.isHoming) {
          const pulseRadius = e.radius + Math.sin(e.pulse) * 2;
          ctx.strokeStyle = '#ff00ff';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(e.x, e.y, pulseRadius, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = '#ff33ff';
          ctx.beginPath();
          ctx.arc(e.x, e.y, e.radius * 0.75, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(e.x, e.y, e.radius * 0.3, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = e.color;
          ctx.beginPath();
          ctx.arc(e.x, e.y, e.radius, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#ffaa88';
          ctx.beginPath();
          ctx.arc(e.x, e.y, e.radius * 0.45, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      });

      // Draw Boss
      const boss = bossRef.current;
      if (boss && boss.alive) {
        ctx.save();
        ctx.translate(boss.x, boss.y);

        // Flash white on hit
        if (boss.hitFlash > 0) {
          ctx.shadowColor = '#ffffff';
          ctx.shadowBlur = 25;
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = '#ffffff';
        } else {
          ctx.shadowColor = '#ff0055';
          ctx.shadowBlur = 20;
          ctx.fillStyle = '#151528';
          ctx.strokeStyle = '#ff0055';
        }

        ctx.lineWidth = 2.5;

        // Giant Cyber Dreadnought Hull
        ctx.beginPath();
        ctx.moveTo(0, boss.height / 2 + 10); // Center nose canon
        ctx.lineTo(boss.width / 2, boss.height / 4); // Right wing tip
        ctx.lineTo(boss.width / 2 - 15, -boss.height / 2); // Right top
        ctx.lineTo(-boss.width / 2 + 15, -boss.height / 2); // Left top
        ctx.lineTo(-boss.width / 2, boss.height / 4); // Left wing tip
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Neon Accents
        ctx.strokeStyle = '#00ffff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-boss.width / 3, 0);
        ctx.lineTo(0, boss.height / 3);
        ctx.lineTo(boss.width / 3, 0);
        ctx.stroke();

        // Pulsing Energy Core
        const corePulse = Math.sin(Date.now() / 120) * 3;
        ctx.fillStyle = '#ff0055';
        ctx.shadowColor = '#ff0055';
        ctx.shadowBlur = 15;
        ctx.beginPath();
        ctx.arc(0, 0, 12 + corePulse, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();

        // Boss Health Bar at Top
        const hpPercent = Math.max(0, boss.hp / boss.maxHp);
        const barWidth = CANVAS_WIDTH - 60;
        const barX = 30;
        const barY = 15;

        // Background bar
        ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
        ctx.strokeStyle = '#ff0055';
        ctx.lineWidth = 1.5;
        ctx.fillRect(barX, barY, barWidth, 12);
        ctx.strokeRect(barX, barY, barWidth, 12);

        // Fill bar with gradient
        ctx.fillStyle = hpPercent > 0.3 ? '#ff0055' : '#ffaa00';
        ctx.shadowColor = '#ff0055';
        ctx.shadowBlur = 10;
        ctx.fillRect(barX + 2, barY + 2, (barWidth - 4) * hpPercent, 8);

        // Boss Name label
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 9px "Press Start 2P", monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`WARNING: ${boss.name}`, barX, barY - 4);
        ctx.textAlign = 'right';
        ctx.fillText(`${Math.ceil(hpPercent * 100)}%`, barX + barWidth, barY - 4);
      }

      // Draw Boss Bullets
      bossBulletsRef.current.forEach((bb) => {
        ctx.save();
        ctx.shadowColor = bb.glowColor;
        ctx.shadowBlur = 10;
        ctx.fillStyle = bb.color;
        ctx.beginPath();
        ctx.arc(bb.x, bb.y, bb.radius, 0, Math.PI * 2);
        ctx.fill();

        // White core
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(bb.x, bb.y, bb.radius * 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Draw Particles
      particlesRef.current.forEach((p) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.5, p.radius), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Draw Player
      const p = playerRef.current;
      if (p.invulnerable % 8 < 4) {
        ctx.save();
        ctx.shadowColor = '#00ffcc';
        ctx.shadowBlur = 18;
        ctx.fillStyle = '#00ffcc';

        // Fighter Jet Arrowhead Shape
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - p.radius * 1.6);
        ctx.lineTo(p.x - p.radius * 1.2, p.y + p.radius * 1.1);
        ctx.lineTo(p.x, p.y + p.radius * 0.4);
        ctx.lineTo(p.x + p.radius * 1.2, p.y + p.radius * 1.1);
        ctx.closePath();
        ctx.fill();

        // Cockpit
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - p.radius * 0.9);
        ctx.lineTo(p.x - p.radius * 0.35, p.y + p.radius * 0.1);
        ctx.lineTo(p.x + p.radius * 0.35, p.y + p.radius * 0.1);
        ctx.closePath();
        ctx.fill();

        // Shield Bubble
        if (p.hasShield) {
          ctx.strokeStyle = '#ffff00';
          ctx.lineWidth = 2.5;
          ctx.shadowColor = '#ffff00';
          ctx.shadowBlur = 16;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius * 1.9, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = 'rgba(255, 230, 0, 0.4)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius * 2.2 + Math.sin(Date.now() / 150) * 2, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.restore();
      }

      // Draw Combo Multiplier HUD on Canvas
      const combo = comboRef.current;
      if (combo.multiplier > 1 && combo.timer > 0) {
        ctx.save();
        const comboX = CANVAS_WIDTH - 20;
        const comboY = 65;

        ctx.textAlign = 'right';
        ctx.font = 'bold 16px "Press Start 2P", monospace';
        ctx.fillStyle = '#ffff00';
        ctx.shadowColor = '#ffff00';
        ctx.shadowBlur = 12;
        ctx.fillText(`x${combo.multiplier} COMBO`, comboX, comboY);

        // Depleting timer bar
        const timerPercent = combo.timer / combo.maxTimer;
        const barW = 100;
        const barH = 5;
        ctx.fillStyle = 'rgba(255, 255, 0, 0.2)';
        ctx.fillRect(comboX - barW, comboY + 5, barW, barH);

        ctx.fillStyle = '#ffff00';
        ctx.fillRect(comboX - barW * timerPercent, comboY + 5, barW * timerPercent, barH);
        ctx.restore();
      }

      // Draw Warning Banner when Boss arrives
      if (warningTimerRef.current > 0) {
        ctx.save();
        const flash = Math.floor(warningTimerRef.current / 12) % 2 === 0;
        if (flash) {
          ctx.fillStyle = 'rgba(255, 0, 60, 0.25)';
          ctx.fillRect(0, CANVAS_HEIGHT / 2 - 40, CANVAS_WIDTH, 80);

          ctx.font = 'bold 18px "Press Start 2P", monospace';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#ff0055';
          ctx.shadowColor = '#ff0055';
          ctx.shadowBlur = 15;
          ctx.fillText('! WARNING !', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 10);
          ctx.font = 'bold 12px "Press Start 2P", monospace';
          ctx.fillStyle = '#ffffff';
          ctx.fillText('GIANT BOSS DETECTED', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 18);
        }
        ctx.restore();
      }

      // Draw Floating Texts
      floatingTextsRef.current.forEach((ft) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, ft.alpha);
        ctx.fillStyle = ft.color;
        ctx.shadowColor = ft.color;
        ctx.shadowBlur = 10;
        ctx.font = `bold ${ft.size || 12}px "Press Start 2P", monospace`;
        ctx.textAlign = 'center';
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
      });

      ctx.restore();
    };

    const loop = (time: number) => {
      update();
      draw();
      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(animId);
    };
  }, [gameState, handleGameOver, onUpdateStats, handleGraze, spawnBoss]);

  return (
    <div className="relative w-full max-w-[480px] aspect-[3/4] max-h-[78vh] rounded-lg overflow-hidden border-2 border-cyan-400/80 shadow-[0_0_35px_rgba(0,255,204,0.3)] bg-[#05050a] select-none touch-none">
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        className="w-full h-full block cursor-crosshair"
      />

      {/* CRT Scanline overlay */}
      {scanlines && <div className="absolute inset-0 crt-overlay pointer-events-none z-10" />}
    </div>
  );
};
