import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { MAX_LIVES, type RankingEntry, type SaveData } from './types';

const SAVE_KEY = 'tiro_al_mango_save_v2';
const RANKING_KEY = 'macamango_ranking_v1';
const RANKING_API_URL = '/api/ranking';
const MAX_RANKING_ENTRIES = 50;

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 2,
  maxLevelReached: 1,
  maxLevelCleared: 0,
  bestScore: 0,
  bestRunScore: 0,
  totalStars: 0,
  currentRunLevel: 1,
  currentRunScore: 0,
  currentRunLives: MAX_LIVES,
  currentRunMangoes: 0,
  currentRunNests: 0,
};

const SEED_RANKING: RankingEntry[] = [
  { id: 'seed-1', name: 'MANGOKID', mangoes: 48, nests: 12, level: 12, createdAt: 1, isSeed: true },
  { id: 'seed-2', name: 'SOLTROPIC', mangoes: 36, nests: 9, level: 9, createdAt: 2, isSeed: true },
  { id: 'seed-3', name: 'CHICOPLAYA', mangoes: 28, nests: 7, level: 7, createdAt: 3, isSeed: true },
  { id: 'seed-4', name: 'BRISAMAX', mangoes: 21, nests: 5, level: 5, createdAt: 4, isSeed: true },
  { id: 'seed-5', name: 'PIEDRAPRO', mangoes: 14, nests: 3, level: 4, createdAt: 5, isSeed: true },
  { id: 'seed-6', name: 'LUNAVERDE', mangoes: 9, nests: 2, level: 3, createdAt: 6, isSeed: true },
  { id: 'seed-7', name: 'TICOSOL', mangoes: 5, nests: 1, level: 2, createdAt: 7, isSeed: true },
];

let currentSave: SaveData = structuredClone(DEFAULT_SAVE);
let currentRanking: RankingEntry[] = SEED_RANKING.map((e) => ({ ...e }));
let lastSavedRankingId: string | null = null;
let unregisterAutoSave: (() => void) | null = null;

function sanitizePositiveInt(val: unknown, fallback: number, min = 0): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.floor(n));
}

function sanitizeLives(val: unknown): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return MAX_LIVES;
  return Math.max(1, Math.min(MAX_LIVES, Math.floor(n)));
}

export function sanitizePlayerName(raw: string): string {
  const cleaned = raw
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 12)
    .toUpperCase();
  return cleaned;
}

function sortRankingEntries(entries: RankingEntry[]): RankingEntry[] {
  return [...entries].sort((a, b) => {
    if (b.mangoes !== a.mangoes) return b.mangoes - a.mangoes;
    if (b.nests !== a.nests) return b.nests - a.nests;
    if (b.level !== a.level) return b.level - a.level;
    return b.createdAt - a.createdAt;
  });
}

function sanitizeRankingList(raw: unknown): RankingEntry[] | null {
  if (!Array.isArray(raw) || raw.length === 0) return null;
  const out: RankingEntry[] = [];
  for (let i = 0; i < raw.length; i++) {
    const item = raw[i] as Partial<RankingEntry> | null;
    if (!item || typeof item !== 'object') continue;
    const name = sanitizePlayerName(typeof item.name === 'string' ? item.name : '');
    if (!name) continue;
    out.push({
      id: typeof item.id === 'string' && item.id.trim() ? item.id : `entry-${i}-${Date.now()}`,
      name,
      mangoes: sanitizePositiveInt(item.mangoes, 0, 0),
      nests: sanitizePositiveInt(item.nests, 0, 0),
      level: sanitizePositiveInt(item.level, 1, 1),
      createdAt: sanitizePositiveInt(item.createdAt, i + 1, 0),
      isSeed: Boolean(item.isSeed),
    });
  }
  if (out.length === 0) return null;
  return sortRankingEntries(out).slice(0, MAX_RANKING_ENTRIES);
}

function readLocalRankingFallback(): RankingEntry[] | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const rawStr = window.localStorage.getItem(RANKING_KEY);
    if (!rawStr) return null;
    return sanitizeRankingList(JSON.parse(rawStr));
  } catch {
    return null;
  }
}

function writeLocalRankingFallback(entries: RankingEntry[]): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(RANKING_KEY, JSON.stringify(entries));
    }
  } catch {
    // Ignore SecurityError in sandboxed iframes
  }
}

export async function hydrateSave(): Promise<SaveData> {
  try {
    const raw = await loadState<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE);
    if (raw && typeof raw === 'object') {
      const maxLevelReached = sanitizePositiveInt(raw.maxLevelReached, 1, 1);
      const maxLevelCleared = sanitizePositiveInt(raw.maxLevelCleared, 0, 0);
      currentSave = {
        schemaVersion: 2,
        maxLevelReached: Math.max(maxLevelReached, maxLevelCleared + 1, 1),
        maxLevelCleared,
        bestScore: sanitizePositiveInt(raw.bestScore, 0, 0),
        bestRunScore: sanitizePositiveInt(raw.bestRunScore, 0, 0),
        totalStars: sanitizePositiveInt(raw.totalStars, 0, 0),
        currentRunLevel: sanitizePositiveInt(raw.currentRunLevel, 1, 1),
        currentRunScore: sanitizePositiveInt(raw.currentRunScore, 0, 0),
        currentRunLives: sanitizeLives(raw.currentRunLives),
        currentRunMangoes: sanitizePositiveInt(raw.currentRunMangoes, 0, 0),
        currentRunNests: sanitizePositiveInt(raw.currentRunNests, 0, 0),
      };
    }
  } catch {
    currentSave = structuredClone(DEFAULT_SAVE);
  }

  if (!unregisterAutoSave) {
    unregisterAutoSave = registerAutoSave(() => currentSave, {
      intervalMs: 15000,
      key: SAVE_KEY,
    });
  }

  return currentSave;
}

