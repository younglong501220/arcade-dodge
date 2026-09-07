export type GameState = 'start' | 'playing' | 'paused' | 'gameover';

export interface Player {
  x: number;
  y: number;
  radius: number;
  speed: number;
  lives: number;
  maxLives: number;
  invulnerable: number; // in frames
  hasShield: boolean;
  bombs: number;
  maxBombs: number;
  trail: { x: number; y: number; alpha: number }[];
  shootCooldown: number;
}

export type EnemyType = 'meteor' | 'homing' | 'splitter';

export interface Enemy {
  id: number;
  x: number;
  y: number;
  radius: number;
  speedY: number;
  speedX?: number;
  type: EnemyType;
  isHoming: boolean;
  color: string;
  glowColor: string;
  pulse: number;
  grazed?: boolean;
}

export interface Boss {
  id: number;
  name: string;
  x: number;
  y: number;
  targetY: number;
  width: number;
  height: number;
  hp: number;
  maxHp: number;
  phase: number;
  attackTimer: number;
  moveDir: number;
  alive: boolean;
  hitFlash: number;
}

export interface BossBullet {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  glowColor: string;
  grazed?: boolean;
}

export interface PlayerBullet {
  id: number;
  x: number;
  y: number;
  vy: number;
  radius: number;
  color: string;
}

export type ItemType = 'shield_coin' | 'bomb';

export interface Item {
  id: number;
  x: number;
  y: number;
  radius: number;
  speedY: number;
  type: ItemType;
  color: string;
  rotation: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
  decay: number;
  shape?: 'circle' | 'spark' | 'ring';
}

export interface FloatingText {
  id: number;
  text: string;
  x: number;
  y: number;
  color: string;
  alpha: number;
  vy: number;
  size?: number;
}

export interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
  lineWidth: number;
}

export interface ComboState {
  count: number;
  multiplier: number;
  timer: number;
  maxTimer: number;
}

export interface GameStats {
  score: number;
  highScore: number;
  survivalSeconds: number;
  coinsCollected: number;
  grazes: number;
  bombsUsed: number;
  maxCombo: number;
  bossesDefeated: number;
}
