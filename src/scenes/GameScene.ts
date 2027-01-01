import Phaser from 'phaser';
import {
  GROUND_Y,
  PLAYER_X,
  THROW_ORIGIN_X,
  THROW_ORIGIN_Y,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  generateLevel,
} from '../levels';
import { playSfx, unlockAndStartBgm } from '../audio';
import { getSave, recordLevelVictory, setCurrentRunProgress } from '../storage';
import { getViewportMetrics, mapPointerToCanvas } from '../viewport';
import {
  MAX_LIVES,
  type GameStateSnapshot,
  type LevelConfig,
  type LevelResult,
  type LossReason,
  type PortraitState,
  type PowerUpType,
  type ScreenState,
} from '../types';

const GRAVITY = 760;
const MAX_PULL = 152;
const LAUNCH_POWER = 8.85;
const MAX_ULTIMATE_TARGETS = 6;
const DIRT_BIKE_X = 200;
const DIRT_BIKE_Y = GROUND_Y + 8;
const DIRT_BIKE_SCALE = 0.42;

interface TreeEntity {
  sprite: Phaser.GameObjects.Image;
  x: number;
  scale: number;
  phase: number;
  swayAngle: number;
}

interface MangoEntity {
  sprite: Phaser.GameObjects.Image;
  heartBadge?: Phaser.GameObjects.Text;
  treeIndex: number;
  anchorX: number;
  anchorY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotSpeed: number;
  phase: number;
  state: 'hanging' | 'falling' | 'collected';
  golden: boolean;
  healing: boolean;
  iron: boolean;
  bounces: number;
  noChain: boolean;
}

interface NestEntity {
  sprite: Phaser.GameObjects.Sprite;
  treeIndex: number;
  anchorX: number;
  anchorY: number;
  x: number;
  y: number;
  phase: number;
  disturbed: boolean;
  destroyed: boolean;
  shielded: boolean;
  shieldPopTimer: number;
}

interface WindStreak {
  x: number;
  y: number;
  length: number;
  amp: number;
  waves: number;
  phase: number;
  speedMul: number;
  thickness: number;
  alpha: number;
  layer: 'back' | 'front';
  curl: boolean;
  life: number;
  maxLife: number;
}

interface WindLeaf {
  x: number;
  y: number;
  vyBase: number;
  size: number;
  angle: number;
  spinSpeed: number;
  flutterPhase: number;
  flutterSpeed: number;
  speedMul: number;
  color: number;
  highlight: number;
  alpha: number;
  kind: 'leaf' | 'pollen';
  layer: 'back' | 'front';
}

interface GrassTuft {
  x: number;
  y: number;
  scale: number;
  blades: number;
  phase: number;
  tint: number;
}

interface WaspEntity {
  sprite: Phaser.GameObjects.Sprite;
  swarmId: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetX: number;
  targetY: number;
  life: number;
  calmed: boolean;
  blownAway: boolean;
  orbitPhase: number;
}

interface ActiveStone {
  sprite: Phaser.GameObjects.Sprite;
  x: number;
  y: number;
  vx: number;
  vy: number;
  explosive: boolean;
  active: boolean;
  exploded: boolean;
  age: number;
  hitCount: number;
  bouncedNests: Set<NestEntity>;
}

interface RainDrop {
  x: number;
  y: number;
  len: number;
  speed: number;
}

interface ParticleDot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: number;
  alpha: number;
  life: number;
  maxLife: number;
  gravity: number;
}

interface StormBolt {
  delay: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetX: number;
  targetY: number;
  targetMango: MangoEntity | null;
  targetNest: NestEntity | null;
  impacted: boolean;
}

export interface SceneCallbacks {
  onStateChange: (level: LevelConfig, state: GameStateSnapshot) => void;
  onLevelEnd: (result: LevelResult) => void;
}

export class GameScene extends Phaser.Scene {
  private callbacks!: SceneCallbacks;
  private screenState: ScreenState = 'title';
  private currentLevel: LevelConfig = generateLevel(1);

  // Display layers
  private bgImage!: Phaser.GameObjects.Image;
  private riverGfx!: Phaser.GameObjects.Graphics;
  private windBackGfx!: Phaser.GameObjects.Graphics;
  private trees: TreeEntity[] = [];
  private dirtBikeShadowGfx!: Phaser.GameObjects.Graphics;
  private dirtBikeSprite!: Phaser.GameObjects.Image;
  private mangoGlowGfx!: Phaser.GameObjects.Graphics;
  private nestShieldGfx!: Phaser.GameObjects.Graphics;
  private foliageGfx!: Phaser.GameObjects.Graphics;
  private playerSprite!: Phaser.GameObjects.Sprite;
  private trajectoryGfx!: Phaser.GameObjects.Graphics;
  private windFrontGfx!: Phaser.GameObjects.Graphics;
  private weatherGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private loadedStoneSprite!: Phaser.GameObjects.Sprite;

  // Entities
  private mangoes: MangoEntity[] = [];
  private nests: NestEntity[] = [];
  private wasps: WaspEntity[] = [];
  private activeStone: ActiveStone | null = null;
  private rainDrops: RainDrop[] = [];
  private windStreaks: WindStreak[] = [];
  private windLeaves: WindLeaf[] = [];
  private grassTufts: GrassTuft[] = [];
  private particles: ParticleDot[] = [];
  private stormBolts: StormBolt[] = [];

  // Gameplay state
  private lives = MAX_LIVES;
  private runMangoesKnocked = 0;
  private runNestsDestroyed = 0;
  private stonesRemaining = 6;
  private powerUps: Record<PowerUpType, number> = { explosive: 1, wind: 1, smoke: 1, ultimate: 1 };
  private explosiveArmed = false;
  private smokeTimer = 0;
  private windGustTimer = 0;
  private ultimateTimer = 0;
  private shotCombo = 0;
  private settleTimer = 0;
  private worldTime = 0;
  private playerPoseTimer = 0;
  private playerHurtTimer = 0;
  private playerPanicTimer = 0;
  private throwArcTimer = 0;
  private playerIdleOrigin: [number, number] = [0.5, 0.9844];
  private playerPanicOrigin: [number, number] = [0.5, 0.9844];
  private nextSwarmId = 1;
  private stungSwarms = new Set<number>();
  private playerState: 'idle' | 'aiming' | 'release' | 'victory' | 'panic' = 'idle';

  // Drag aiming state
  private isDragging = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private pullX = 0;
  private pullY = 0;
  private paused = false;

  // Resize listener reference
  private resizeHandler?: () => void;
  private sceneReady = false;
  private pendingLevel: { id: number; mode: ScreenState; reuseLayout: boolean } | null = null;

  constructor() {
    super({ key: 'GameScene' });
  }

  public setCallbacks(callbacks: SceneCallbacks): void {
    this.callbacks = callbacks;
  }

  public preload(): void {
    this.load.pack('player_idle_pack', 'assets/player_idle/pack.json');
    this.load.pack('player_wasp_panic_pack', 'assets/player_wasp_panic/pack.json');
    this.load.image('bg_sunny', 'assets/backgrounds/bg_sunny.png');
    this.load.image('bg_rainy', 'assets/backgrounds/bg_rainy.png');
    this.load.image('mango_tree', 'assets/sprites/mango_tree.png');
    this.load.image('mango', 'assets/sprites/mango.png');
    this.load.image('mango_iron', 'assets/sprites/mango_iron.png');
    this.load.image('dirt_bike', 'assets/sprites/dirt_bike.png');
    this.load.spritesheet('player', 'assets/sprites/player_sheet_4x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
    this.load.spritesheet('wasp_nest', 'assets/sprites/wasp_nest_2x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('wasp', 'assets/sprites/wasp_sheet_2x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
    this.load.spritesheet('stones', 'assets/sprites/stones_sheet_2x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
  }

  public create(): void {
    this.paused = false;
    this.worldTime = 0;

    const idleMeta = this.cache.json.get('player_idle__anims') as
      | { origin?: [number, number] }
      | undefined;
    if (Array.isArray(idleMeta?.origin) && idleMeta.origin.length === 2) {
      this.playerIdleOrigin = [idleMeta.origin[0], idleMeta.origin[1]];
    }

    const panicMeta = this.cache.json.get('player_wasp_panic__anims') as
      | { origin?: [number, number] }
      | undefined;
    if (Array.isArray(panicMeta?.origin) && panicMeta.origin.length === 2) {
      this.playerPanicOrigin = [panicMeta.origin[0], panicMeta.origin[1]];
    }

    if (!this.anims.exists('wasp_fly')) {
      this.anims.create({
        key: 'wasp_fly',
        frames: this.anims.generateFrameNumbers('wasp', { start: 0, end: 1 }),
        frameRate: 18,
        repeat: -1,
      });
    }

    this.bgImage = this.add.image(WORLD_WIDTH * 0.5, WORLD_HEIGHT * 0.5, 'bg_sunny').setDepth(0);
    this.riverGfx = this.add.graphics().setDepth(1);
    this.windBackGfx = this.add.graphics().setDepth(5);

    this.dirtBikeShadowGfx = this.add.graphics().setDepth(7);
    this.dirtBikeSprite = this.add
      .image(DIRT_BIKE_X, DIRT_BIKE_Y, 'dirt_bike')
      .setOrigin(0.5, 0.985)
      .setScale(DIRT_BIKE_SCALE)
      .setDepth(8);

    this.playerSprite = this.add
      .sprite(PLAYER_X, GROUND_Y + 4, 'player', 0)
      .setOrigin(0.5, 0.96)
      .setScale(0.72)
      .setDepth(15);

    this.loadedStoneSprite = this.add
      .sprite(THROW_ORIGIN_X, THROW_ORIGIN_Y, 'stones', 0)
      .setOrigin(0.5, 0.74)
      .setScale(0.115)
      .setDepth(17);

    this.mangoGlowGfx = this.add.graphics().setDepth(9);
    this.nestShieldGfx = this.add.graphics().setDepth(12);
    this.foliageGfx = this.add.graphics().setDepth(13);
    this.trajectoryGfx = this.add.graphics().setDepth(18);
    this.fxGfx = this.add.graphics().setDepth(24);
    this.windFrontGfx = this.add.graphics().setDepth(26);
    this.weatherGfx = this.add.graphics().setDepth(28);

    this.initRainDrops();
    this.initWindAtmosphere();
    this.initGrassTufts();
    this.bindInput();
    this.input.keyboard?.clearCaptures();

    this.resizeHandler = () => this.updateCameraLayout();
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    this.sceneReady = true;
    this.updateCameraLayout();
    const initial = this.pendingLevel;
    this.pendingLevel = null;
    if (initial) {
      this.loadLevel(initial.id, initial.mode, initial.reuseLayout);
    } else {
      const save = getSave();
      this.lives = save.currentRunLives;
      this.runMangoesKnocked = save.currentRunMangoes;
      this.runNestsDestroyed = save.currentRunNests;
      this.loadLevel(save.currentRunLevel, 'title', false);
    }
  }

  private initRainDrops(): void {
    this.rainDrops = [];
    for (let i = 0; i < 85; i++) {
      this.rainDrops.push({
        x: Math.random() * (WORLD_WIDTH + 300) - 150,
        y: Math.random() * WORLD_HEIGHT,
        len: 16 + Math.random() * 16,
        speed: 680 + Math.random() * 260,
      });
    }
  }

  private initWindAtmosphere(): void {
    this.windStreaks = [];
    for (let i = 0; i < 18; i++) {
      const isBack = i < 8;
      const maxLife = 2.0 + Math.random() * 1.6;
      this.windStreaks.push({
        x: Math.random() * (WORLD_WIDTH + 280) - 140,
        y: isBack ? 65 + Math.random() * 290 : 120 + Math.random() * (GROUND_Y - 210),
        length: (isBack ? 125 : 110) + Math.random() * 120,
        amp: (isBack ? 6 : 8) + Math.random() * 9,
        waves: 0.8 + Math.random() * 0.6,
        phase: Math.random() * Math.PI * 2,
        speedMul: 0.8 + Math.random() * 0.48,
        thickness: isBack ? 2.2 + Math.random() * 1.3 : 2.6 + Math.random() * 1.6,
        alpha: isBack ? 0.34 + Math.random() * 0.16 : 0.44 + Math.random() * 0.2,
        layer: isBack ? 'back' : 'front',
        curl: Math.random() < 0.42,
        life: Math.random() * maxLife,
        maxLife,
      });
    }

    const leafPalettes: Array<{ color: number; highlight: number }> = [
      { color: 0x52a832, highlight: 0x9ce25b },
      { color: 0x3f8f29, highlight: 0x7fd14b },
      { color: 0x76b836, highlight: 0xc2ec6b },
      { color: 0x9ec43b, highlight: 0xe8f582 },
    ];
    this.windLeaves = [];
    for (let i = 0; i < 26; i++) {
      const isLeaf = i < 15;
      const pal = leafPalettes[i % leafPalettes.length];
      this.windLeaves.push({
        x: Math.random() * (WORLD_WIDTH + 140) - 70,
        y: 80 + Math.random() * (GROUND_Y - 120),
        vyBase: isLeaf ? 14 + Math.random() * 24 : -4 + Math.random() * 16,
        size: isLeaf ? 6.5 + Math.random() * 4.2 : 2.4 + Math.random() * 2.0,
        angle: Math.random() * Math.PI * 2,
        spinSpeed: (Math.random() > 0.5 ? 1 : -1) * (1.8 + Math.random() * 3.2),
        flutterPhase: Math.random() * Math.PI * 2,
        flutterSpeed: 2.6 + Math.random() * 2.8,
        speedMul: isLeaf ? 0.78 + Math.random() * 0.5 : 0.65 + Math.random() * 0.6,
        color: isLeaf ? pal.color : 0xfff7cf,
        highlight: isLeaf ? pal.highlight : 0xffffff,
        alpha: isLeaf ? 0.92 : 0.5 + Math.random() * 0.28,
        kind: isLeaf ? 'leaf' : 'pollen',
        layer: i % 3 === 0 ? 'back' : 'front',
      });
    }
  }

  private initGrassTufts(): void {
    this.grassTufts = [];
    const grassColors = [0x4c8e29, 0x5da331, 0x3e7a22, 0x73b33a];
    const xPositions = [
      445, 510, 565, 625, 680, 735, 790, 845, 900, 955,
      1010, 1065, 1120, 1175, 1230, 1285, 1340, 1395,
      540, 660, 820, 985, 1150, 1310,
    ];
    for (let i = 0; i < xPositions.length; i++) {
      const backRow = i >= 18;
      this.grassTufts.push({
        x: xPositions[i] + (Math.random() - 0.5) * 18,
        y: backRow ? GROUND_Y - 12 + Math.random() * 8 : GROUND_Y + 6 + Math.random() * 18,
        scale: backRow ? 0.72 + Math.random() * 0.22 : 0.85 + Math.random() * 0.35,
        blades: 3 + (i % 2),
        phase: Math.random() * Math.PI * 2,
        tint: grassColors[i % grassColors.length],
      });
    }
  }

  private updateDirtBikeVisuals(): void {
    if (!this.dirtBikeSprite || !this.dirtBikeShadowGfx) return;

    const isRainy = this.currentLevel.weather === 'rainy';
    const isGolden = Boolean(this.currentLevel.goldenWave);

    if (isRainy && isGolden) {
      this.dirtBikeSprite.setTint(0xdcd8b8);
    } else if (isRainy) {
      this.dirtBikeSprite.setTint(0xcfe4ee);
    } else if (isGolden) {
      this.dirtBikeSprite.setTint(0xffe7b3);
    } else {
      this.dirtBikeSprite.clearTint();
    }

    this.dirtBikeShadowGfx.clear();
    const shadowColor = isRainy ? 0x1b2428 : 0x2b190b;
    const softAlpha = isRainy ? 0.14 : isGolden ? 0.2 : 0.17;
    const midAlpha = isRainy ? 0.22 : isGolden ? 0.3 : 0.26;
    const contactAlpha = isRainy ? 0.32 : isGolden ? 0.44 : 0.4;

    // Compute world-space contact points for the 3/4 rear-right dirt bike sprite
    const rearX = DIRT_BIKE_X - 157 * DIRT_BIKE_SCALE;
    const rearY = DIRT_BIKE_Y + 0.7 * DIRT_BIKE_SCALE;
    const standX = DIRT_BIKE_X - 42 * DIRT_BIKE_SCALE;
    const standY = DIRT_BIKE_Y - 57.3 * DIRT_BIKE_SCALE;
    const frontX = DIRT_BIKE_X + 169 * DIRT_BIKE_SCALE;
    const frontY = DIRT_BIKE_Y - 64.3 * DIRT_BIKE_SCALE;

    const midX = (rearX + frontX) * 0.5;
    const midY = (rearY + frontY) * 0.5 - 2;
    const roadAngle = Math.atan2(frontY - rearY, frontX - rearX);

    const fillRotatedEllipse = (
      cx: number,
      cy: number,
      rx: number,
      ry: number,
      angle: number,
      segments = 24,
    ): void => {
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      const pts: Phaser.Math.Vector2[] = [];
      for (let i = 0; i < segments; i++) {
        const t = (i / segments) * Math.PI * 2;
        const lx = Math.cos(t) * rx;
        const ly = Math.sin(t) * ry;
        pts.push(
          new Phaser.Math.Vector2(
            cx + lx * cosA - ly * sinA,
            cy + lx * sinA + ly * cosA,
          ),
        );
      }
      this.dirtBikeShadowGfx.fillPoints(pts, true);
    };

    // Soft outer penumbra angled along the dirt road
    this.dirtBikeShadowGfx.fillStyle(shadowColor, softAlpha);
    fillRotatedEllipse(midX + 2, midY + 1, 108, 22, roadAngle);

    // Main under-chassis cast shadow
    this.dirtBikeShadowGfx.fillStyle(shadowColor, midAlpha);
    fillRotatedEllipse(midX, midY, 92, 15, roadAngle);

    // Tight tire & kickstand contact shadows
    this.dirtBikeShadowGfx.fillStyle(shadowColor, contactAlpha);
    fillRotatedEllipse(rearX + 2, rearY, 27, 8, roadAngle, 18);
    fillRotatedEllipse(frontX - 2, frontY, 23, 7, roadAngle, 18);
    this.dirtBikeShadowGfx.fillEllipse(standX, standY + 1, 16, 6);
  }

  private updateCameraLayout(): void {
    const vw = this.scale.width;
    const vh = this.scale.height;
    if (vw <= 0 || vh <= 0) return;

    const cam = this.cameras.main;
    const targetW = WORLD_WIDTH;
    const targetH = WORLD_HEIGHT;
    const zoom = Math.min(vw / targetW, vh / targetH);
    cam.setZoom(zoom);
    const centerX = WORLD_WIDTH * 0.5;
    const centerY = WORLD_HEIGHT * 0.5;
    cam.centerOn(centerX, centerY);

    // Cover entire visible viewport with background so no black bars appear
    const visibleW = vw / zoom + 40;
    const visibleH = vh / zoom + 40;
    const bgScale = Math.max(visibleW / this.bgImage.width, visibleH / this.bgImage.height);
    this.bgImage.setPosition(centerX, centerY).setScale(bgScale);
  }

  private getPointerWorldPoint(pointer: Phaser.Input.Pointer): Phaser.Math.Vector2 {
    const { x, y } = mapPointerToCanvas(
      pointer,
      this.game.canvas,
      this.scale.width,
      this.scale.height,
    );
    return this.cameras.main.getWorldPoint(x, y);
  }

  private bindInput(): void {
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screenState !== 'playing' || this.paused) return;
      unlockAndStartBgm();

      // Mid-air detonation for explosive stone
      if (this.activeStone && this.activeStone.active && this.activeStone.explosive && !this.activeStone.exploded) {
        this.detonateStone(this.activeStone);
        return;
      }

      // Only start aiming if ready to fire
      if (this.activeStone || this.stonesRemaining <= 0) return;

      const worldPt = this.getPointerWorldPoint(pointer);
      this.isDragging = true;
      this.dragStartX = worldPt.x;
      this.dragStartY = worldPt.y;
      this.pullX = 0;
      this.pullY = 0;
      this.setPlayerPose('aiming');
      this.refreshLoadedStone();
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.isDragging || this.screenState !== 'playing' || this.paused) return;
      const worldPt = this.getPointerWorldPoint(pointer);
      let dx = worldPt.x - this.dragStartX;
      let dy = worldPt.y - this.dragStartY;

      // Clamp pull vector
      const dist = Math.hypot(dx, dy);
      if (dist > MAX_PULL) {
        dx = (dx / dist) * MAX_PULL;
        dy = (dy / dist) * MAX_PULL;
      }

      // Bias toward pulling back (left) so firing always goes forward-right
      if (dx > -10 && dist > 18) {
        dx = Math.min(dx, -10);
      }

      this.pullX = dx;
      this.pullY = dy;
    });