export async function hydrateRanking(): Promise<RankingEntry[]> {
  let loaded: RankingEntry[] | null = null;

  try {
    const res = await fetch(RANKING_API_URL, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });
    if (res.ok) {
      const data = (await res.json()) as { entries?: unknown };
      loaded = sanitizeRankingList(data?.entries);
      if (loaded) {
        currentRanking = loaded;
        writeLocalRankingFallback(currentRanking);
        return getRanking();
      }
    }
  } catch {
    // Fallback to local state when API is unavailable (offline / static server)
  }

  try {
    const raw = await loadState<RankingEntry[] | null>(RANKING_KEY, null);
    loaded = sanitizeRankingList(raw);
  } catch {
    loaded = null;
  }

  if (!loaded) {
    loaded = readLocalRankingFallback();
  }

  if (loaded) {
    currentRanking = loaded;
  } else {
    currentRanking = sortRankingEntries(SEED_RANKING.map((e) => ({ ...e })));
    writeLocalRankingFallback(currentRanking);
    try {
      await saveState(RANKING_KEY, currentRanking);
    } catch {
      // Non-fatal
    }
  }

  return getRanking();
}

export function getRanking(): RankingEntry[] {
  return currentRanking.map((entry) => ({ ...entry }));
}

export function getLastSavedRankingId(): string | null {
  return lastSavedRankingId;
}

export async function addRankingEntry(
  rawName: string,
  mangoes: number,
  nests: number,
  level: number,
): Promise<{ entry: RankingEntry; rank: number; list: RankingEntry[] }> {
  const name = sanitizePlayerName(rawName) || 'JUGADOR';
  const cleanMangoes = sanitizePositiveInt(mangoes, 0, 0);
  const cleanNests = sanitizePositiveInt(nests, 0, 0);
  const cleanLevel = sanitizePositiveInt(level, 1, 1);

  try {
    const res = await fetch(RANKING_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        name,
        mangoes: cleanMangoes,
        nests: cleanNests,
        level: cleanLevel,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as {
        entry?: RankingEntry;
        rank?: number;
        list?: unknown;
      };
      const sanitizedList = sanitizeRankingList(data?.list);
      if (data?.entry && sanitizedList) {
        currentRanking = sanitizedList;
        lastSavedRankingId = data.entry.id;
        writeLocalRankingFallback(currentRanking);
        const rank =
          typeof data.rank === 'number' && Number.isFinite(data.rank) && data.rank > 0
            ? Math.floor(data.rank)
            : Math.max(1, currentRanking.findIndex((item) => item.id === data.entry!.id) + 1);
        return { entry: data.entry, rank, list: getRanking() };
      }
    }
  } catch {
    // Fallback to local save when API is unavailable
  }

  const entry: RankingEntry = {
    id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name,
    mangoes: cleanMangoes,
    nests: cleanNests,
    level: cleanLevel,
    createdAt: Date.now(),
    isSeed: false,
  };

  currentRanking = sortRankingEntries([...currentRanking, entry]).slice(0, MAX_RANKING_ENTRIES);
  lastSavedRankingId = entry.id;

  writeLocalRankingFallback(currentRanking);
  try {
    await saveState(RANKING_KEY, currentRanking);
  } catch {
    // Non-fatal
  }

  const idx = currentRanking.findIndex((item) => item.id === entry.id);
  const rank = idx >= 0 ? idx + 1 : currentRanking.length + 1;
  return { entry, rank, list: getRanking() };
}

export function getSave(): SaveData {
  return currentSave;
}

export async function persistSave(): Promise<void> {
  try {
    await saveState(SAVE_KEY, currentSave);
  } catch {
    // Non-fatal
  }
}

export async function recordLevelVictory(
  levelId: number,
  stars: number,
  livesRemaining: number,
  runMangoes = currentSave.currentRunMangoes,
  runNests = currentSave.currentRunNests,
): Promise<{ isNewRecord: boolean; maxLevelReached: number }> {
  const prevMaxCleared = currentSave.maxLevelCleared;
  const nextLevel = levelId + 1;

  currentSave.maxLevelCleared = Math.max(currentSave.maxLevelCleared, levelId);
  currentSave.maxLevelReached = Math.max(currentSave.maxLevelReached, nextLevel);
  currentSave.totalStars += Math.max(0, Math.min(3, Math.floor(stars)));
  currentSave.currentRunLevel = nextLevel;
  currentSave.currentRunLives = sanitizeLives(livesRemaining);
  currentSave.currentRunMangoes = sanitizePositiveInt(runMangoes, 0, 0);
  currentSave.currentRunNests = sanitizePositiveInt(runNests, 0, 0);

  const isNewRecord = levelId > prevMaxCleared;
  await persistSave();

  return {
    isNewRecord,
    maxLevelReached: currentSave.maxLevelReached,
  };
}

export async function setCurrentRunProgress(
  levelId: number,
  lives: number = MAX_LIVES,
  runMangoes = currentSave.currentRunMangoes,
  runNests = currentSave.currentRunNests,
): Promise<void> {
  currentSave.currentRunLevel = Math.max(1, Math.floor(levelId));
  currentSave.currentRunLives = sanitizeLives(lives);
  currentSave.currentRunMangoes = sanitizePositiveInt(runMangoes, 0, 0);
  currentSave.currentRunNests = sanitizePositiveInt(runNests, 0, 0);
  currentSave.maxLevelReached = Math.max(currentSave.maxLevelReached, currentSave.currentRunLevel);
  await persistSave();
}
