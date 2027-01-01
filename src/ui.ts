import {
  addRankingEntry,
  getLastSavedRankingId,
  getRanking,
  getSave,
  sanitizePlayerName,
} from './storage';
import { isMuted, playSfx, toggleMute, unlockAndStartBgm } from './audio';
import type {
  GameStateSnapshot,
  LevelConfig,
  LevelResult,
  PortraitState,
  PowerUpType,
} from './types';

const PORTRAIT_ASSETS: Record<PortraitState, string> = {
  normal: 'assets/ui/portrait_normal.png',
  stung: 'assets/ui/portrait_stung.png',
  victory: 'assets/ui/portrait_victory.png',
};

const PORTRAIT_ALTS: Record<PortraitState, string> = {
  normal: 'Recolector listo para lanzar',
  stung: '¡Recolector picado por avispas!',
  victory: '¡Recolector celebrando la victoria!',
};

export interface UICallbacks {
  onPlay: () => void;
  onNewRun: () => void;
  onRetry: () => void;
  onNextLevel: () => void;
  onMenu: () => void;
  onUsePowerUp: (type: PowerUpType) => void;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export class GameUI {
  private titleScreen = document.getElementById('title-screen')!;
  private uiRoot = document.getElementById('ui-root')!;
  private modalResult = document.getElementById('modal-result')!;
  private resultCard = document.getElementById('result-card')!;
  private modalRanking = document.getElementById('modal-ranking')!;

  private btnPlay = document.getElementById('btn-play') as HTMLButtonElement;
  private btnNewRun = document.getElementById('btn-new-run') as HTMLButtonElement;
  private btnTitleRanking = document.getElementById('btn-title-ranking') as HTMLButtonElement;
  private devCreditLink = document.getElementById('dev-credit-link') as HTMLAnchorElement | null;
  private btnMenu = document.getElementById('btn-menu') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnNextLevel = document.getElementById('btn-next-level') as HTMLButtonElement;
  private btnRestartRun = document.getElementById('btn-restart-run') as HTMLButtonElement;
  private btnReplay = document.getElementById('btn-replay') as HTMLButtonElement;
  private btnResultRanking = document.getElementById('btn-result-ranking') as HTMLButtonElement;
  private btnResultMenu = document.getElementById('btn-result-menu') as HTMLButtonElement;
  private btnRankingClose = document.getElementById('btn-ranking-close') as HTMLButtonElement;

  private hudLevelName = document.getElementById('hud-level-name')!;
  private hudLivesCard = document.getElementById('hud-lives-card')!;
  private hudPortrait = document.getElementById('hud-portrait') as HTMLImageElement;
  private hudLives = document.getElementById('hud-lives')!;
  private hudWindPill = document.getElementById('hud-wind-pill')!;
  private hudWind = document.getElementById('hud-wind')!;
  private hudMangoes = document.getElementById('hud-mangoes')!;
  private hudMangoTray = document.getElementById('hud-mango-tray')!;
  private hudMangoIcons = document.getElementById('hud-mango-icons')!;
  private hudStones = document.getElementById('hud-stones')!;
  private hudStoneIcons = document.getElementById('hud-stone-icons')!;
  private hudAmmoTray = document.getElementById('hud-ammo-tray')!;

  private puExplosiveBtn = document.getElementById('pu-explosive') as HTMLButtonElement;
  private puWindBtn = document.getElementById('pu-wind') as HTMLButtonElement;
  private puSmokeBtn = document.getElementById('pu-smoke') as HTMLButtonElement;
  private puUltimateBtn = document.getElementById('pu-ultimate') as HTMLButtonElement;
  private puExplosiveCount = document.getElementById('pu-explosive-count')!;
  private puWindCount = document.getElementById('pu-wind-count')!;
  private puSmokeCount = document.getElementById('pu-smoke-count')!;
  private puUltimateCount = document.getElementById('pu-ultimate-count')!;
  private puSmokeTimer = document.getElementById('pu-smoke-timer')!;

  private resultTitle = document.getElementById('result-title')!;
  private resultStars = document.getElementById('result-stars')!;
  private resultLives = document.getElementById('result-lives')!;
  private resultSubtitle = document.getElementById('result-subtitle')!;
  private resultBreakdown = document.getElementById('result-breakdown')!;

  private gameoverPanel = document.getElementById('gameover-panel')!;
  private goTotalMangoes = document.getElementById('go-total-mangoes')!;
  private goTotalNests = document.getElementById('go-total-nests')!;
  private goLevelReached = document.getElementById('go-level-reached')!;
  private goLivesChip = document.getElementById('go-lives-chip')!;
  private goPlayerNameInput = document.getElementById('go-player-name') as HTMLInputElement;
  private btnSaveRanking = document.getElementById('btn-save-ranking') as HTMLButtonElement;
  private goSaveStatus = document.getElementById('go-save-status')!;

  private rankingTbody = document.getElementById('ranking-tbody')!;

  private callbacks: UICallbacks;
  private lastLivesShown: number | null = null;
  private lastPortraitState: PortraitState | null = null;
  private lastStoneRenderKey = '';
  private lastMangoRenderKey = '';
  private lastMangoesKnocked = 0;
  private lastMangoLevelId: number | null = null;
  private currentGameOverResult: LevelResult | null = null;
  private currentRunSaved = false;
  private highlightedRankingId: string | null = null;

  constructor(callbacks: UICallbacks) {
    this.callbacks = callbacks;
    this.preloadPortraits();
    this.renderStoneIcons(6, 6, false);
    this.renderMangoIcons(0, 4, 1);
    this.bindEvents();
    this.syncMuteButton();
    this.refreshTitleStats();
  }

  private preloadPortraits(): void {
    for (const src of Object.values(PORTRAIT_ASSETS)) {
      const img = new Image();
      img.src = src;
    }
  }

  private renderHeartsHtml(lives: number, maxLives: number): string {
    let html = '';
    for (let i = 0; i < maxLives; i++) {
      const lost = i >= lives;
      html += `<span class="heart-icon${lost ? ' lost' : ''}">♥</span>`;
    }
    return html;
  }

  private renderStoneIcons(
    stonesRemaining: number,
    stonesTotal: number,
    explosiveArmed: boolean,
  ): void {
    const totalSlots = Math.max(1, Math.min(6, stonesTotal));
    const remaining = Math.min(Math.max(0, stonesRemaining), totalSlots);
    const key = `${remaining}/${totalSlots}:${explosiveArmed ? 1 : 0}`;
    if (key === this.lastStoneRenderKey) return;
    this.lastStoneRenderKey = key;

    let html = '';
    for (let i = 0; i < totalSlots; i++) {
      const isSpent = i >= remaining;
      const isArmedSlot = !isSpent && i === 0 && explosiveArmed;
      const classes = [
        'ammo-stone-icon',
        isSpent ? 'spent' : '',
        isArmedSlot ? 'explosive-loaded' : '',
      ]
        .filter(Boolean)
        .join(' ');
      html += `<span class="${classes}" aria-hidden="true"></span>`;
    }
    this.hudStoneIcons.innerHTML = html;
  }

  private renderMangoIcons(
    mangoesKnocked: number,
    mangoesTotal: number,
    levelId: number,
  ): void {
    const totalSlots = Math.max(1, mangoesTotal);
    const knocked = Math.min(Math.max(0, mangoesKnocked), totalSlots);
    const key = `${levelId}:${knocked}/${totalSlots}`;
    if (key === this.lastMangoRenderKey) return;

    const prevKnocked = this.lastMangoLevelId === levelId ? this.lastMangoesKnocked : 0;
    this.lastMangoRenderKey = key;
    this.lastMangoesKnocked = knocked;
    this.lastMangoLevelId = levelId;

    this.hudMangoTray.classList.toggle('dense', totalSlots >= 9);
    this.hudMangoTray.classList.toggle('complete', knocked >= totalSlots && totalSlots > 0);

    let html = '';
    for (let i = 0; i < totalSlots; i++) {
      const isCollected = i < knocked;
      const isNewlyCollected = isCollected && i >= prevKnocked && prevKnocked < knocked;
      const classes = [
        'mango-slot-icon',
        isCollected ? 'collected' : '',
        isNewlyCollected ? 'just-collected' : '',
      ]
        .filter(Boolean)
        .join(' ');
      html += `<span class="${classes}" aria-hidden="true"></span>`;
    }
    this.hudMangoIcons.innerHTML = html;
  }

  private bindEvents(): void {
    const startFromTitle = () => {
      if (this.titleScreen.classList.contains('hidden')) return;
      if (!this.modalRanking.classList.contains('hidden')) return;
      unlockAndStartBgm();
      playSfx('click');
      this.hideAllModals();
      this.callbacks.onPlay();
    };

    this.btnPlay.addEventListener('click', (e) => {
      e.stopPropagation();
      startFromTitle();
    });

    this.titleScreen.addEventListener('click', (e) => {
      const target = e.target as HTMLElement | null;
      if (
        target?.closest('#btn-new-run') ||
        target?.closest('#btn-title-ranking') ||
        target?.closest('#dev-credit-link')
      ) {
        return;
      }
      startFromTitle();
    });

    this.btnTitleRanking.addEventListener('click', (e) => {
      e.stopPropagation();
      unlockAndStartBgm();
      playSfx('click');
      this.openRankingModal();
    });

    if (this.devCreditLink) {
      this.devCreditLink.addEventListener('click', (e) => {
        e.stopPropagation();
        playSfx('click');
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
          return;
        }
        e.preventDefault();
        const url =
          this.devCreditLink?.href || 'https://www.facebook.com/profile.php?id=61575230444319';
        const opened = window.open(url, '_blank', 'noopener,noreferrer');
        if (opened) {
          opened.opener = null;
        }
      });
    }

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !this.modalRanking.classList.contains('hidden')) {
        e.preventDefault();
        playSfx('click');
        this.closeRankingModal();
        return;
      }

