import Phaser from 'phaser';
import { GameScene } from './scenes/GameScene';
import { GameUI } from './ui';
import { initAudio } from './audio';
import { hydrateRanking, hydrateSave } from './storage';
import { getViewportMetrics, initViewportManager } from './viewport';
import type { GameHandle, PowerUpType } from './types';

async function bootstrap(): Promise<void> {
  // Wait for custom OFL fonts, saved progress, and ranking before booting
  await Promise.all([
    document.fonts?.ready?.catch(() => undefined),
    hydrateSave(),
    hydrateRanking(),
    initAudio(),
  ]);

  let phaserGame: Phaser.Game | null = null;
  const initialViewport = initViewportManager((metrics) => {
    if (phaserGame && phaserGame.isBooted) {
      const targetZoom = 1 / metrics.dpr;
      if (Math.abs(phaserGame.scale.zoom - targetZoom) > 0.001) {
        phaserGame.scale.setZoom(targetZoom);
      }
      phaserGame.scale.resize(metrics.renderWidth, metrics.renderHeight);
      phaserGame.scale.updateBounds();
    }
  });

  const gameScene = new GameScene();

  const ui = new GameUI({
    onPlay: () => {
      ui.showGameplay();
      gameScene.startGameFromTitle();
    },
    onNewRun: () => {
      ui.showGameplay();
      gameScene.startNewRun();
    },
    onRetry: () => {
      ui.showGameplay();
      gameScene.retryCurrentLevel();
    },
    onNextLevel: () => {
      ui.showGameplay();
      gameScene.startNextLevel();
    },
    onMenu: () => {
      gameScene.returnToTitle();
      ui.showTitle();
    },
    onUsePowerUp: (type: PowerUpType) => {
      gameScene.usePowerUp(type);
    },
  });

  gameScene.setCallbacks({
    onStateChange: (level, snapshot) => {
      ui.updateHud(level, snapshot);
      if (window.game) {
        window.game.state = snapshot;
      }
    },
    onLevelEnd: (result) => {
      ui.showResult(result);
    },
  });

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: initialViewport.renderWidth,
    height: initialViewport.renderHeight,
    backgroundColor: '#234d20',
    scale: {
      mode: Phaser.Scale.NONE,
      autoCenter: Phaser.Scale.NO_CENTER,
      zoom: 1 / initialViewport.dpr,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [gameScene],
  };

  phaserGame = new Phaser.Game(config);

  // Handle WebGL context loss gracefully and sync final viewport metrics after boot
  phaserGame.events.once('ready', () => {
    const canvas = phaserGame?.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
    if (phaserGame) {
      const latest = getViewportMetrics();
      const targetZoom = 1 / latest.dpr;
      if (Math.abs(phaserGame.scale.zoom - targetZoom) > 0.001) {
        phaserGame.scale.setZoom(targetZoom);
      }
      if (
        phaserGame.scale.width !== latest.renderWidth ||
        phaserGame.scale.height !== latest.renderHeight
      ) {
        phaserGame.scale.resize(latest.renderWidth, latest.renderHeight);
      }
      phaserGame.scale.updateBounds();
    }
  });

  const handle: GameHandle = {
    get state() {
      return gameScene.getStateSnapshot();
    },
    set state(_v) {
      // Getter always returns live snapshot
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        gameScene.stepSimulation(dt);
      }
    },
    pause() {
      gameScene.setPaused(true);
    },
    resume() {
      gameScene.setPaused(false);
    },
    startLevel(levelId: number) {
      ui.showGameplay();
      gameScene.loadLevel(levelId, 'playing', false);
    },
    fireShot(vx: number, vy: number) {
      return gameScene.fireShot(vx, vy);
    },
    usePowerUp(type: PowerUpType) {
      return gameScene.usePowerUp(type);
    },
    getNestPositions() {
      return gameScene.getNestPositions();
    },
    getMangoPositions() {
      return gameScene.getMangoPositions();
    },
    setLives(lives: number) {
      gameScene.setLives(lives);
    },
    getViewport() {
      return getViewportMetrics();
    },
  };

  window.game = handle;
}

void bootstrap();
