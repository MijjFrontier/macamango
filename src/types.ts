export const MAX_LIVES = 3;

export type WeatherType = 'sunny' | 'rainy';

export type ScreenState = 'title' | 'playing' | 'gameover';

export type PowerUpType = 'explosive' | 'wind' | 'smoke' | 'ultimate';

export type LossReason = 'out_of_stones' | 'wasp_sting';

export type PortraitState = 'normal' | 'stung' | 'victory';

export interface TreeSpec {
  x: number;
  scale: number;
}

export interface MangoSpec {
  x: number;
  y: number;
  golden?: boolean;
  healing?: boolean;
  iron?: boolean;
}

export interface NestSpec {
  x: number;
  y: number;
  shielded?: boolean;
}

export interface LevelConfig {
  id: number;
  name: string;
  subtitle: string;
  weather: WeatherType;
  windAccel: number; // horizontal px/s^2 acceleration
  stones: number;
  goldenWave?: boolean;
  powerUps: Record<PowerUpType, number>;
  trees: TreeSpec[];
  mangoes: MangoSpec[];
  nests: NestSpec[];
}

export interface RankingEntry {
  id: string;
  name: string;
  mangoes: number;
  nests: number;
  level: number;
  createdAt: number;
  isSeed?: boolean;
}

export interface SaveData {
  schemaVersion: number;
  maxLevelReached: number;
  maxLevelCleared: number;
  bestScore: number;
  bestRunScore: number;
  totalStars: number;
  currentRunLevel: number;
  currentRunScore: number;
  currentRunLives: number;
  currentRunMangoes: number;
  currentRunNests: number;
}

export interface LevelResult {
  won: boolean;
  lossReason?: LossReason;
  isGameOver: boolean;
  livesRemaining: number;
  maxLives: number;
  levelId: number;
  levelName: string;
  stars: number;
  mangoesKnocked: number;
  mangoesTotal: number;
  mangoesRemaining: number;
  nestsDestroyed: number;
  nestsTotal: number;
  totalRunMangoes: number;
  totalRunNests: number;
  stonesRemaining: number;
  maxLevelReached: number;
  isNewRecord: boolean;
}

export interface GameStateSnapshot {
  screen: ScreenState;
  score: number;
  lives: number;
  maxLives: number;
  levelId: number;
  levelName: string;
  maxLevelReached: number;
  weather: WeatherType;
  windAccel: number;
  isGoldenWave: boolean;
  mangoesKnocked: number;
  mangoesRemaining: number;
  mangoesTotal: number;
  nestsDestroyed: number;
  nestsRemaining: number;
  nestsTotal: number;
  runMangoesKnocked: number;
  runNestsDestroyed: number;
  activeWasps: number;
  stonesRemaining: number;
  powerUps: Record<PowerUpType, number>;
  explosiveArmed: boolean;
  smokeActive: boolean;
  smokeRemaining: number;
  windGustActive: boolean;
  ultimateActive: boolean;
  portraitState: PortraitState;
  player: { x: number; y: number; state: string };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startLevel(levelId: number): void;
  fireShot(vx: number, vy: number): boolean;
  usePowerUp(type: PowerUpType): boolean;
  getNestPositions(): Array<{ x: number; y: number; shielded: boolean }>;
  getMangoPositions(): Array<{
    x: number;
    y: number;
    golden: boolean;
    healing: boolean;
    iron: boolean;
    state: string;
  }>;
  setLives(lives: number): void;
  getViewport(): {
    rotated: boolean;
    dpr: number;
    logicalWidth: number;
    logicalHeight: number;
    renderWidth: number;
    renderHeight: number;
    physicalWidth: number;
    physicalHeight: number;
  };
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