      const activeTag = (document.activeElement as HTMLElement | null)?.tagName;
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'A') return;

      if (
        !this.titleScreen.classList.contains('hidden') &&
        this.modalRanking.classList.contains('hidden') &&
        (e.key === 'Enter' || e.key === ' ')
      ) {
        e.preventDefault();
        startFromTitle();
      }
    });

    this.btnNewRun.addEventListener('click', (e) => {
      e.stopPropagation();
      unlockAndStartBgm();
      playSfx('click');
      this.hideAllModals();
      this.callbacks.onNewRun();
    });

    this.btnMenu.addEventListener('click', () => {
      playSfx('click');
      this.callbacks.onMenu();
    });

    this.btnMute.addEventListener('click', () => {
      unlockAndStartBgm();
      toggleMute();
      this.syncMuteButton();
      if (!isMuted()) playSfx('click');
    });

    this.btnNextLevel.addEventListener('click', () => {
      playSfx('click');
      this.modalResult.classList.add('hidden');
      this.callbacks.onNextLevel();
    });

    this.btnRestartRun.addEventListener('click', () => {
      playSfx('click');
      this.hideAllModals();
      this.callbacks.onNewRun();
    });

    this.btnReplay.addEventListener('click', () => {
      playSfx('click');
      this.modalResult.classList.add('hidden');
      this.callbacks.onRetry();
    });

    this.btnResultRanking.addEventListener('click', () => {
      playSfx('click');
      this.openRankingModal();
    });

    this.btnResultMenu.addEventListener('click', () => {
      playSfx('click');
      this.hideAllModals();
      this.callbacks.onMenu();
    });

    this.btnSaveRanking.addEventListener('click', () => {
      void this.handleSaveRanking();
    });

    this.goPlayerNameInput.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') {
        e.preventDefault();
        void this.handleSaveRanking();
      }
    });

    this.goPlayerNameInput.addEventListener('input', () => {
      const val = this.goPlayerNameInput.value;
      if (val.length > 12) {
        this.goPlayerNameInput.value = val.slice(0, 12);
      }
      if (this.goSaveStatus.classList.contains('error')) {
        this.goSaveStatus.textContent = '';
        this.goSaveStatus.classList.remove('error');
      }
    });

    this.btnRankingClose.addEventListener('click', () => {
      playSfx('click');
      this.closeRankingModal();
    });

    this.modalRanking.addEventListener('click', (e) => {
      if (e.target === this.modalRanking) {
        playSfx('click');
        this.closeRankingModal();
      }
    });

    this.puExplosiveBtn.addEventListener('click', () => {
      unlockAndStartBgm();
      this.callbacks.onUsePowerUp('explosive');
    });
    this.puWindBtn.addEventListener('click', () => {
      unlockAndStartBgm();
      this.callbacks.onUsePowerUp('wind');
    });
    this.puSmokeBtn.addEventListener('click', () => {
      unlockAndStartBgm();
      this.callbacks.onUsePowerUp('smoke');
    });
    this.puUltimateBtn.addEventListener('click', () => {
      unlockAndStartBgm();
      this.callbacks.onUsePowerUp('ultimate');
    });
  }

  private async handleSaveRanking(): Promise<void> {
    if (!this.currentGameOverResult || this.currentRunSaved) return;

    const sanitized = sanitizePlayerName(this.goPlayerNameInput.value);
    if (!sanitized) {
      playSfx('click', { rate: 0.72 });
      this.goSaveStatus.textContent = 'Escribe tu nombre (máx. 12 letras).';
      this.goSaveStatus.classList.remove('success');
      this.goSaveStatus.classList.add('error');
      this.goPlayerNameInput.focus();
      return;
    }

    this.goPlayerNameInput.value = sanitized;
    this.btnSaveRanking.disabled = true;
    this.goPlayerNameInput.disabled = true;

    const { entry, rank } = await addRankingEntry(
      sanitized,
      this.currentGameOverResult.totalRunMangoes,
      this.currentGameOverResult.totalRunNests,
      this.currentGameOverResult.levelId,
    );

    this.currentRunSaved = true;
    this.highlightedRankingId = entry.id;
    this.btnSaveRanking.textContent = '✓ Guardado';
    this.btnSaveRanking.classList.add('saved');
    this.goSaveStatus.textContent = `¡Registrado en el puesto #${rank} del Ranking Mundial!`;
    this.goSaveStatus.classList.remove('error');
    this.goSaveStatus.classList.add('success');
    playSfx('star', { volume: 0.75 });
  }

  public openRankingModal(): void {
    const entries = getRanking();
    const highlightId = this.highlightedRankingId ?? getLastSavedRankingId();

    const rowsHtml = entries
      .map((entry, idx) => {
        const pos = idx + 1;
        const isCurrent = Boolean(highlightId && entry.id === highlightId);
        const medal =
          pos === 1 ? '🥇' : pos === 2 ? '🥈' : pos === 3 ? '🥉' : `#${pos}`;
        const rankClass =
          pos === 1 ? 'top-1' : pos === 2 ? 'top-2' : pos === 3 ? 'top-3' : '';
        const rowClass = [rankClass, isCurrent ? 'is-current' : ''].filter(Boolean).join(' ');
        const youBadge = isCurrent ? '<span class="ranking-you-badge">TÚ</span>' : '';

        return `<tr class="${rowClass}" data-entry-id="${escapeHtml(entry.id)}">
          <td class="col-pos"><span class="rank-pill">${medal}</span></td>
          <td class="col-name"><span class="rank-name-text">${escapeHtml(entry.name)}</span>${youBadge}</td>
          <td class="col-num col-mangoes">${entry.mangoes}</td>
          <td class="col-num col-nests">${entry.nests}</td>
          <td class="col-num col-level">Nv. ${entry.level}</td>
        </tr>`;
      })
      .join('');

    this.rankingTbody.innerHTML = rowsHtml;
    this.modalRanking.classList.remove('hidden');

    if (highlightId) {
      const currentRow = this.rankingTbody.querySelector('tr.is-current');
      if (currentRow && typeof currentRow.scrollIntoView === 'function') {
        currentRow.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
    }
  }

  public closeRankingModal(): void {
    this.modalRanking.classList.add('hidden');
  }

  public syncMuteButton(): void {
    this.btnMute.textContent = isMuted() ? 'Silencio' : 'Sonido';
  }

  public refreshTitleStats(): void {
    const save = getSave();
    if (save.currentRunLevel > 1) {
      this.btnPlay.textContent = `Continuar (Nv. ${save.currentRunLevel})`;
      this.btnNewRun.classList.remove('hidden');
    } else {
      this.btnPlay.textContent = '¡Jugar!';
      this.btnNewRun.classList.add('hidden');
    }
  }

  public showTitle(): void {
    this.refreshTitleStats();
    this.titleScreen.classList.remove('hidden');
    this.uiRoot.classList.add('hidden');
    this.modalResult.classList.add('hidden');
    this.modalRanking.classList.add('hidden');
  }

  public showGameplay(): void {
    this.titleScreen.classList.add('hidden');
    this.uiRoot.classList.remove('hidden');
    this.modalResult.classList.add('hidden');
    this.modalRanking.classList.add('hidden');
  }

  public hideAllModals(): void {
    this.modalResult.classList.add('hidden');
    this.modalRanking.classList.add('hidden');
  }

  public isModalOpen(): boolean {
    return (
      !this.titleScreen.classList.contains('hidden') ||
      !this.modalResult.classList.contains('hidden') ||
      !this.modalRanking.classList.contains('hidden')
    );
  }

  public updateHud(level: LevelConfig, state: GameStateSnapshot): void {
    this.hudLevelName.textContent = `Nivel ${level.id}`;

    this.hudLives.innerHTML = this.renderHeartsHtml(state.lives, state.maxLives);
    if (this.lastLivesShown !== null && state.lives < this.lastLivesShown) {
      this.hudLivesCard.classList.remove('hurt', 'healed');
      void this.hudLivesCard.offsetWidth;
      this.hudLivesCard.classList.add('hurt');
    } else if (this.lastLivesShown !== null && state.lives > this.lastLivesShown) {
      this.hudLivesCard.classList.remove('hurt', 'healed');
      void this.hudLivesCard.offsetWidth;
      this.hudLivesCard.classList.add('healed');
    }
    this.lastLivesShown = state.lives;

    if (this.lastPortraitState !== state.portraitState) {
      this.lastPortraitState = state.portraitState;
      this.hudPortrait.src = PORTRAIT_ASSETS[state.portraitState];
      this.hudPortrait.alt = PORTRAIT_ALTS[state.portraitState];
      this.hudLivesCard.dataset.mood = state.portraitState;
      this.hudLivesCard.classList.remove('mood-pop');
      void this.hudLivesCard.offsetWidth;
      this.hudLivesCard.classList.add('mood-pop');
    }

    const baseWind = level.weather === 'sunny' ? 0 : level.windAccel;
    const isGust = state.windGustActive;
    const effectiveWind = isGust ? 220 : baseWind;
    const absWind = Math.abs(effectiveWind);
    const isCalm = !isGust && absWind < 0.5;

    let windState: 'calm' | 'light' | 'medium' | 'strong' | 'gust' = 'calm';
    let windDir: 'none' | 'left' | 'right' = 'none';
    let windLabel = 'Sin viento';
    let ariaWind = 'Sin viento';

    if (isGust) {
      windState = 'gust';
      windDir = 'right';
      windLabel = 'Ráfaga';
      ariaWind = 'Ráfaga de viento hacia la derecha';
    } else if (!isCalm) {
      windDir = effectiveWind > 0 ? 'right' : 'left';
      const dirWord = windDir === 'right' ? 'la derecha' : 'la izquierda';

      if (absWind < 22) {
        windState = 'light';
        windLabel = 'Suave';
      } else if (absWind < 34) {
        windState = 'medium';
        windLabel = 'Moderado';
      } else {
        windState = 'strong';
        windLabel = 'Fuerte';
      }
      ariaWind = `Viento ${windLabel.toLowerCase()} hacia ${dirWord}`;
    }

    this.hudWindPill.dataset.windState = windState;
    this.hudWindPill.dataset.windDir = windDir;
    this.hudWindPill.setAttribute('aria-label', ariaWind);
    this.hudWindPill.title = ariaWind;
    this.hudWind.textContent = windLabel;

    const knocked = state.mangoesKnocked;
    this.hudMangoes.textContent = `${knocked}/${state.mangoesTotal}`;
    this.renderMangoIcons(knocked, state.mangoesTotal, level.id);

    // Bottom-center stone ammo bar
    this.hudStones.textContent = `x${state.stonesRemaining}`;
    this.hudAmmoTray.classList.toggle('low', state.stonesRemaining === 1);
    this.hudAmmoTray.classList.toggle('empty', state.stonesRemaining <= 0);
    this.hudAmmoTray.classList.toggle('explosive-armed', state.explosiveArmed);
    this.renderStoneIcons(state.stonesRemaining, level.stones, state.explosiveArmed);

    // Bottom-center MOBA/Dota 2-style ability slots (Q, W, E, R)
    this.puExplosiveCount.textContent = String(state.powerUps.explosive);
    this.puWindCount.textContent = String(state.powerUps.wind);
    this.puSmokeCount.textContent = String(state.powerUps.smoke);
    this.puUltimateCount.textContent = String(state.powerUps.ultimate);

    this.puExplosiveBtn.disabled =
      (state.powerUps.explosive <= 0 || state.stonesRemaining <= 0) && !state.explosiveArmed;
    this.puExplosiveBtn.classList.toggle('active', state.explosiveArmed);

    this.puWindBtn.disabled = state.powerUps.wind <= 0 && !state.windGustActive;
    this.puWindBtn.classList.toggle('active', state.windGustActive);

    this.puSmokeBtn.disabled = state.powerUps.smoke <= 0 && !state.smokeActive;
    this.puSmokeBtn.classList.toggle('active', state.smokeActive);
    if (state.smokeActive && state.smokeRemaining > 0) {
      this.puSmokeTimer.textContent = `${state.smokeRemaining}s`;
      this.puSmokeTimer.classList.remove('hidden');
    } else {
      this.puSmokeTimer.textContent = '';
      this.puSmokeTimer.classList.add('hidden');
    }

    this.puUltimateBtn.disabled = state.powerUps.ultimate <= 0 && !state.ultimateActive;
    this.puUltimateBtn.classList.toggle('active', state.ultimateActive);
  }

  public showResult(result: LevelResult): void {
    this.resultTitle.classList.toggle('gameover', result.isGameOver);
    this.resultCard.classList.toggle('gameover-card', result.isGameOver);

    if (result.isGameOver) {
      this.currentGameOverResult = result;
      this.currentRunSaved = false;

      this.resultTitle.textContent = '¡FIN DE LA PARTIDA!';
      this.resultSubtitle.textContent =
        result.lossReason === 'wasp_sting'
          ? '¡Las avispas te picaron y te quedaste sin vidas!'
          : 'Te quedaste sin piedras y perdiste tu última vida.';

      this.resultStars.classList.add('hidden');
      this.resultLives.classList.add('hidden');
      this.resultBreakdown.classList.add('hidden');
      this.gameoverPanel.classList.remove('hidden');

      this.goTotalMangoes.textContent = String(result.totalRunMangoes);
      this.goTotalNests.textContent = String(result.totalRunNests);
      this.goLevelReached.textContent = `Nivel ${result.levelId}`;
      this.goLivesChip.innerHTML = `<span class="hearts-row">${this.renderHeartsHtml(0, result.maxLives)}</span><span>0 vidas</span>`;

      this.goPlayerNameInput.value = '';
      this.goPlayerNameInput.disabled = false;
      this.btnSaveRanking.disabled = false;
      this.btnSaveRanking.textContent = 'Guardar';
      this.btnSaveRanking.classList.remove('saved');
      this.goSaveStatus.textContent = '';
      this.goSaveStatus.classList.remove('error', 'success');

      this.btnNextLevel.classList.add('hidden');
      this.btnReplay.classList.add('hidden');
      this.btnRestartRun.classList.remove('hidden');
      this.btnRestartRun.textContent = 'Jugar de nuevo';
      this.btnResultRanking.classList.remove('hidden');
      this.btnResultMenu.textContent = 'Menú';

      this.modalResult.classList.remove('hidden');
      return;
    }

    this.currentGameOverResult = null;
    this.gameoverPanel.classList.add('hidden');
    this.resultBreakdown.classList.remove('hidden');

    if (result.won) {
      this.resultTitle.textContent = `¡Nivel ${result.levelId} Completado!`;
      this.resultSubtitle.textContent =
        result.stars === 3
          ? '¡Puntería perfecta! Prepárate para un reto mayor.'
          : result.stars === 2
            ? '¡Muy buen tiro! Intenta ahorrar más piedras para 3★.'
            : '¡Lo lograste! Afina tu arco para conseguir más estrellas.';
      this.resultStars.innerHTML = [1, 2, 3]
        .map((n) => `<span class="${n <= result.stars ? 'lit' : ''}">★</span>`)
        .join('');
      this.resultStars.classList.remove('hidden');
      this.resultLives.classList.add('hidden');
    } else {
      this.resultTitle.textContent = `¡Sin Piedras! (Nivel ${result.levelId})`;
      this.resultSubtitle.textContent = `Faltaron ${result.mangoesRemaining} ${
        result.mangoesRemaining === 1 ? 'mango' : 'mangos'
      } por derribar. Perdiste 1 vida.`;
      this.resultStars.classList.add('hidden');
      const livesLabel =
        result.livesRemaining === 1
          ? '¡Te queda 1 vida!'
          : `Te quedan ${result.livesRemaining} vidas`;
      this.resultLives.innerHTML = `<span class="hearts-row">${this.renderHeartsHtml(result.livesRemaining, result.maxLives)}</span><span>${livesLabel}</span>`;
      this.resultLives.classList.remove('hidden');
    }

    const nestsSummary =
      result.nestsTotal > 0 ? `${result.nestsDestroyed} / ${result.nestsTotal}` : '0';

    const rows: string[] = [
      `<div class="score-row"><span>Mangos derribados</span><span>${result.mangoesKnocked} / ${result.mangoesTotal}</span></div>`,
      `<div class="score-row"><span>Nidos destruidos</span><span>${nestsSummary}</span></div>`,
    ];
    this.resultBreakdown.innerHTML = rows.join('');

    this.btnNextLevel.textContent = `Nivel ${result.levelId + 1} →`;
    this.btnNextLevel.classList.toggle('hidden', !result.won);
    this.btnRestartRun.classList.add('hidden');
    this.btnResultRanking.classList.add('hidden');
    this.btnReplay.classList.remove('hidden');
    this.btnReplay.textContent = result.won ? 'Repetir' : 'Reintentar';
    this.btnResultMenu.textContent = 'Inicio';

    this.modalResult.classList.remove('hidden');
  }
}