    const releasePointer = () => {
      if (!this.isDragging) return;
      this.isDragging = false;
      const dist = Math.hypot(this.pullX, this.pullY);
      if (dist >= 24 && this.screenState === 'playing' && !this.activeStone && this.stonesRemaining > 0) {
        const vx = -this.pullX * LAUNCH_POWER;
        const vy = -this.pullY * LAUNCH_POWER;
        this.fireShot(vx, vy);
      } else {
        this.setPlayerPose('idle');
        this.refreshLoadedStone();
      }
      this.pullX = 0;
      this.pullY = 0;
    };

    this.input.on('pointerup', releasePointer);
    this.input.on('pointerupoutside', releasePointer);

    const isTypingInInput = (): boolean => {
      const tag = (document.activeElement as HTMLElement | null)?.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA';
    };

    // Keyboard shortcuts (MOBA Q, W, E, R for abilities)
    this.input.keyboard?.on('keydown-Q', () => {
      if (this.screenState === 'playing' && !isTypingInInput()) this.usePowerUp('explosive');
    });
    this.input.keyboard?.on('keydown-W', () => {
      if (this.screenState === 'playing' && !isTypingInInput()) this.usePowerUp('wind');
    });
    this.input.keyboard?.on('keydown-E', () => {
      if (this.screenState === 'playing' && !isTypingInInput()) this.usePowerUp('smoke');
    });
    this.input.keyboard?.on('keydown-R', () => {
      if (this.screenState === 'playing' && !isTypingInInput()) this.usePowerUp('ultimate');
    });
    this.input.keyboard?.on('keydown-SPACE', () => {
      if (
        this.screenState === 'playing' &&
        !isTypingInInput() &&
        this.activeStone &&
        this.activeStone.active &&
        this.activeStone.explosive &&
        !this.activeStone.exploded
      ) {
        this.detonateStone(this.activeStone);
      }
    });
  }

  public loadLevel(
    levelId: number,
    mode: ScreenState = 'playing',
    reuseLayout = false,
  ): void {
    const safeId = Math.max(1, Math.floor(levelId));
    if (!reuseLayout || this.currentLevel.id !== safeId) {
      this.currentLevel = generateLevel(safeId, this.lives);
    } else if (
      safeId >= 10 &&
      this.lives < MAX_LIVES &&
      this.currentLevel.mangoes.length > 0 &&
      !this.currentLevel.mangoes.some((m) => m.healing)
    ) {
      // Ensure retrying while injured offers a healing mango (starting at level 10)
      const nonSpecial = this.currentLevel.mangoes.filter((m) => !m.golden && !m.iron);
      const pool =
        nonSpecial.length > 0
          ? nonSpecial
          : this.currentLevel.mangoes.filter((m) => !m.iron);
      if (pool.length > 0) {
        const chosen = pool[Math.floor(Math.random() * pool.length)];
        chosen.healing = true;
        chosen.golden = false;
      }
    }
    this.screenState = mode;
    if (!this.sceneReady) {
      this.pendingLevel = { id: safeId, mode, reuseLayout: true };
      return;
    }

    // Clear old entities
    for (const t of this.trees) t.sprite.destroy();
    this.trees = [];
    for (const m of this.mangoes) {
      m.sprite.destroy();
      m.heartBadge?.destroy();
    }
    this.mangoes = [];
    for (const n of this.nests) n.sprite.destroy();
    this.nests = [];
    for (const w of this.wasps) w.sprite.destroy();
    this.wasps = [];
    if (this.activeStone) {
      this.activeStone.sprite.destroy();
      this.activeStone = null;
    }
    this.particles = [];
    this.stormBolts = [];

    // Reset state
    this.stonesRemaining = this.currentLevel.stones;
    this.powerUps = { ...this.currentLevel.powerUps };
    this.explosiveArmed = false;
    this.smokeTimer = 0;
    this.windGustTimer = 0;
    this.ultimateTimer = 0;
    this.shotCombo = 0;
    this.settleTimer = 0;
    this.playerHurtTimer = 0;
    this.playerPanicTimer = 0;
    this.throwArcTimer = 0;
    this.stungSwarms.clear();
    this.tweens.killTweensOf(this.playerSprite);
    this.playerSprite.clearTint();
    this.playerSprite.setRotation(0);
    this.isDragging = false;
    this.pullX = 0;
    this.pullY = 0;
    this.setPlayerPose('idle');

    // Background & weather tint
    const bgKey = this.currentLevel.weather === 'rainy' ? 'bg_rainy' : 'bg_sunny';
    this.bgImage.setTexture(bgKey);
    if (this.currentLevel.goldenWave) {
      this.bgImage.setTint(0xffe6b0);
    } else {
      this.bgImage.clearTint();
    }
    this.updateDirtBikeVisuals();
    this.updateCameraLayout();

    // Spawn trees
    for (let i = 0; i < this.currentLevel.trees.length; i++) {
      const spec = this.currentLevel.trees[i];
      const sprite = this.add
        .image(spec.x, GROUND_Y + 10, 'mango_tree')
        .setOrigin(0.5, 0.96)
        .setScale(spec.scale)
        .setDepth(6);
      if (this.currentLevel.weather === 'rainy') {
        sprite.setTint(0xd8eef5);
      }
      this.trees.push({
        sprite,
        x: spec.x,
        scale: spec.scale,
        phase: i * 1.45 + Math.random() * 1.2,
        swayAngle: 0,
      });
    }

    const findNearestTreeIndex = (x: number): number => {
      if (this.trees.length === 0) return -1;
      let bestIdx = 0;
      let bestDist = Math.abs(x - this.trees[0].x);
      for (let i = 1; i < this.trees.length; i++) {
        const d = Math.abs(x - this.trees[i].x);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      return bestIdx;
    };

    // Spawn mangoes
    for (const spec of this.currentLevel.mangoes) {
      const isIron = Boolean(spec.iron);
      const isHealing = !isIron && Boolean(spec.healing);
      const isGolden = !isIron && !isHealing && Boolean(spec.golden);
      const sprite = this.add
        .image(spec.x, spec.y, isIron ? 'mango_iron' : 'mango')
        .setOrigin(0.5, 0.16)
        .setScale(isIron ? 0.245 : isHealing ? 0.25 : isGolden ? 0.255 : 0.23)
        .setDepth(10);
      if (isHealing) {
        sprite.setTint(0xff9ec4);
      } else if (isGolden) {
        sprite.setTint(0xfff08a);
      }
      let heartBadge: Phaser.GameObjects.Text | undefined;
      if (isHealing) {
        heartBadge = this.add
          .text(spec.x + 19, spec.y - 2, '♥', {
            fontFamily: 'LilitaOne, sans-serif',
            fontSize: '24px',
            color: '#ff3b77',
            stroke: '#fff6df',
            strokeThickness: 5,
            resolution: getViewportMetrics().dpr,
          })
          .setOrigin(0.5)
          .setDepth(12);
      }
      this.mangoes.push({
        sprite,
        heartBadge,
        treeIndex: findNearestTreeIndex(spec.x),
        anchorX: spec.x,
        anchorY: spec.y,
        x: spec.x,
        y: spec.y,
        vx: 0,
        vy: 0,
        rotSpeed: 0,
        phase: Math.random() * Math.PI * 2,
        state: 'hanging',
        golden: isGolden,
        healing: isHealing,
        iron: isIron,
        bounces: 0,
        noChain: false,
      });
    }

    // Spawn wasp nests
    for (const spec of this.currentLevel.nests) {
      const sprite = this.add
        .sprite(spec.x, spec.y, 'wasp_nest', 0)
        .setOrigin(0.5, 0.78)
        .setScale(0.34)
        .setDepth(11);
      this.nests.push({
        sprite,
        treeIndex: findNearestTreeIndex(spec.x),
        anchorX: spec.x,
        anchorY: spec.y,
        x: spec.x,
        y: spec.y,
        phase: Math.random() * Math.PI * 2,
        disturbed: false,
        destroyed: false,
        shielded: Boolean(spec.shielded || this.currentLevel.id >= 20),
        shieldPopTimer: 0,
      });
    }

    this.refreshLoadedStone();
    this.emitState();
  }

  public startGameFromTitle(): void {
    const save = getSave();
    this.lives = save.currentRunLives;
    this.runMangoesKnocked = save.currentRunMangoes;
    this.runNestsDestroyed = save.currentRunNests;
    const reuse = this.currentLevel.id === save.currentRunLevel;
    this.loadLevel(save.currentRunLevel, 'playing', reuse);
  }

  public startNewRun(): void {
    this.lives = MAX_LIVES;
    this.runMangoesKnocked = 0;
    this.runNestsDestroyed = 0;
    void setCurrentRunProgress(1, MAX_LIVES, 0, 0);
    this.loadLevel(1, 'playing', false);
  }

  public retryCurrentLevel(): void {
    if (this.lives <= 0) {
      this.startNewRun();
      return;
    }
    this.loadLevel(this.currentLevel.id, 'playing', true);
  }

  public startNextLevel(): void {
    const nextId = this.currentLevel.id + 1;
    void setCurrentRunProgress(nextId, this.lives, this.runMangoesKnocked, this.runNestsDestroyed);
    this.loadLevel(nextId, 'playing', false);
  }

  public returnToTitle(): void {
    this.screenState = 'title';
    this.isDragging = false;
    this.pullX = 0;
    this.pullY = 0;
    this.playerPanicTimer = 0;
    this.playerHurtTimer = 0;
    this.throwArcTimer = 0;
    this.tweens.killTweensOf(this.playerSprite);
    this.playerSprite.clearTint();
    this.playerSprite.setRotation(0);
    this.setPlayerPose('idle');
    this.loadedStoneSprite.setVisible(false);
    this.emitState();
  }

  private getPortraitState(): PortraitState {
    if (this.playerState === 'victory') return 'victory';
    if (this.playerState === 'panic' || this.playerHurtTimer > 0) return 'stung';
    return 'normal';
  }

  private setPlayerPose(pose: 'idle' | 'aiming' | 'release' | 'victory' | 'panic'): void {
    const prevPortrait = this.getPortraitState();
    const wasPanic = this.playerState === 'panic';
    this.playerState = pose;

    if (pose === 'panic') {
      this.playerSprite.setOrigin(this.playerPanicOrigin[0], this.playerPanicOrigin[1]);
      this.playerSprite.setScale(1);
      this.playerSprite.setRotation(0);
      if (!wasPanic) {
        this.playerSprite.setPosition(PLAYER_X, GROUND_Y + 8);
      }
      this.playerSprite.anims.timeScale = 1.25;
      if (this.anims.exists('player_wasp_panic')) {
        this.playerSprite.play('player_wasp_panic', true);
      }
      if (this.sceneReady && this.getPortraitState() !== prevPortrait) {
        this.emitState();
      }
      return;
    }

    if (pose === 'idle' && this.anims.exists('player_idle')) {
      this.playerSprite.setOrigin(this.playerIdleOrigin[0], this.playerIdleOrigin[1]);
      this.playerSprite.setScale(1);
      this.playerSprite.setRotation(0);
      this.playerSprite.setPosition(PLAYER_X, GROUND_Y + 6);
      this.playerSprite.anims.timeScale = 1;
      this.playerSprite.play('player_idle', true);
      if (this.sceneReady && this.getPortraitState() !== prevPortrait) {
        this.emitState();
      }
      return;
    }

    if (wasPanic || this.playerSprite.anims.isPlaying) {
      this.playerSprite.stop();
    }
    this.playerSprite.anims.timeScale = 1;
    const frameMap = { idle: 0, aiming: 1, release: 2, victory: 3 };
    this.playerSprite.setTexture('player', frameMap[pose]);
    this.playerSprite.setOrigin(0.5, 0.96);
    this.playerSprite.setScale(0.72);
    this.playerSprite.setRotation(0);
    this.playerSprite.setPosition(PLAYER_X, GROUND_Y + 4);
    if (pose === 'release') {
      this.playerPoseTimer = 0.42;
      this.tweens.killTweensOf(this.playerSprite);
      this.playerSprite.setPosition(PLAYER_X + 12, GROUND_Y + 4);
      this.playerSprite.setRotation(0.065);
      this.tweens.add({
        targets: this.playerSprite,
        x: PLAYER_X,
        rotation: 0,
        duration: 240,
        ease: 'Back.easeOut',
      });
    }
    if (this.sceneReady && this.getPortraitState() !== prevPortrait) {
      this.emitState();
    }
  }

  private getHeldStonePosition(): { x: number; y: number } {
    if (this.isDragging) {
      const pullRatio = Math.min(1, Math.hypot(this.pullX, this.pullY) / MAX_PULL);
      // Cupped right throwing hand in Frame 1 (aiming wind-up)
      return {
        x: PLAYER_X - 66 + this.pullX * 0.14 - pullRatio * 6,
        y: GROUND_Y - 110 + this.pullY * 0.14,
      };
    }
    // Relaxed right hand in idle when an explosive stone is armed (tracks gentle idle breath)
    const idleBob = Math.sin(this.worldTime * 3.1) * 1.8;
    const idleSwayX = Math.sin(this.worldTime * 1.55) * 1.2;
    return {
      x: PLAYER_X - 30 + idleSwayX,
      y: GROUND_Y - 56 + idleBob,
    };
  }

  private refreshLoadedStone(): void {
    const show =
      this.screenState === 'playing' &&
      !this.activeStone &&
      this.stonesRemaining > 0 &&
      (this.isDragging || this.explosiveArmed);
    this.loadedStoneSprite.setVisible(show);
    this.loadedStoneSprite.setFrame(this.explosiveArmed ? 1 : 0);
    this.loadedStoneSprite.setScale(this.explosiveArmed ? 0.13 : 0.11);
    const pos = this.getHeldStonePosition();
    this.loadedStoneSprite.setPosition(pos.x, pos.y);
  }

  public fireShot(vx: number, vy: number): boolean {
    if (this.screenState !== 'playing' || this.activeStone || this.stonesRemaining <= 0) {
      return false;
    }

    this.stonesRemaining -= 1;
    const isExplosive = this.explosiveArmed;
    this.explosiveArmed = false;
    this.shotCombo = 0;
    this.settleTimer = 0;

    const stoneSprite = this.add
      .sprite(THROW_ORIGIN_X, THROW_ORIGIN_Y, 'stones', isExplosive ? 1 : 0)
      .setOrigin(0.5, 0.74)
      .setScale(isExplosive ? 0.14 : 0.12)
      .setDepth(19);

    this.activeStone = {
      sprite: stoneSprite,
      x: THROW_ORIGIN_X,
      y: THROW_ORIGIN_Y,
      vx,
      vy,
      explosive: isExplosive,
      active: true,
      exploded: false,
      age: 0,
      hitCount: 0,
      bouncedNests: new Set(),
    };

    this.throwArcTimer = 0.22;
    this.setPlayerPose('release');
    this.loadedStoneSprite.setVisible(false);
    playSfx('launch', { volume: 0.75, jitter: 0.08 });
    this.emitState();
    return true;
  }

  public usePowerUp(type: PowerUpType): boolean {
    if (this.screenState !== 'playing') return false;

    if (type === 'explosive') {
      if (this.explosiveArmed) {
        // Cancel arming and refund
        this.explosiveArmed = false;
        this.powerUps.explosive += 1;
        playSfx('click');
        this.refreshLoadedStone();
        this.emitState();
        return true;
      }
      if (this.powerUps.explosive <= 0 || this.stonesRemaining <= 0) return false;
      this.powerUps.explosive -= 1;
      this.explosiveArmed = true;
      playSfx('click', { rate: 1.25 });
      this.spawnFloatingText(THROW_ORIGIN_X + 20, THROW_ORIGIN_Y - 58, '¡EXPLOSIVA LISTA!', '#ff7b1a');
      this.refreshLoadedStone();
      this.emitState();
      return true;
    }

    if (type === 'wind') {
      if (this.powerUps.wind <= 0) return false;
      this.powerUps.wind -= 1;
      this.windGustTimer = 1.9;
      playSfx('wind', { volume: 0.8 });
      this.spawnFloatingText(690, 220, '¡RÁFAGA DE VIENTO!', '#5ce1ff');

      // Blow away active wasps
      for (const w of this.wasps) {
        w.blownAway = true;
        w.vx = 720;
        w.vy = -180 + (Math.random() - 0.5) * 160;
      }
      this.playerPanicTimer = Math.min(this.playerPanicTimer, 0.35);

      // Push active stone
      if (this.activeStone && this.activeStone.active) {
        this.activeStone.vx += 240;
        this.activeStone.vy -= 85;
      }

      // Shake loose ripe/slippery mangoes (iron mangoes are immune to wind)
      const hanging = this.mangoes.filter((m) => m.state === 'hanging' && !m.iron);
      const knockCount = this.currentLevel.weather === 'rainy' ? 2 : 1;
      for (let i = 0; i < Math.min(knockCount, hanging.length); i++) {
        const m = hanging[i];
        this.knockMango(m, 230 + Math.random() * 110, -110, false);
      }
      for (const m of this.mangoes) {
        if (m.state === 'hanging' && m.iron) {
          this.showIronImmunityFeedback(m);
        }
      }

      this.emitState();
      return true;
    }

    if (type === 'smoke') {
      if (this.powerUps.smoke <= 0 || this.smokeTimer > 0) return false;
      this.powerUps.smoke -= 1;
      this.smokeTimer = 12.0;
      playSfx('smoke', { volume: 0.8 });
      this.spawnFloatingText(PLAYER_X + 40, GROUND_Y - 190, '¡HUMO PROTECTOR!', '#e9e1ff');

      // Calm any currently buzzing wasps
      for (const w of this.wasps) {
        if (!w.calmed) {
          w.calmed = true;
          w.vx = (Math.random() - 0.5) * 60;
          w.vy = -120;
        }
      }
      this.playerPanicTimer = Math.min(this.playerPanicTimer, 0.35);

      this.emitState();
      return true;
    }

    if (type === 'ultimate') {
      if (this.powerUps.ultimate <= 0 || this.ultimateTimer > 0) return false;
      this.powerUps.ultimate -= 1;
      this.ultimateTimer = 1.45;
      this.shotCombo = 0;

      playSfx('wind', { volume: 0.9, rate: 0.9 });
      playSfx('explosion', { volume: 0.85, rate: 1.05 });
      playSfx('star', { volume: 0.75, rate: 1.1 });
      this.cameras.main.shake(320, 0.015);
      this.cameras.main.flash(280, 255, 224, 102, false);
      this.spawnFloatingText(760, 175, '¡TORMENTA TROPICAL!', '#ffe854');

      // Blow away all active wasps safely
      for (const w of this.wasps) {
        w.blownAway = true;
        w.vx = 780;
        w.vy = -220 + (Math.random() - 0.5) * 180;
      }
      this.playerPanicTimer = 0;
      if (this.playerState === 'panic') {
        this.setPlayerPose('idle');
      }

      // Select up to 6 valid targets (unfallen non-iron mangoes and/or active wasp nests)
      type StormCandidate =
        | { kind: 'mango'; mango: MangoEntity; x: number; y: number }
        | { kind: 'nest'; nest: NestEntity; x: number; y: number };

      const candidates: StormCandidate[] = [];
      for (const m of this.mangoes) {
        if (m.state === 'hanging') {
          if (m.iron) {
            this.showIronImmunityFeedback(m);
            continue;
          }
          candidates.push({ kind: 'mango', mango: m, x: m.x, y: m.y });
        }
      }
      for (const n of this.nests) {
        if (!n.destroyed) {
          candidates.push({ kind: 'nest', nest: n, x: n.x, y: n.y - 10 });
        }
      }

      // Fisher-Yates shuffle so mangoes and nests are mixed fairly, then cap at MAX_ULTIMATE_TARGETS (6)
      for (let i = candidates.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = candidates[i];
        candidates[i] = candidates[j];
        candidates[j] = tmp;
      }
      const chosen = candidates
        .slice(0, MAX_ULTIMATE_TARGETS)
        .sort((a, b) => a.x - b.x);

      chosen.forEach((target, idx) => {
        const startX = target.x - 210;
        const startY = -60 - idx * 24;
        const dy = Math.max(120, target.y - startY);
        const travelTime = 0.34;
        this.stormBolts.push({
          delay: idx * 0.11,
          x: startX,
          y: startY,
          vx: (target.x - startX) / travelTime,
          vy: dy / travelTime,
          targetX: target.x,
          targetY: target.y,
          targetMango: target.kind === 'mango' ? target.mango : null,
          targetNest: target.kind === 'nest' ? target.nest : null,
          impacted: false,
        });
      });

      this.emitState();
      return true;
    }

    return false;
  }

  private updateStormBolts(dt: number): void {
    if (this.stormBolts.length === 0) return;

    for (let i = this.stormBolts.length - 1; i >= 0; i--) {
      const b = this.stormBolts[i];
      if (b.delay > 0) {
        b.delay -= dt;
        continue;
      }

      b.x += b.vx * dt;
      b.y += b.vy * dt;

      // Golden meteor trail particles
      if (Math.random() < dt * 45) {
        this.particles.push({
          x: b.x + (Math.random() - 0.5) * 10,
          y: b.y + (Math.random() - 0.5) * 10,
          vx: -b.vx * 0.12 + (Math.random() - 0.5) * 60,
          vy: -b.vy * 0.12 - 20,
          size: 5 + Math.random() * 5,
          color: Math.random() > 0.35 ? 0xffe047 : 0xff7b1a,
          alpha: 0.95,
          life: 0,
          maxLife: 0.32,
          gravity: -20,
        });
      }

      if (b.y >= b.targetY) {
        b.impacted = true;
        playSfx('explosion', { volume: 0.55, rate: 1.15 + Math.random() * 0.2 });
        this.cameras.main.shake(120, 0.007);

        if (b.targetMango) {
          this.spawnSplash(b.targetX, b.targetY, 0xffe047, 16);
          this.spawnSplash(b.targetX, b.targetY, 0xff7b1a, 10);
          if (b.targetMango.state === 'hanging' && !b.targetMango.iron) {
            this.knockMango(b.targetMango, 160 + Math.random() * 140, -140, false, true);
          }
        } else if (b.targetNest && !b.targetNest.destroyed) {
          if (b.targetNest.shielded) {
            this.spawnSplash(b.targetX, b.targetY, 0xffe047, 8);
            this.deflectExplosionOnNest(b.targetNest);
          } else {
            this.spawnSplash(b.targetX, b.targetY, 0xffe047, 14);
            this.spawnSplash(b.targetX, b.targetY, 0xff7b1a, 8);
            this.destroyWaspNest(b.targetNest);
          }
          this.emitState();
        } else {
          this.spawnSplash(b.targetX, b.targetY, 0xffe047, 12);
        }

        this.stormBolts.splice(i, 1);
      }
    }

    if (this.stormBolts.length === 0 && this.ultimateTimer <= 0) {
      this.emitState();
    }
  }

  public update(_time: number, deltaMs: number): void {
    if (this.paused) return;
    const dt = Math.min(deltaMs / 1000, 0.05);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    this.worldTime += dt;

    if (this.playerPoseTimer > 0) {
      this.playerPoseTimer -= dt;
      if (this.playerPoseTimer <= 0 && this.playerState === 'release') {
        this.setPlayerPose('idle');
      }
    }

    if (this.playerState === 'panic') {
      if (this.screenState === 'playing') {
        this.playerPanicTimer = Math.max(0, this.playerPanicTimer - dt);
        if (this.playerPanicTimer <= 0) {
          this.setPlayerPose('idle');
        }
      }
      if (this.playerState === 'panic' && !this.tweens.isTweening(this.playerSprite)) {
        const jitterX = Math.sin(this.worldTime * 34) * 3.5;
        const hopY = Math.abs(Math.sin(this.worldTime * 16)) * 6;
        this.playerSprite.setPosition(PLAYER_X + jitterX, GROUND_Y + 8 - hopY);
      }
    }

    if (this.playerHurtTimer > 0) {
      const prevPortrait = this.getPortraitState();
      this.playerHurtTimer = Math.max(0, this.playerHurtTimer - dt);
      if (this.playerHurtTimer <= 0) {
        this.playerSprite.clearTint();
        if (this.getPortraitState() !== prevPortrait) {
          this.emitState();
        }
      } else {
        const blinkRed = Math.floor(this.playerHurtTimer * 18) % 2 === 0;
        if (blinkRed) {
          this.playerSprite.setTint(0xff4d4d);
        } else {
          this.playerSprite.clearTint();
        }
      }
    }

    if (this.smokeTimer > 0) {
      const prevSec = Math.ceil(this.smokeTimer);
      this.smokeTimer = Math.max(0, this.smokeTimer - dt);
      if (Math.random() < dt * 10) {
        this.particles.push({
          x: PLAYER_X + (Math.random() - 0.5) * 140,
          y: GROUND_Y - 30 - Math.random() * 130,
          vx: (Math.random() - 0.5) * 35,
          vy: -38 - Math.random() * 35,
          size: 16 + Math.random() * 18,
          color: 0xeae4ff,
          alpha: 0.45,
          life: 0,
          maxLife: 1.4,
          gravity: -15,
        });
      }
      const nextSec = Math.ceil(this.smokeTimer);
      if (nextSec !== prevSec || this.smokeTimer === 0) {
        this.emitState();
      }
    }

    if (this.windGustTimer > 0) {
      this.windGustTimer = Math.max(0, this.windGustTimer - dt);
      if (this.windGustTimer === 0) {
        this.emitState();
      }
    }

    if (this.ultimateTimer > 0) {
      this.ultimateTimer = Math.max(0, this.ultimateTimer - dt);
      if (this.ultimateTimer === 0 && this.stormBolts.length === 0) {
        this.emitState();
      }
    }
    this.updateStormBolts(dt);

    if (this.throwArcTimer > 0) {
      this.throwArcTimer = Math.max(0, this.throwArcTimer - dt);
    }

    const ambientWind = this.currentLevel.weather === 'sunny' ? 0 : this.currentLevel.windAccel;
    const effectiveWind = ambientWind + (this.windGustTimer > 0 ? 220 : 0);
    const absWind = Math.abs(effectiveWind);
    const isCalm = absWind < 0.5;

    // Subtle procedural idle polish (keeps player_idle animation grounded and adds fallback breathing)
    if (this.playerState === 'idle' && !this.tweens.isTweening(this.playerSprite)) {
      if (this.anims.exists('player_idle')) {
        const windLean = isCalm ? 0 : Phaser.Math.Clamp(effectiveWind * 0.00012, -0.012, 0.012);
        const breezePulse = isCalm ? 0 : Math.sin(this.worldTime * 2.4) * 0.004;
        this.playerSprite.setRotation(windLean + breezePulse);
      } else {
        const breath = Math.sin(this.worldTime * 3.1);
        this.playerSprite.setScale(0.72 * (1 - breath * 0.012), 0.72 * (1 + breath * 0.018));
        this.playerSprite.setRotation(Math.sin(this.worldTime * 1.55) * 0.018);
      }
    }

    // Sway trees gently in response to wind direction and strength
    this.updateTrees(effectiveWind);

    // Update hanging & falling mangoes (synced to swaying tree canopies)
    this.updateMangoes(dt, effectiveWind);

    // Update nests gentle sway (synced to swaying tree canopies) & shield pop timer
    const windNorm = isCalm ? 0 : Phaser.Math.Clamp(absWind / 55, 0.14, 1.8);
    const nestWindTilt = isCalm ? 0 : Phaser.Math.Clamp(effectiveWind * 0.0011, -0.11, 0.14);
    for (const n of this.nests) {
      if (n.destroyed) continue;
      const tree = n.treeIndex >= 0 ? this.trees[n.treeIndex] : undefined;
      const heightAboveRoot = GROUND_Y + 10 - n.anchorY;
      const canopyDx = tree ? Math.sin(tree.swayAngle) * heightAboveRoot : 0;
      const canopyDy = tree ? (1 - Math.cos(tree.swayAngle)) * heightAboveRoot : 0;
      n.x = n.anchorX + canopyDx;
      n.y = n.anchorY + canopyDy;
      n.sprite.setPosition(n.x, n.y);

      const swayAmp = isCalm
        ? 0.01
        : 0.045 + windNorm * 0.055 + (this.windGustTimer > 0 ? 0.14 : 0);
      const swayFreq = isCalm ? 1.15 : 2.1 + windNorm * 0.9;
      const sway = Math.sin(this.worldTime * swayFreq + n.phase) * swayAmp + nestWindTilt;
      n.sprite.setRotation(sway);
      if (n.shieldPopTimer > 0) {
        n.shieldPopTimer = Math.max(0, n.shieldPopTimer - dt);
      }
    }

    // Update active stone
    this.updateStone(dt, effectiveWind);

    // Update wasp swarms
    this.updateWasps(dt);

    // Update particles, wind atmosphere & rain
    this.updateParticles(dt);
    this.updateWindAtmosphere(dt, effectiveWind);
    if (this.currentLevel.weather === 'rainy') {
      this.updateRain(dt, effectiveWind);
    }

    // Check shot settlement / level resolution
    if (this.screenState === 'playing') {
      this.checkRoundResolution(dt);
    }

    // Redraw dynamic graphics
    this.drawRiverEffects();
    this.drawWindAtmosphere(effectiveWind);
    this.drawGrassTufts(effectiveWind);
    this.drawAimAndTrajectory(effectiveWind);
    this.drawFx();
    this.drawWeather(effectiveWind);
  }

  private updateTrees(effectiveWind: number): void {
    const isRainy = this.currentLevel.weather === 'rainy';
    const absWind = Math.abs(effectiveWind);
    if (absWind < 0.5) {
      for (const t of this.trees) {
        t.swayAngle = 0;
        t.sprite.setRotation(0);
      }
      return;
    }
    const windNorm = Phaser.Math.Clamp(absWind / 55, 0.14, 1.8);
    // Positive windAccel blows right (+X), clockwise rotation leans top of tree right
    const windBias = Phaser.Math.Clamp(effectiveWind * 0.00052, -0.04, 0.052);
    const swayAmp = (0.007 + windNorm * 0.013) * (isRainy ? 1.2 : 1);
    const swayFreq = 1.55 + windNorm * 1.1;

    for (const t of this.trees) {
      const primary = Math.sin(this.worldTime * swayFreq + t.phase) * swayAmp;
      const secondary = Math.sin(this.worldTime * swayFreq * 2.15 + t.phase * 1.7) * (swayAmp * 0.3);
      t.swayAngle = windBias + primary + secondary;
      t.sprite.setRotation(t.swayAngle);
    }
  }

  private updateMangoes(dt: number, effectiveWind: number): void {
    const isRainy = this.currentLevel.weather === 'rainy';
    const absWind = Math.abs(effectiveWind);
    const isCalm = absWind < 0.5;
    const windNorm = isCalm ? 0 : Phaser.Math.Clamp(absWind / 55, 0.14, 1.8);
    for (const m of this.mangoes) {
      if (m.state === 'hanging') {
        const tree = m.treeIndex >= 0 ? this.trees[m.treeIndex] : undefined;
        const heightAboveRoot = GROUND_Y + 10 - m.anchorY;
        const canopyDx = tree ? Math.sin(tree.swayAngle) * heightAboveRoot : 0;
        const canopyDy = tree ? (1 - Math.cos(tree.swayAngle)) * heightAboveRoot : 0;
        const stemX = m.anchorX + canopyDx;
        const stemY = m.anchorY + canopyDy;
        m.sprite.setPosition(stemX, stemY);

        const baseSway = isCalm
          ? (isRainy ? 0.022 : 0.01)
          : (isRainy ? 0.12 : 0.065) + windNorm * 0.065 + (this.windGustTimer > 0 ? 0.22 : 0);
        const swayAmp = m.iron ? baseSway * 0.25 : baseSway;
        // Hanging origin is at top stem (0.5, 0.16); negative rotation pushes bottom of mango right (+X)
        const windTilt = isCalm ? 0 : -Phaser.Math.Clamp(effectiveWind * (m.iron ? 0.0003 : 0.0018), -0.22, 0.28);
        const swayFreq = isCalm ? 1.25 : 2.4 + windNorm * 0.9;
        const angle = Math.sin(this.worldTime * swayFreq + m.phase) * swayAmp + windTilt;
        m.sprite.setRotation(angle);
        m.x = stemX - Math.sin(angle) * 14;
        m.y = stemY + 22;

        if (m.healing) {
          if (m.heartBadge) {
            const bob = Math.sin(this.worldTime * 4.5 + m.phase) * 4;
            const heartScale = 1 + Math.sin(this.worldTime * 5 + m.phase) * 0.1;
            m.heartBadge.setPosition(m.x + 20, m.y - 24 + bob);
            m.heartBadge.setScale(heartScale);
          }
          // Gentle ambient healing sparkles
          if (Math.random() < dt * 2.4) {
            this.particles.push({
              x: m.x + (Math.random() - 0.5) * 34,
              y: m.y + (Math.random() - 0.5) * 28,
              vx: (Math.random() - 0.5) * 18,
              vy: -32 - Math.random() * 24,
              size: 3 + Math.random() * 2.5,
              color: Math.random() < 0.65 ? 0xff7aa2 : 0xffe082,
              alpha: 0.9,
              life: 0,
              maxLife: 0.65 + Math.random() * 0.3,
              gravity: -12,
            });
          }
        }
      } else if (m.state === 'falling') {
        m.vy += GRAVITY * (m.iron ? 1.25 : 1) * dt;
        m.vx += effectiveWind * (m.iron ? 0.1 : 0.4) * dt;
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        m.sprite.setPosition(m.x, m.y);
        m.sprite.rotation += m.rotSpeed * dt;

        // Chain reaction: falling mango can knock other hanging non-iron mangoes!
        // Skip for ultimate-knocked mangoes so the ultimate strictly affects at most 6 targets.
        if (!m.noChain) {
          const chainRadius = isRainy ? 56 : 44;
          for (const other of this.mangoes) {
            if (other.state === 'hanging' && !other.iron) {
              const d = Math.hypot(m.x - other.x, m.y - other.y);
              if (d < chainRadius) {
                this.knockMango(other, m.vx * 0.65 + (Math.random() - 0.5) * 90, -80, true);
              }
            }
          }
        }

        // Ground bounce
        if (m.y >= GROUND_Y - 14) {
          m.y = GROUND_Y - 14;
          if (m.bounces < (m.iron ? 1 : isRainy ? 2 : 1) && Math.abs(m.vy) > 120) {
            m.vy = -m.vy * (m.iron ? 0.26 : isRainy ? 0.48 : 0.34);
            m.vx *= m.iron ? 0.62 : isRainy ? 0.92 : 0.72;
            m.bounces += 1;
            if (m.iron) {
              playSfx('iron_clang', { volume: 0.48, rate: 0.78, jitter: 0.08 });
              this.spawnSplash(m.x, GROUND_Y - 6, 0xcbd5e1, 6);
            } else {
              playSfx('thud', { volume: 0.5, jitter: 0.12 });
              this.spawnSplash(m.x, GROUND_Y - 6, isRainy ? 0x8be2ff : 0x7ec850, 5);
            }
          } else {
            m.state = 'collected';
            m.sprite.setVisible(false);
            this.spawnSplash(
              m.x,
              GROUND_Y - 12,
              m.iron ? 0xdbeafe : m.healing ? 0xff6b9d : 0xffbe26,
              8,
            );
            this.emitState();
          }
        }
      }
    }
  }

  private showIronImmunityFeedback(m: MangoEntity): void {
    if (m.state !== 'hanging' || !m.iron) return;
    playSfx('iron_clang', { volume: 0.52, rate: 1.38, jitter: 0.06 });
    this.spawnSplash(m.x, m.y, 0xe2ecff, 7);
    this.spawnSplash(m.x, m.y, 0x94a3b8, 5);
    this.spawnFloatingText(m.x, m.y - 26, '¡INMUNE!', '#dbeafe');

    this.tweens.killTweensOf(m.sprite);
    m.sprite.setScale(0.245);
    this.tweens.add({
      targets: m.sprite,
      scaleX: 0.275,
      scaleY: 0.22,
      duration: 85,
      yoyo: true,
      ease: 'Quad.easeOut',
    });
  }

  private knockMango(
    m: MangoEntity,
    impulseX: number,
    impulseY: number,
    isChain: boolean,
    noChain = false,
  ): void {
    if (m.state !== 'hanging') return;
    m.state = 'falling';
    m.noChain = noChain;
    m.heartBadge?.setVisible(false);
    m.sprite.setOrigin(0.5, 0.5);
    m.sprite.setPosition(m.x, m.y);
    m.vx = impulseX;
    m.vy = impulseY;
    m.rotSpeed = (Math.random() > 0.5 ? 1 : -1) * (m.iron ? 3.2 + Math.random() * 2.5 : 4.5 + Math.random() * 4);

    this.shotCombo += 1;
    this.runMangoesKnocked += 1;

    if (m.healing) {
      const wasInjured = this.lives < MAX_LIVES;

      if (wasInjured) {
        this.lives = Math.min(MAX_LIVES, this.lives + 1);
        void setCurrentRunProgress(
          this.currentLevel.id,
          this.lives,
          this.runMangoesKnocked,
          this.runNestsDestroyed,
        );
        playSfx('heal', { volume: 0.88 });
        this.spawnHeartParticles(m.x, m.y, 7);
        this.spawnSplash(m.x, m.y, 0xff5c8a, 12);
        this.spawnSplash(m.x, m.y - 8, 0xffe066, 6);
        this.spawnFloatingText(m.x, m.y - 26, '+1 VIDA ♥', '#ff6b9d');
      } else {
        playSfx('heal', { volume: 0.78, rate: 1.12 });
        this.spawnHeartParticles(m.x, m.y, 5);
        this.spawnSplash(m.x, m.y, 0xff85a1, 10);
        this.spawnSplash(m.x, m.y - 8, 0xffe066, 8);
        this.spawnFloatingText(m.x, m.y - 26, '¡VIDA LLENA!', '#ffe066');
      }
      this.emitState();
      return;
    }

    if (m.iron) {
      playSfx('iron_clang', { volume: 0.9, rate: 0.96 + Math.min(this.shotCombo, 4) * 0.05 });
      this.spawnSplash(m.x, m.y, 0xf8fafc, 10);
      this.spawnSplash(m.x, m.y, 0xffd166, 8);
      this.spawnSplash(m.x, m.y, 0x94a3b8, 6);

      const label =
        this.shotCombo >= 2
          ? `¡CLANG! x${this.shotCombo}`
          : '¡CLANG!';
      this.spawnFloatingText(m.x, m.y - 24, label, '#dbeafe');
      this.emitState();
      return;
    }

    playSfx('plof', { volume: 0.85, rate: 0.95 + Math.min(this.shotCombo, 5) * 0.08 });
    this.spawnSplash(m.x, m.y, 0xffae19, 10);
    this.spawnSplash(m.x, m.y - 10, 0x3bc454, 4);

    const label =
      this.shotCombo >= 2
        ? `¡PLOF! x${this.shotCombo}`
        : isChain
          ? '¡CADENA!'
          : '¡PLOF!';
    this.spawnFloatingText(m.x, m.y - 24, label, m.golden ? '#ffe854' : '#ffcf33');
    this.emitState();
  }

  private updateStone(dt: number, effectiveWind: number): void {
    const stone = this.activeStone;
    if (!stone || !stone.active) return;

    stone.age += dt;
    stone.vx += effectiveWind * dt;
    stone.vy += GRAVITY * dt;
    stone.x += stone.vx * dt;
    stone.y += stone.vy * dt;
    stone.sprite.setPosition(stone.x, stone.y);
    stone.sprite.rotation += (stone.vx * 0.015) * dt;

    // Trail particles for explosive stone
    if (stone.explosive && Math.random() < dt * 32) {
      this.particles.push({
        x: stone.x,
        y: stone.y,
        vx: -stone.vx * 0.1 + (Math.random() - 0.5) * 50,
        vy: -stone.vy * 0.1 - 30,
        size: 5 + Math.random() * 5,
        color: Math.random() > 0.4 ? 0xff7b1a : 0xffe047,
        alpha: 0.95,
        life: 0,
        maxLife: 0.35,
        gravity: -40,
      });
    }

    const isRainy = this.currentLevel.weather === 'rainy';
    const mangoHitRadius = isRainy ? 50 : 42;

    // Check mango collisions
    for (const m of this.mangoes) {
      if (m.state !== 'hanging') continue;
      const dist = Math.hypot(stone.x - m.x, stone.y - m.y);
      if (dist < mangoHitRadius) {
        if (stone.explosive) {
          // A direct physical hit from an explosive stone still knocks down an iron mango
          // before the explosion shockwave fires (which ignores other iron mangoes).
          if (m.iron) {
            this.knockMango(m, stone.vx * 0.42, Math.min(-60, stone.vy * 0.25 - 70), false);
          }
          this.detonateStone(stone);
          return;
        }
        this.knockMango(m, stone.vx * 0.42, Math.min(-60, stone.vy * 0.25 - 70), false);
        stone.hitCount += 1;
        stone.vx *= m.iron ? 0.58 : 0.78;
        stone.vy *= m.iron ? 0.6 : 0.75;

        // Rainy slippery splash-shake: nearby non-iron mangoes on same branch shake loose easily
        if (isRainy) {
          for (const near of this.mangoes) {
            if (
              near.state === 'hanging' &&
              !near.iron &&
              Math.hypot(near.x - m.x, near.y - m.y) < 105
            ) {
              this.knockMango(near, 90 + Math.random() * 70, -65, true);
            }
          }
        }
      }
    }

    // Check wasp nest collisions
    for (const n of this.nests) {
      if (n.destroyed) continue;
      if (stone.explosive) {
        const bubbleDist = Math.hypot(stone.x - n.x, stone.y - (n.shielded ? n.y - 6 : n.y));
        if (bubbleDist < (n.shielded ? 54 : 46)) {
          this.detonateStone(stone);
          return;
        }
        continue;
      }

      if (n.shielded) {
        const bubbleCx = n.x;
        const bubbleCy = n.y - 6;
        const bubbleHitRadius = 56;
        const dx = stone.x - bubbleCx;
        const dy = stone.y - bubbleCy;
        const bubbleDist = Math.hypot(dx, dy);
        if (bubbleDist < bubbleHitRadius) {
          let nx: number;
          let ny: number;
          if (bubbleDist > 0.001) {
            nx = dx / bubbleDist;
            ny = dy / bubbleDist;
          } else {
            const spd = Math.hypot(stone.vx, stone.vy) || 1;
            nx = -stone.vx / spd;
            ny = -stone.vy / spd;
          }

          // Push stone outside bubble surface so it cannot penetrate the nest
          stone.x = bubbleCx + nx * (bubbleHitRadius + 4);
          stone.y = bubbleCy + ny * (bubbleHitRadius + 4);

          // Reflect velocity realistically off the bubble surface normal
          const vn = stone.vx * nx + stone.vy * ny;
          const restitution = 0.65;
          if (vn < 0) {
            stone.vx = (stone.vx - (1 + restitution) * vn * nx) * 0.92;
            stone.vy = (stone.vy - (1 + restitution) * vn * ny) * 0.92;
          } else {
            stone.vx += nx * 180;
            stone.vy += ny * 180;
          }

          const outSpeed = stone.vx * nx + stone.vy * ny;
          if (outSpeed < 160) {
            const boost = 160 - outSpeed;
            stone.vx += nx * boost;
            stone.vy += ny * boost;
          }

          stone.sprite.setPosition(stone.x, stone.y);
          stone.bouncedNests.add(n);
          this.spawnSplash(stone.x, stone.y, 0x9ef7ff, 6);
          this.deflectExplosionOnNest(n);
          this.triggerWaspNest(n);
          this.emitState();
          break;
        }
        continue;
      }

      if (stone.bouncedNests.has(n)) continue;

      const dist = Math.hypot(stone.x - n.x, stone.y - n.y);
      if (dist < 46) {
        if (n.disturbed) continue;
        this.triggerWaspNest(n);
        stone.vx *= 0.5;
        stone.vy = -120;
      }
    }

    // Ground or out-of-bounds
    if (stone.y >= GROUND_Y - 8) {
      if (stone.explosive) {
        this.detonateStone(stone);
        return;
      }
      stone.y = GROUND_Y - 8;
      playSfx('thud', { volume: 0.55 });
      this.spawnSplash(stone.x, GROUND_Y - 4, 0x8c6d46, 7);
      this.finishStoneFlight();
      return;
    }

    if (stone.x > WORLD_WIDTH + 120 || stone.x < -120 || stone.age > 5.5) {
      this.finishStoneFlight();
    }
  }

  private detonateStone(stone: ActiveStone): void {
    if (stone.exploded) return;
    stone.exploded = true;
    playSfx('explosion', { volume: 0.9 });
    this.cameras.main.shake(220, 0.011);

    const blastRadius = 205;
    this.spawnSplash(stone.x, stone.y, 0xff6b1a, 24);
    this.spawnSplash(stone.x, stone.y, 0xffe047, 16);
    this.spawnFloatingText(stone.x, stone.y - 34, '¡BOOM!', '#ff6b1a');

    for (const m of this.mangoes) {
      if (m.state === 'hanging') {
        const d = Math.hypot(m.x - stone.x, m.y - stone.y);
        if (d <= blastRadius) {
          if (m.iron) {
            this.showIronImmunityFeedback(m);
            continue;
          }
          const ang = Math.atan2(m.y - stone.y, m.x - stone.x);
          this.knockMango(m, Math.cos(ang) * 280, Math.sin(ang) * 220 - 120, false);
        }
      }
    }

    // Blast destroys unshielded wasp nests within explosion radius;
    // shielded nests (level 20+) absorb one explosion, popping their protective bubble
    for (const n of this.nests) {
      if (!n.destroyed && Math.hypot(n.x - stone.x, n.y - stone.y) <= blastRadius) {
        if (n.shielded) {
          this.deflectExplosionOnNest(n);
        } else {
          this.destroyWaspNest(n);
        }
      }
    }

    this.finishStoneFlight();
  }

  private deflectExplosionOnNest(n: NestEntity): void {
    if (n.destroyed || !n.shielded) return;
    n.shielded = false;
    n.shieldPopTimer = 0.42;

    playSfx('plof', { volume: 0.65, rate: 1.55 });
    playSfx('star', { volume: 0.45, rate: 1.45 });

    // Bubble-ring shatter droplets bursting outward from the bubble perimeter
    const cx = n.x;
    const cy = n.y - 6;
    const bubbleRadius = 52;
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
      const spd = 95 + Math.random() * 145;
      this.particles.push({
        x: cx + Math.cos(ang) * bubbleRadius * (0.85 + Math.random() * 0.2),
        y: cy + Math.sin(ang) * bubbleRadius * (0.85 + Math.random() * 0.2),
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 25,
        size: 4 + Math.random() * 4.5,
        color: i % 3 === 0 ? 0xffffff : i % 2 === 0 ? 0x9ef7ff : 0x4de8ff,
        alpha: 0.95,
        life: 0,
        maxLife: 0.38 + Math.random() * 0.22,
        gravity: 190,
      });
    }
    this.spawnSplash(cx, cy, 0x4de8ff, 10);
    this.spawnSplash(cx, cy, 0xe0fcff, 6);
    this.spawnFloatingText(n.x, n.y - 72, '¡BURBUJA ROTA!', '#70f3ff');

    this.tweens.killTweensOf(n.sprite);
    n.sprite.setScale(0.34);
    this.tweens.add({
      targets: n.sprite,
      scaleX: 0.37,
      scaleY: 0.31,
      duration: 90,
      yoyo: true,
      ease: 'Quad.easeOut',
    });
  }

  private destroyWaspNest(n: NestEntity): void {
    if (n.destroyed) return;
    n.destroyed = true;
    n.disturbed = true;
    this.runNestsDestroyed += 1;

    this.spawnSplash(n.x, n.y - 22, 0xd4a76a, 16);
    this.spawnSplash(n.x, n.y - 22, 0x8a5a32, 12);
    this.spawnSplash(n.x, n.y - 22, 0xff8c24, 10);
    this.spawnFloatingText(n.x, n.y - 64, '¡NIDO DESTRUIDO!', '#7dff8b');

    n.sprite.setFrame(1);
    this.tweens.add({
      targets: n.sprite,
      scaleX: n.sprite.scaleX * 1.25,
      scaleY: n.sprite.scaleY * 0.45,
      alpha: 0,
      angle: (Math.random() > 0.5 ? 1 : -1) * 28,
      duration: 240,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        if (n.sprite.active) {
          n.sprite.setVisible(false);
        }
      },
    });
  }

  private triggerWaspNest(n: NestEntity): void {
    if (n.disturbed) return;
    n.disturbed = true;
    n.sprite.setFrame(1);
    this.spawnSplash(n.x, n.y, 0xd4a76a, 10);

    const protectedBySmoke = this.smokeTimer > 0;
    if (protectedBySmoke) {
      playSfx('smoke', { volume: 0.7 });
      this.spawnFloatingText(n.x, n.y - 40, '¡AVISPAS CALMADAS!', '#e5dcff');
    } else {
      playSfx('wasp', { volume: 0.8 });
      this.cameras.main.shake(180, 0.008);
      this.spawnFloatingText(n.x, n.y - 40, '¡AVISPAS!', '#ff4d4d');
      this.emitState();
    }

    const swarmId = this.nextSwarmId++;

    // Spawn 5 animated wasps
    for (let i = 0; i < 5; i++) {
      const ws = this.add
        .sprite(n.x + (Math.random() - 0.5) * 30, n.y + (Math.random() - 0.5) * 30, 'wasp', 0)
        .setOrigin(0.5, 0.7)
        .setScale(0.22)
        .setDepth(22);
      ws.play('wasp_fly');

      this.wasps.push({
        sprite: ws,
        swarmId,
        x: ws.x,
        y: ws.y,
        vx: (Math.random() - 0.5) * 180,
        vy: -90 - Math.random() * 80,
        targetX: PLAYER_X + (Math.random() - 0.5) * 34,
        targetY: GROUND_Y - 92 + (Math.random() - 0.5) * 44,
        life: protectedBySmoke ? 1.5 : 3.2,
        calmed: protectedBySmoke,
        blownAway: false,
        orbitPhase: Math.random() * Math.PI * 2,
      });
    }
  }

  private handlePlayerStungByWasp(x: number, y: number): void {
    if (this.screenState !== 'playing') return;

    this.lives = Math.max(0, this.lives - 1);
    this.playerHurtTimer = 0.7;
    this.playerPanicTimer = Math.max(this.playerPanicTimer, 1.8);
    this.setPlayerPose('panic');
    this.playerSprite.setTint(0xff4d4d);

    this.tweens.killTweensOf(this.playerSprite);
    this.playerSprite.setPosition(PLAYER_X, GROUND_Y + 8);
    this.tweens.add({
      targets: this.playerSprite,
      x: PLAYER_X - 18,
      y: GROUND_Y - 10,
      duration: 95,
      yoyo: true,
      ease: 'Quad.easeOut',
      onComplete: () => {
        if (this.playerSprite.active) {
          this.playerSprite.setPosition(
            PLAYER_X,
            this.playerState === 'panic' ? GROUND_Y + 8 : GROUND_Y + 4,
          );
        }
      },
    });

    this.cameras.main.shake(260, 0.014);
    this.cameras.main.flash(220, 255, 65, 65, false);
    playSfx('wasp', { volume: 0.95, rate: 1.18 });
    playSfx('thud', { volume: 0.75, rate: 0.85 });

    this.spawnSplash(x, y, 0xff3b3b, 14);
    this.spawnSplash(PLAYER_X, GROUND_Y - 90, 0xffe047, 8);
    this.spawnFloatingText(PLAYER_X + 22, GROUND_Y - 175, '¡PICADURA! -1 ♥', '#ff4757');

    if (this.lives <= 0) {
      this.isDragging = false;
      this.pullX = 0;
      this.pullY = 0;
      void this.resolveLevel(false, 'wasp_sting');
    } else {
      void setCurrentRunProgress(
        this.currentLevel.id,
        this.lives,
        this.runMangoesKnocked,
        this.runNestsDestroyed,
      );
      this.emitState();
    }
  }

  private updateWasps(dt: number): void {
    const damp = Math.exp(-3.6 * dt);
    for (let i = this.wasps.length - 1; i >= 0; i--) {
      const w = this.wasps[i];
      w.life -= dt;
      w.orbitPhase += dt * 9;

      if (w.blownAway) {
        w.x += w.vx * dt;
        w.y += w.vy * dt;
      } else if (w.calmed) {
        w.x += Math.sin(w.orbitPhase * 0.4) * 35 * dt;
        w.y -= 95 * dt;
        w.sprite.setAlpha(Math.max(0, w.life / 1.5));
      } else {
        const tx = w.targetX + Math.cos(w.orbitPhase) * 28;
        const ty = w.targetY + Math.sin(w.orbitPhase * 1.3) * 20;
        w.vx += (tx - w.x) * 7.5 * dt;
        w.vy += (ty - w.y) * 7.5 * dt;
        w.vx *= damp;
        w.vy *= damp;
        w.x += w.vx * dt;
        w.y += w.vy * dt;

        // Check swarm proximity and sting contact with player
        if (this.screenState === 'playing') {
          const distToPlayer = Math.hypot(w.x - PLAYER_X, w.y - (GROUND_Y - 88));
          if (distToPlayer < 135 && this.smokeTimer <= 0 && !this.isDragging) {
            this.playerPanicTimer = Math.max(this.playerPanicTimer, 0.45);
            if (this.playerState !== 'panic') {
              this.setPlayerPose('panic');
            }
          }
          if (distToPlayer < 68) {
            if (this.smokeTimer > 0) {
              w.calmed = true;
              w.vy = -120;
            } else if (!this.stungSwarms.has(w.swarmId)) {
              this.stungSwarms.add(w.swarmId);
              this.handlePlayerStungByWasp(w.x, w.y);
            }
          }
        }
      }

      w.sprite.setPosition(w.x, w.y);
      w.sprite.setFlipX(w.vx > 20);

      if (w.life <= 0 || w.x > WORLD_WIDTH + 160) {
        w.sprite.destroy();
        this.wasps.splice(i, 1);
      }
    }
  }

  private finishStoneFlight(): void {
    if (!this.activeStone) return;
    this.activeStone.active = false;
    this.activeStone.sprite.destroy();
    this.activeStone = null;
    this.settleTimer = 0.55;
    this.refreshLoadedStone();
    this.emitState();
  }

  private checkRoundResolution(dt: number): void {
    if (this.activeStone || this.stormBolts.length > 0) return;

    const hangingCount = this.mangoes.filter((m) => m.state === 'hanging').length;
    const fallingCount = this.mangoes.filter((m) => m.state === 'falling').length;

    if (hangingCount === 0 && fallingCount === 0) {
      void this.resolveLevel(true);
      return;
    }

    if (this.stonesRemaining <= 0 && fallingCount === 0) {
      if (this.settleTimer > 0) {
        this.settleTimer -= dt;
        return;
      }
      void this.resolveLevel(false, 'out_of_stones');
    }
  }

  private async resolveLevel(won: boolean, lossReason?: LossReason): Promise<void> {
    if (this.screenState !== 'playing') return;
    this.screenState = 'gameover';
    this.isDragging = false;
    this.pullX = 0;
    this.pullY = 0;
    this.loadedStoneSprite.setVisible(false);

    if (!won && lossReason === 'out_of_stones') {
      this.lives = Math.max(0, this.lives - 1);
    }

    const isGameOver = !won && this.lives <= 0;
    const mangoesTotal = this.mangoes.length;
    const mangoesKnocked = this.mangoes.filter((m) => m.state !== 'hanging').length;
    const mangoesRemaining = Math.max(0, mangoesTotal - mangoesKnocked);
    const nestsTotal = this.nests.length;
    const nestsDestroyed = this.nests.filter((n) => n.destroyed).length;

    let stars = 0;
    if (won) {
      this.setPlayerPose('victory');
      stars =
        this.stonesRemaining >= 2 || (this.stonesRemaining >= 1 && this.stungSwarms.size === 0)
          ? 3
          : this.stonesRemaining >= 1 || this.stungSwarms.size === 0
            ? 2
            : 1;
      playSfx('victory', { volume: 0.85 });
      if (stars >= 2) {
        this.time.delayedCall(260, () => playSfx('star', { volume: 0.7 }));
      }
    } else {
      playSfx('defeat', { volume: 0.85 });
    }

    const totalRunMangoes = this.runMangoesKnocked;
    const totalRunNests = this.runNestsDestroyed;

    let isNewRecord = false;
    let maxLevelReached = getSave().maxLevelReached;
    if (won) {
      const rec = await recordLevelVictory(
        this.currentLevel.id,
        stars,
        this.lives,
        totalRunMangoes,
        totalRunNests,
      );
      isNewRecord = rec.isNewRecord;
      maxLevelReached = rec.maxLevelReached;
    } else if (isGameOver) {
      // Reset saved active run while preserving highest level record
      await setCurrentRunProgress(1, MAX_LIVES, 0, 0);
      maxLevelReached = getSave().maxLevelReached;
    } else {
      await setCurrentRunProgress(
        this.currentLevel.id,
        this.lives,
        totalRunMangoes,
        totalRunNests,
      );
      maxLevelReached = getSave().maxLevelReached;
    }

    this.emitState();
    this.callbacks?.onLevelEnd({
      won,
      lossReason,
      isGameOver,
      livesRemaining: this.lives,
      maxLives: MAX_LIVES,
      levelId: this.currentLevel.id,
      levelName: this.currentLevel.name,
      stars,
      mangoesKnocked,
      mangoesTotal,
      mangoesRemaining,
      nestsDestroyed,
      nestsTotal,
      totalRunMangoes,
      totalRunNests,
      stonesRemaining: this.stonesRemaining,
      maxLevelReached,
      isNewRecord,
    });
  }

  private spawnSplash(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 70 + Math.random() * 210;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 60,
        size: 4 + Math.random() * 5,
        color,
        alpha: 1,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.3,
        gravity: 460,
      });
    }
  }

  private spawnFloatingText(x: number, y: number, message: string, color: string): void {
    const txt = this.add
      .text(x, y, message, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '30px',
        color,
        stroke: '#4a2612',
        strokeThickness: 6,
        resolution: getViewportMetrics().dpr,
      })
      .setOrigin(0.5)
      .setDepth(30);

    this.tweens.add({
      targets: txt,
      y: y - 58,
      alpha: 0,
      scale: 1.15,
      duration: 950,
      ease: 'Cubic.easeOut',
      onComplete: () => txt.destroy(),
    });
  }

  private spawnHeartParticles(x: number, y: number, count: number): void {
    const colors = ['#ff477e', '#ff85a1', '#ffb3c6', '#ffe066'];
    const dpr = getViewportMetrics().dpr;
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI * 0.5 + (Math.random() - 0.5) * Math.PI * 1.15;
      const dist = 42 + Math.random() * 58;
      const color = colors[i % colors.length];
      const heart = this.add
        .text(x + (Math.random() - 0.5) * 18, y + (Math.random() - 0.5) * 14, '♥', {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: `${18 + Math.floor(Math.random() * 10)}px`,
          color,
          stroke: '#590d22',
          strokeThickness: 4,
          resolution: dpr,
        })
        .setOrigin(0.5)
        .setDepth(29);

      this.tweens.add({
        targets: heart,
        x: heart.x + Math.cos(ang) * dist,
        y: heart.y + Math.sin(ang) * dist - 24,
        alpha: 0,
        scale: 1.3,
        duration: 720 + Math.random() * 240,
        ease: 'Cubic.easeOut',
        onComplete: () => heart.destroy(),
      });
    }
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }

  private updateWindAtmosphere(dt: number, effectiveWind: number): void {
    const absWind = Math.abs(effectiveWind);
    if (absWind < 0.5) return;
    const windDir = effectiveWind < -0.5 ? -1 : 1;
    const windNorm = Phaser.Math.Clamp(absWind / 55, 0.14, 1.8);
    const baseStreakSpeed = 135 + absWind * 7.2;
    const baseLeafSpeed = 72 + absWind * 4.8;

    for (const s of this.windStreaks) {
      s.life += dt;
      s.x += windDir * baseStreakSpeed * s.speedMul * dt;
      const outRight = windDir > 0 && s.x - s.length > WORLD_WIDTH + 160;
      const outLeft = windDir < 0 && s.x + s.length < -160;
      if (s.life >= s.maxLife || outRight || outLeft) {
        s.life = 0;
        s.maxLife = 1.9 + Math.random() * 1.9;
        s.phase = Math.random() * Math.PI * 2;
        if (s.layer === 'back') {
          s.y = 65 + Math.random() * 290;
        } else {
          s.y = 115 + Math.random() * (GROUND_Y - 210);
        }
        // Spawn across entry edge or mid-screen so streaks continuously flow across the whole scene
        if (Math.random() < 0.55) {
          s.x = windDir > 0 ? -40 - Math.random() * 140 : WORLD_WIDTH + 40 + Math.random() * 140;
        } else {
          s.x = Math.random() * WORLD_WIDTH;
        }
      }
    }

    for (const lf of this.windLeaves) {
      lf.flutterPhase += lf.flutterSpeed * (0.85 + windNorm * 0.5) * dt;
      lf.angle += lf.spinSpeed * (0.75 + windNorm * 0.55) * dt * windDir;
      const gustBoost = 1 + Math.sin(this.worldTime * 2.1 + lf.flutterPhase * 0.5) * 0.22;
      lf.x += windDir * baseLeafSpeed * lf.speedMul * gustBoost * dt;
      const flutterY =
        lf.kind === 'leaf'
          ? Math.sin(lf.flutterPhase) * (24 + windNorm * 18)
          : Math.sin(lf.flutterPhase * 0.7) * 14;
      lf.y += (lf.vyBase + flutterY) * dt;

      const wrappedX = (windDir > 0 && lf.x > WORLD_WIDTH + 75) || (windDir < 0 && lf.x < -75);
      const hitGround = lf.y > GROUND_Y - 8 || lf.y < 30;
      if (wrappedX || hitGround) {
        // Occasionally shed leaves directly from the mango trees for natural forest feel
        if (lf.kind === 'leaf' && this.trees.length > 0 && Math.random() < 0.42) {
          const tree = this.trees[Math.floor(Math.random() * this.trees.length)];
          lf.x = tree.x + (Math.random() - 0.5) * 230 * tree.scale;
          lf.y = 140 + Math.random() * 210;
        } else if (wrappedX) {
          lf.x = windDir > 0 ? -35 - Math.random() * 65 : WORLD_WIDTH + 35 + Math.random() * 65;
          lf.y = 75 + Math.random() * (GROUND_Y - 135);
        } else {
          lf.x = Math.random() * WORLD_WIDTH;
          lf.y = 65 + Math.random() * 140;
        }
      }
    }
  }

  private drawWindAtmosphere(effectiveWind: number): void {
    this.windBackGfx.clear();
    this.windFrontGfx.clear();

    const absWind = Math.abs(effectiveWind);
    if (absWind < 0.5) return;
    const windDir = effectiveWind < -0.5 ? -1 : 1;
    const windNorm = Phaser.Math.Clamp(absWind / 55, 0.14, 1.8);
    const isRainy = this.currentLevel.weather === 'rainy';
    const isGolden = Boolean(this.currentLevel.goldenWave);

    const streakColor = isRainy ? 0xd9f2ff : isGolden ? 0xfff8dc : 0xffffff;
    const streakHaloColor = isRainy ? 0x4f7f99 : isGolden ? 0xc7923a : 0x5ea8cc;
    const strengthAlpha = 0.78 + Math.min(0.45, windNorm * 0.42);

    // Draw flowing curved wind ribbons
    const segments = 10;
    for (const s of this.windStreaks) {
      const gfx = s.layer === 'back' ? this.windBackGfx : this.windFrontGfx;
      const lifeNorm = Phaser.Math.Clamp(s.life / s.maxLife, 0, 1);
      const env = Math.sin(lifeNorm * Math.PI);
      const baseAlpha = Math.min(0.76, s.alpha * strengthAlpha * env);
      if (baseAlpha <= 0.015) continue;

      const curLen = s.length * (0.82 + windNorm * 0.36);
      const amp = s.amp * (0.82 + Math.min(0.5, windNorm * 0.25));
      const pts: Array<{ x: number; y: number }> = [];

      for (let i = 0; i <= segments; i++) {
        const t = i / segments; // 0 = trailing tail, 1 = leading head
        const px = s.x - windDir * (1 - t) * curLen;
        const envelope = 0.35 + 0.65 * Math.sin(t * Math.PI);
        const wave = Math.sin(t * Math.PI * 2 * s.waves + s.phase + this.worldTime * (2.6 + windNorm)) * amp;
        pts.push({ x: px, y: s.y + wave * envelope });
      }

      // Soft tinted under-stroke so white ribbons remain crisp over bright sunny clouds
      gfx.lineStyle(s.thickness + 2.2, streakHaloColor, baseAlpha * 0.22);
      gfx.beginPath();
      gfx.moveTo(pts[0].x, pts[0].y + 1);
      for (let i = 1; i <= segments; i++) {
        gfx.lineTo(pts[i].x, pts[i].y + 1);
      }
      gfx.strokePath();

      // Tapered translucent ribbon: draw segment by segment so ends feather out softly
      for (let i = 0; i < segments; i++) {
        const midT = (i + 0.5) / segments;
        const taper = Math.sin(midT * Math.PI);
        const segW = Math.max(1.0, s.thickness * (0.35 + 0.65 * taper));
        const segA = baseAlpha * (0.32 + 0.68 * taper);
        gfx.lineStyle(segW, streakColor, segA);
        gfx.beginPath();
        gfx.moveTo(pts[i].x, pts[i].y);
        gfx.lineTo(pts[i + 1].x, pts[i + 1].y);
        gfx.strokePath();
      }

      // Optional subtle cartoon swirl curl at the trailing tail
      if (s.curl && env > 0.2) {
        const tail = pts[0];
        const curlR = 7 + windNorm * 3.8;
        const curlCx = tail.x;
        const curlCy = tail.y - curlR;
        gfx.lineStyle(Math.max(1.2, s.thickness * 0.68), streakColor, baseAlpha * 0.68);
        gfx.beginPath();
        if (windDir > 0) {
          gfx.arc(curlCx, curlCy, curlR, Math.PI * 0.5, Math.PI * 1.85, false);
        } else {
          gfx.arc(curlCx, curlCy, curlR, Math.PI * 0.5, -Math.PI * 0.85, true);
        }
        gfx.strokePath();
      }
    }

    // Draw drifting leaves & sunlit forest pollen
    const pollenColor = isRainy ? 0xd9f2ff : isGolden ? 0xffe88c : 0xfff8d6;
    for (const lf of this.windLeaves) {
      const gfx = lf.layer === 'back' ? this.windBackGfx : this.windFrontGfx;
      if (lf.kind === 'pollen') {
        const twinkle = 0.65 + 0.35 * Math.sin(lf.flutterPhase * 1.4);
        gfx.fillStyle(pollenColor, lf.alpha * twinkle * (isRainy ? 0.55 : 0.92));
        gfx.fillCircle(lf.x, lf.y, lf.size);
        continue;
      }

      // Leaf silhouette with 3D flutter foreshortening
      const cosA = Math.cos(lf.angle);
      const sinA = Math.sin(lf.angle);
      const rx = lf.size * 1.35;
      const ry = Math.max(2.0, lf.size * 0.62 * (0.45 + 0.55 * Math.abs(Math.cos(lf.flutterPhase))));
      const leafColor = isRainy ? 0x458e4a : lf.color;

      const localPts = [
        { x: -rx, y: 0 },
        { x: -rx * 0.35, y: -ry },
        { x: rx * 0.4, y: -ry * 0.78 },
        { x: rx, y: 0 },
        { x: rx * 0.4, y: ry * 0.78 },
        { x: -rx * 0.35, y: ry },
      ];
      const worldPts = localPts.map(
        (p) =>
          new Phaser.Math.Vector2(
            lf.x + p.x * cosA - p.y * sinA,
            lf.y + p.x * sinA + p.y * cosA,
          ),
      );
      gfx.fillStyle(leafColor, lf.alpha);
      gfx.fillPoints(worldPts, true);
      gfx.lineStyle(1.2, 0x1e4a16, lf.alpha * 0.65);
      gfx.strokePoints(worldPts, true, true);

      // Subtle bright leaf midrib highlight
      gfx.lineStyle(1.1, lf.highlight, lf.alpha * 0.7);
      gfx.beginPath();
      gfx.moveTo(lf.x - rx * 0.7 * cosA, lf.y - rx * 0.7 * sinA);
      gfx.lineTo(lf.x + rx * 0.75 * cosA, lf.y + rx * 0.75 * sinA);
      gfx.strokePath();
    }
  }

  private drawGrassTufts(effectiveWind: number): void {
    this.foliageGfx.clear();
    const absWind = Math.abs(effectiveWind);
    const isCalm = absWind < 0.5;
    const windDir = effectiveWind < -0.5 ? -1 : 1;
    const windNorm = isCalm ? 0 : Phaser.Math.Clamp(absWind / 55, 0.14, 1.8);
    const isRainy = this.currentLevel.weather === 'rainy';
    const baseBend = isCalm ? 0 : Phaser.Math.Clamp(effectiveWind * 0.22, -16, 22);
    const waveFreq = isCalm ? 1.1 : 2.6 + windNorm * 2.2;

    for (const tuft of this.grassTufts) {
      const wavePhase = isCalm
        ? this.worldTime * waveFreq + tuft.phase
        : this.worldTime * waveFreq - tuft.x * 0.0085 * windDir + tuft.phase;
      const gustOsc = Math.sin(wavePhase) * (isCalm ? 0.5 : 3.5 + windNorm * 5.5);
      const bladeColor = isRainy ? 0x386e3c : tuft.tint;

      for (let b = 0; b < tuft.blades; b++) {
        const offsetRatio = tuft.blades > 1 ? b / (tuft.blades - 1) - 0.5 : 0;
        const bx = tuft.x + offsetRatio * 10 * tuft.scale;
        const by = tuft.y;
        const bladeH = (13 + (b % 2) * 5) * tuft.scale;
        const lean = (offsetRatio * 6 + baseBend + gustOsc) * tuft.scale;
        const midX = bx + lean * 0.42;
        const midY = by - bladeH * 0.56;
        const tipX = bx + lean;
        const tipY = by - bladeH * (1 - Math.min(0.28, Math.abs(lean) * 0.008));

        this.foliageGfx.lineStyle(2.1 * tuft.scale, bladeColor, 0.72);
        this.foliageGfx.beginPath();
        this.foliageGfx.moveTo(bx, by);
        this.foliageGfx.lineTo(midX, midY);
        this.foliageGfx.lineTo(tipX, tipY);
        this.foliageGfx.strokePath();
      }
    }
  }

  private updateRain(dt: number, effectiveWind: number): void {
    const windVx = effectiveWind * 4.5;
    for (const r of this.rainDrops) {
      r.x += windVx * dt;
      r.y += r.speed * dt;
      if (r.y > GROUND_Y + 20) {
        r.y = -20 - Math.random() * 80;
        r.x = Math.random() * (WORLD_WIDTH + 300) - 100;
      }
      if (r.x < -160) r.x += WORLD_WIDTH + 300;
      if (r.x > WORLD_WIDTH + 160) r.x -= WORLD_WIDTH + 300;
    }
  }

  private drawAimAndTrajectory(effectiveWind: number): void {
    this.trajectoryGfx.clear();

    if (this.screenState !== 'playing') return;

    // Brief overhand throw motion whoosh arc on release
    if (this.throwArcTimer > 0) {
      const a = Math.min(1, this.throwArcTimer / 0.22);
      const cx = PLAYER_X - 4;
      const cy = GROUND_Y - 102;
      this.trajectoryGfx.lineStyle(5 * a, 0xfff8dc, 0.72 * a);
      this.trajectoryGfx.beginPath();
      this.trajectoryGfx.arc(cx, cy, 74, -2.55, -0.55, false);
      this.trajectoryGfx.strokePath();

      this.trajectoryGfx.lineStyle(3 * a, 0xffd25a, 0.55 * a);
      this.trajectoryGfx.beginPath();
      this.trajectoryGfx.arc(cx, cy, 62, -2.35, -0.7, false);
      this.trajectoryGfx.strokePath();
    }

    if (!this.activeStone && this.stonesRemaining > 0) {
      const handPos = this.getHeldStonePosition();
      this.loadedStoneSprite.setPosition(handPos.x, handPos.y);

      if (this.isDragging && this.playerState === 'aiming') {
        const dist = Math.hypot(this.pullX, this.pullY);
        const pullRatio = Math.min(1, dist / MAX_PULL);
        this.playerSprite.setRotation(-pullRatio * 0.085);
        this.playerSprite.setPosition(PLAYER_X - pullRatio * 7, GROUND_Y + 4);
      }
    }

    if (!this.isDragging) return;

    const dist = Math.hypot(this.pullX, this.pullY);
    if (dist < 14) return;

    const pullRatio = Math.min(1, dist / MAX_PULL);
    const handPos = this.getHeldStonePosition();

    // Subtle wind-up power ring around the stone in the throwing hand (no slingshot bands)
    const ringRadius = 19 + pullRatio * 10;
    const ringColor = this.explosiveArmed
      ? 0xff7b1a
      : pullRatio > 0.75
        ? 0xffb703
        : 0xfff7d6;
    this.trajectoryGfx.lineStyle(3, 0x4a2612, 0.55);
    this.trajectoryGfx.strokeCircle(handPos.x, handPos.y, ringRadius + 1.5);
    this.trajectoryGfx.lineStyle(3, ringColor, 0.9);
    this.trajectoryGfx.beginPath();
    this.trajectoryGfx.arc(
      handPos.x,
      handPos.y,
      ringRadius,
      -Math.PI * 0.5,
      -Math.PI * 0.5 + Math.PI * 2 * pullRatio,
      false,
    );
    this.trajectoryGfx.strokePath();

    // Dotted parabolic trajectory preview starting from the hand release point
    const vx0 = -this.pullX * LAUNCH_POWER;
    const vy0 = -this.pullY * LAUNCH_POWER;
    const dotCount = this.currentLevel.weather === 'rainy' ? 10 : 15;
    const stepT = 0.075;

    for (let i = 1; i <= dotCount; i++) {
      const t = i * stepT;
      const px = THROW_ORIGIN_X + vx0 * t + 0.5 * effectiveWind * t * t;
      const py = THROW_ORIGIN_Y + vy0 * t + 0.5 * GRAVITY * t * t;
      if (py > GROUND_Y) break;
      const alpha = Math.max(0.18, 1 - i / (dotCount + 2));
      const radius = Math.max(3.5, 7.5 - i * 0.25);

      this.trajectoryGfx.fillStyle(0x4a2612, alpha * 0.75);
      this.trajectoryGfx.fillCircle(px, py, radius + 2);
      this.trajectoryGfx.fillStyle(this.explosiveArmed ? 0xff9f1c : 0xfff7d6, alpha);
      this.trajectoryGfx.fillCircle(px, py, radius);
    }
  }

  private drawFx(): void {
    this.mangoGlowGfx.clear();
    for (const m of this.mangoes) {
      if (m.state !== 'hanging') continue;
      if (m.healing) {
        const pulse = 1 + Math.sin(this.worldTime * 4.2 + m.phase) * 0.14;
        const gy = m.y + 4;
        this.mangoGlowGfx.fillStyle(0xff4d88, 0.22);
        this.mangoGlowGfx.fillCircle(m.x, gy, 44 * pulse);
        this.mangoGlowGfx.fillStyle(0xff99bb, 0.34);
        this.mangoGlowGfx.fillCircle(m.x, gy, 31 * pulse);
        this.mangoGlowGfx.fillStyle(0xffe0b2, 0.4);
        this.mangoGlowGfx.fillCircle(m.x, gy, 20 * pulse);
      }
    }

    this.nestShieldGfx.clear();
    for (const n of this.nests) {
      if (n.destroyed) continue;
      const cx = n.x;
      const cy = n.y - 6;

      if (n.shielded) {
        const pulse = 1 + Math.sin(this.worldTime * 3.4 + n.phase) * 0.04;
        const r = 52 * pulse;

        // Outer soft energy aura
        this.nestShieldGfx.fillStyle(0x38d9ff, 0.13);
        this.nestShieldGfx.fillCircle(cx, cy, r + 5);

        // Translucent cyan/blue bubble body
        this.nestShieldGfx.fillStyle(0x4de8ff, 0.16);
        this.nestShieldGfx.fillCircle(cx, cy, r);

        // Shimmering outer rim
        this.nestShieldGfx.lineStyle(2.5, 0x6ef2ff, 0.74);
        this.nestShieldGfx.strokeCircle(cx, cy, r);

        // Subtle inner energy ring
        const shimmerAlpha = 0.28 + 0.16 * Math.sin(this.worldTime * 4.8 + n.phase);
        this.nestShieldGfx.lineStyle(1.4, 0xbef8ff, shimmerAlpha);
        this.nestShieldGfx.strokeCircle(cx, cy, r - 4.5);

        // Glossy specular highlight arc (top-left)
        this.nestShieldGfx.lineStyle(3.4, 0xffffff, 0.52);
        this.nestShieldGfx.beginPath();
        this.nestShieldGfx.arc(cx, cy, r - 8.5, -Math.PI * 0.82, -Math.PI * 0.44, false);
        this.nestShieldGfx.strokePath();

        // Secondary specular glint dot
        this.nestShieldGfx.fillStyle(0xffffff, 0.65);
        this.nestShieldGfx.fillCircle(cx - r * 0.42, cy - r * 0.5, 3.8);
      } else if (n.shieldPopTimer > 0) {
        // Expanding shatter ring & broken arcs as the protective bubble pops
        const fade = n.shieldPopTimer / 0.42;
        const prog = 1 - fade;
        const popR = 52 + prog * 38;

        // Brief white-cyan flash at the moment of pop
        if (fade > 0.65) {
          const flashAlpha = ((fade - 0.65) / 0.35) * 0.35;
          this.nestShieldGfx.fillStyle(0xdcfaff, flashAlpha);
          this.nestShieldGfx.fillCircle(cx, cy, 52 + prog * 12);
        }

        // Expanding outer pop ring
        this.nestShieldGfx.lineStyle(3.4 * fade, 0x9ef7ff, fade * 0.9);
        this.nestShieldGfx.strokeCircle(cx, cy, popR);

        // Broken bubble arc fragments flying outward
        const fragmentCount = 6;
        const fragR = 52 + prog * 28;
        this.nestShieldGfx.lineStyle(2.6 * fade, 0xffffff, fade * 0.85);
        for (let i = 0; i < fragmentCount; i++) {
          const baseAng = (i / fragmentCount) * Math.PI * 2 + n.phase;
          const arcSpan = 0.42 * fade;
          this.nestShieldGfx.beginPath();
          this.nestShieldGfx.arc(cx, cy, fragR, baseAng, baseAng + arcSpan, false);
          this.nestShieldGfx.strokePath();
        }
      }
    }

    this.fxGfx.clear();

    // Protective smoke shield ring around player
    if (this.smokeTimer > 0) {
      const pulse = 1 + Math.sin(this.worldTime * 4) * 0.05;
      this.fxGfx.lineStyle(4, 0xeae4ff, 0.55);
      this.fxGfx.strokeCircle(PLAYER_X + 6, GROUND_Y - 82, 82 * pulse);
    }

    // Wind gust visual streaks
    if (this.windGustTimer > 0) {
      const a = Math.min(0.75, this.windGustTimer * 0.6);
      this.fxGfx.lineStyle(4, 0xd8f8ff, a);
      for (let i = 0; i < 8; i++) {
        const y = 170 + i * 62;
        const x = ((this.worldTime * 950 + i * 210) % (WORLD_WIDTH + 240)) - 120;
        this.fxGfx.beginPath();
        this.fxGfx.moveTo(x, y);
        this.fxGfx.lineTo(x + 135, y - 6);
        this.fxGfx.strokePath();
      }
    }

    // Ultimate "Tormenta Tropical" golden storm streaks & falling meteor bolts
    if (this.ultimateTimer > 0) {
      const a = Math.min(0.8, this.ultimateTimer * 0.7);
      this.fxGfx.lineStyle(3.5, 0xffe46b, a * 0.7);
      for (let i = 0; i < 7; i++) {
        const x = ((this.worldTime * 1100 + i * 240) % (WORLD_WIDTH + 280)) - 140;
        const y = 90 + i * 74;
        this.fxGfx.beginPath();
        this.fxGfx.moveTo(x, y);
        this.fxGfx.lineTo(x + 110, y + 68);
        this.fxGfx.strokePath();
      }
    }

    for (const b of this.stormBolts) {
      if (b.delay > 0) continue;
      // Glowing meteor streak tail
      this.fxGfx.lineStyle(12, 0xff8c1a, 0.42);
      this.fxGfx.beginPath();
      this.fxGfx.moveTo(b.x, b.y);
      this.fxGfx.lineTo(b.x - b.vx * 0.085, b.y - b.vy * 0.085);
      this.fxGfx.strokePath();

      this.fxGfx.lineStyle(5, 0xfff5a8, 0.92);
      this.fxGfx.beginPath();
      this.fxGfx.moveTo(b.x, b.y);
      this.fxGfx.lineTo(b.x - b.vx * 0.06, b.y - b.vy * 0.06);
      this.fxGfx.strokePath();

      // Core golden fireball
      this.fxGfx.fillStyle(0xff7b00, 0.55);
      this.fxGfx.fillCircle(b.x, b.y, 20);
      this.fxGfx.fillStyle(0xffe047, 0.95);
      this.fxGfx.fillCircle(b.x, b.y, 12);
      this.fxGfx.fillStyle(0xffffff, 1);
      this.fxGfx.fillCircle(b.x, b.y, 6);
    }

    // Particles
    for (const p of this.particles) {
      const t = 1 - p.life / p.maxLife;
      this.fxGfx.fillStyle(p.color, p.alpha * t);
      this.fxGfx.fillCircle(p.x, p.y, p.size * (0.4 + 0.6 * t));
    }
  }

  private drawRiverEffects(): void {
    this.riverGfx.clear();
    if (!this.bgImage) return;

    const bgLeft = this.bgImage.x - this.bgImage.displayWidth * 0.5;
    const bgTop = this.bgImage.y - this.bgImage.displayHeight * 0.5;
    const bgW = this.bgImage.displayWidth;
    const bgH = this.bgImage.displayHeight;
    const isRainy = this.currentLevel.weather === 'rainy';
    const isGolden = Boolean(this.currentLevel.goldenWave);
    const t = this.worldTime;

    // Subtle horizontal shimmer bands along the distant river's S-curve (in normalized bg UV)
    const shimmers: Array<{ u: number; v: number; len: number; phase: number; speed: number }> = [
      { u: 0.558, v: 0.654, len: 0.015, phase: 0.2, speed: 0.7 },
      { u: 0.562, v: 0.672, len: 0.018, phase: 1.5, speed: 0.85 },
      { u: 0.538, v: 0.688, len: 0.02, phase: 2.8, speed: 0.75 },
      { u: 0.566, v: 0.706, len: 0.025, phase: 0.9, speed: 0.95 },
      { u: 0.584, v: 0.72, len: 0.028, phase: 3.6, speed: 0.8 },
      { u: 0.562, v: 0.73, len: 0.024, phase: 4.9, speed: 0.9 },
      { u: 0.608, v: 0.736, len: 0.026, phase: 2.1, speed: 0.78 },
    ];

    const shimmerColor = isGolden ? 0xfff0b8 : isRainy ? 0xb4d3e0 : 0xe4f7ff;
    const shimmerMaxAlpha = isRainy ? 0.14 : isGolden ? 0.28 : 0.24;

    for (const s of shimmers) {
      const wave = 0.5 + 0.5 * Math.sin(t * s.speed * 1.7 + s.phase);
      const driftU = Math.sin(t * s.speed * 0.55 + s.phase) * 0.004;
      const cx = bgLeft + (s.u + driftU) * bgW;
      const cy = bgTop + s.v * bgH;
      const halfLen = s.len * bgW * (0.65 + 0.35 * wave) * 0.5;
      const alpha = shimmerMaxAlpha * (0.25 + 0.75 * wave);
      this.riverGfx.lineStyle(isRainy ? 1.2 : 1.6, shimmerColor, alpha);
      this.riverGfx.beginPath();
      this.riverGfx.moveTo(cx - halfLen, cy);
      this.riverGfx.lineTo(cx + halfLen, cy);
      this.riverGfx.strokePath();
    }

    // Rainy weather: subtle concentric raindrop ripples on the river surface
    if (isRainy) {
      const ripples: Array<{ u: number; v: number; period: number; offset: number; scale: number }> = [
        { u: 0.555, v: 0.665, period: 1.5, offset: 0.0, scale: 0.65 },
        { u: 0.535, v: 0.692, period: 1.7, offset: 0.45, scale: 0.8 },
        { u: 0.576, v: 0.714, period: 1.4, offset: 0.85, scale: 0.95 },
        { u: 0.612, v: 0.732, period: 1.6, offset: 1.15, scale: 1.05 },
        { u: 0.558, v: 0.736, period: 1.8, offset: 0.25, scale: 1.0 },
      ];
      const rippleColor = isGolden ? 0xedd8a4 : 0xc6e2ee;
      for (const r of ripples) {
        const prog = ((t + r.offset) % r.period) / r.period;
        const rx = (2.5 + prog * 11) * r.scale;
        const ry = rx * 0.32;
        const alpha = (1 - prog) * 0.28;
        if (alpha <= 0.02) continue;
        const cx = bgLeft + r.u * bgW;
        const cy = bgTop + r.v * bgH;
        this.riverGfx.lineStyle(1.1, rippleColor, alpha);
        this.riverGfx.strokeEllipse(cx, cy, rx * 2, ry * 2);
      }
    }
  }

  private drawWeather(effectiveWind: number): void {
    this.weatherGfx.clear();
    if (this.currentLevel.weather !== 'rainy') return;

    const windVx = effectiveWind * 4.5;
    this.weatherGfx.lineStyle(2, 0xc9f0ff, 0.48);
    for (const r of this.rainDrops) {
      const slantX = windVx * (r.len / r.speed);
      this.weatherGfx.beginPath();
      this.weatherGfx.moveTo(r.x, r.y);
      this.weatherGfx.lineTo(r.x + slantX, r.y + r.len);
      this.weatherGfx.strokePath();
    }
  }

  public getStateSnapshot(): GameStateSnapshot {
    const mangoesTotal = this.mangoes.length;
    const mangoesKnocked = this.mangoes.filter((m) => m.state !== 'hanging').length;
    const mangoesRemaining = Math.max(0, mangoesTotal - mangoesKnocked);
    const nestsTotal = this.nests.length;
    const nestsDestroyed = this.nests.filter((n) => n.destroyed).length;
    const nestsRemaining = Math.max(0, nestsTotal - nestsDestroyed);
    return {
      screen: this.screenState,
      score: mangoesKnocked,
      lives: this.lives,
      maxLives: MAX_LIVES,
      levelId: this.currentLevel.id,
      levelName: this.currentLevel.name,
      maxLevelReached: getSave().maxLevelReached,
      weather: this.currentLevel.weather,
      windAccel: this.currentLevel.weather === 'sunny' ? 0 : this.currentLevel.windAccel,
      isGoldenWave: Boolean(this.currentLevel.goldenWave),
      mangoesKnocked,
      mangoesRemaining,
      mangoesTotal,
      nestsDestroyed,
      nestsRemaining,
      nestsTotal,
      runMangoesKnocked: this.runMangoesKnocked,
      runNestsDestroyed: this.runNestsDestroyed,
      activeWasps: this.wasps.length,
      stonesRemaining: this.stonesRemaining,
      powerUps: { ...this.powerUps },
      explosiveArmed: this.explosiveArmed,
      smokeActive: this.smokeTimer > 0,
      smokeRemaining: Math.ceil(this.smokeTimer),
      windGustActive: this.windGustTimer > 0,
      ultimateActive: this.ultimateTimer > 0 || this.stormBolts.length > 0,
      portraitState: this.getPortraitState(),
      player: {
        x: PLAYER_X,
        y: GROUND_Y,
        state: this.playerState,
      },
    };
  }

  public getNestPositions(): Array<{ x: number; y: number; shielded: boolean }> {
    return this.nests
      .filter((n) => !n.destroyed)
      .map((n) => ({ x: n.x, y: n.y, shielded: n.shielded }));
  }

  public getMangoPositions(): Array<{
    x: number;
    y: number;
    golden: boolean;
    healing: boolean;
    iron: boolean;
    state: string;
  }> {
    return this.mangoes.map((m) => ({
      x: m.x,
      y: m.y,
      golden: m.golden,
      healing: m.healing,
      iron: m.iron,
      state: m.state,
    }));
  }

  public setLives(lives: number): void {
    this.lives = Math.max(1, Math.min(MAX_LIVES, Math.floor(lives)));
    void setCurrentRunProgress(
      this.currentLevel.id,
      this.lives,
      this.runMangoesKnocked,
      this.runNestsDestroyed,
    );
    this.emitState();
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
  }

  private emitState(): void {
    this.callbacks?.onStateChange(this.currentLevel, this.getStateSnapshot());
  }
}
