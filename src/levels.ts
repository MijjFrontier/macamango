import { MAX_LIVES, type LevelConfig, type MangoSpec, type NestSpec, type PowerUpType, type TreeSpec, type WeatherType } from './types';

export const WORLD_WIDTH = 1440;
export const WORLD_HEIGHT = 840;
export const GROUND_Y = 748;
export const PLAYER_X = 345;
export const THROW_ORIGIN_X = 372;
export const THROW_ORIGIN_Y = 642;

const TREE_BASE_Y = GROUND_Y + 10; // 758
const TREE_ORIGIN_Y_PX = 1024 * 0.96; // 983.04

function randRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function randInt(min: number, max: number): number {
  return Math.floor(randRange(min, max + 1));
}

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

/**
 * Generates tall, thick-trunk mango trees with clean separation and varied heights,
 * positioned on the grassy meadow to the right of the dirt road.
 */
function generateTrees(levelId: number): TreeSpec[] {
  let treeCount = 2;
  if (levelId <= 2) {
    treeCount = 2;
  } else if (levelId === 3) {
    treeCount = Math.random() < 0.5 ? 2 : 3;
  } else if (levelId <= 6) {
    treeCount = 3;
  } else {
    treeCount = Math.random() < 0.65 ? 3 : 4;
  }

  const trees: TreeSpec[] = [];

  if (treeCount === 2) {
    const x1 = Math.round(randRange(780, 865));
    const x2 = Math.round(randRange(Math.max(x1 + 295, 1115), 1255));
    trees.push(
      { x: x1, scale: Number(randRange(0.88, 0.96).toFixed(2)) },
      { x: x2, scale: Number(randRange(0.9, 0.98).toFixed(2)) },
    );
  } else if (treeCount === 3) {
    const lanes = [
      { min: 755, max: 805 },
      { min: 990, max: 1045 },
      { min: 1220, max: 1275 },
    ];
    for (let i = 0; i < 3; i++) {
      const lane = lanes[i];
      const prevX = i > 0 ? trees[i - 1].x : 0;
      const x = Math.round(clamp(randRange(lane.min, lane.max), prevX + 220, lane.max));
      const minScale = i === 0 ? 0.84 : 0.86;
      const maxScale = i === 2 ? 0.97 : 0.95;
      trees.push({
        x,
        scale: Number(randRange(minScale, maxScale).toFixed(2)),
      });
    }
  } else {
    const lanes = [
      { min: 735, max: 770 },
      { min: 910, max: 945 },
      { min: 1085, max: 1120 },
      { min: 1255, max: 1290 },
    ];
    for (let i = 0; i < 4; i++) {
      const lane = lanes[i];
      const prevX = i > 0 ? trees[i - 1].x : 0;
      const x = Math.round(clamp(randRange(lane.min, lane.max), prevX + 170, lane.max));
      trees.push({
        x,
        scale: Number(randRange(0.8, 0.89).toFixed(2)),
      });
    }
  }

  return trees;
}

/**
 * Samples a point inside a tree's leafy canopy based on mango_tree.png's real alpha silhouette.
 */
function sampleCanopyPoint(tree: TreeSpec): { x: number; y: number } {
  const v = Math.random(); // 0 = upper canopy, 1 = lower canopy
  const iy = 250 + v * 210; // image Y within lush foliage [250..460]
  const maxHalfWidthPx = 145 + Math.sin(v * Math.PI * 0.85) * 105;
  const u = randRange(-0.86, 0.86);

  const wx = clamp(tree.x + u * maxHalfWidthPx * tree.scale, 580, 1365);
  const wy = clamp(TREE_BASE_Y + (iy - TREE_ORIGIN_Y_PX) * tree.scale, 112, 352);
  return { x: Math.round(wx), y: Math.round(wy) };
}

/**
 * Samples a branch-hanging position for a wasp nest on/under a tree canopy.
 */
function sampleNestPoint(tree: TreeSpec, levelId: number): { x: number; y: number } {
  // Higher levels occasionally place nests slightly higher within the lower foliage
  const minIy = levelId >= 5 ? 470 : 510;
  const iy = randRange(minIy, 575);
  const halfWidthPx = 185;
  const u = randRange(-0.68, 0.68);

  const wx = clamp(tree.x + u * halfWidthPx * tree.scale, 610, 1345);
  const wy = clamp(TREE_BASE_Y + (iy - TREE_ORIGIN_Y_PX) * tree.scale, 245, 435);
  return { x: Math.round(wx), y: Math.round(wy) };
}

function generateMangoes(
  trees: TreeSpec[],
  levelId: number,
  goldenWave: boolean,
  currentLives: number,
): MangoSpec[] {
  let targetCount: number;
  if (levelId === 1) {
    targetCount = 4;
  } else if (levelId === 2) {
    targetCount = 5;
  } else if (levelId === 3) {
    targetCount = 6;
  } else {
    targetCount = Math.min(12, 4 + Math.floor(levelId * 0.65) + (Math.random() < 0.35 ? 1 : 0));
  }

  // Distribute mangoes across all trees so every tree holds fruit
  const perTree: number[] = trees.map(() => 1);
  let remaining = Math.max(0, targetCount - trees.length);
  while (remaining > 0) {
    const idx = randInt(0, trees.length - 1);
    if (perTree[idx] < 4) {
      perTree[idx] += 1;
      remaining -= 1;
    } else {
      // Fallback if all trees hit 4
      perTree[idx] += 1;
      remaining -= 1;
    }
  }

  const mangoes: MangoSpec[] = [];

  for (let tIdx = 0; tIdx < trees.length; tIdx++) {
    const tree = trees[tIdx];
    const count = perTree[tIdx];
    for (let m = 0; m < count; m++) {
      let placed: { x: number; y: number } | null = null;
      for (let attempt = 0; attempt < 45; attempt++) {
        const minDist = attempt < 25 ? 76 : 58;
        const pt = sampleCanopyPoint(tree);
        const overlaps = mangoes.some((other) => Math.hypot(other.x - pt.x, other.y - pt.y) < minDist);
        if (!overlaps) {
          placed = pt;
          break;
        }
      }
      if (!placed) {
        placed = sampleCanopyPoint(tree);
      }
      mangoes.push({ x: placed.x, y: placed.y });
    }
  }

  // Assign golden mangoes for bonus points
  if (goldenWave) {
    const goldenTarget = Math.max(3, Math.ceil(mangoes.length * 0.5));
    const indices = mangoes.map((_, i) => i).sort(() => Math.random() - 0.5);
    for (let i = 0; i < Math.min(goldenTarget, indices.length); i++) {
      mangoes[indices[i]].golden = true;
    }
  } else if (levelId >= 3) {
    const goldenChance = Math.min(0.65, 0.3 + (levelId - 3) * 0.05);
    if (Math.random() < goldenChance) {
      const goldenCount = levelId >= 8 && Math.random() < 0.4 ? 2 : 1;
      const indices = mangoes.map((_, i) => i).sort(() => Math.random() - 0.5);
      for (let i = 0; i < Math.min(goldenCount, indices.length); i++) {
        mangoes[indices[i]].golden = true;
      }
    }
  }

  // Assign iron mangoes ("mangos de hierro") starting from level 30:
  // Immune to explosive blasts, wind gusts, and Tormenta Tropical; require a direct stone hit.
  if (levelId >= 30 && mangoes.length > 0) {
    const maxIron = Math.min(4, Math.max(1, Math.floor(mangoes.length * 0.4)));
    let ironCount: number;
    if (levelId < 35) {
      ironCount = Math.random() < 0.45 ? 2 : 1;
    } else if (levelId < 45) {
      ironCount = Math.random() < 0.5 ? 3 : 2;
    } else {
      ironCount = randInt(2, 4);
    }
    ironCount = Math.min(maxIron, Math.max(1, ironCount));
    const nonGolden = mangoes.filter((m) => !m.golden);
    const ironPool = [...nonGolden, ...mangoes.filter((m) => m.golden)].sort(
      () => Math.random() - 0.5,
    );
    for (let i = 0; i < Math.min(ironCount, ironPool.length); i++) {
      ironPool[i].iron = true;
      ironPool[i].golden = false;
      ironPool[i].healing = false;
    }
  }

  // Assign a healing mango ("mango de vida") starting from level 10:
  // Guaranteed 1 per level when the player has lost lives (< MAX_LIVES),
  // and a ~42% chance even at full lives so players can spot it and earn bonus points.
  if (levelId >= 10 && mangoes.length > 0) {
    const shouldSpawnHealing = currentLives < MAX_LIVES ? true : Math.random() < 0.42;
    if (shouldSpawnHealing) {
      const nonSpecial = mangoes.filter((m) => !m.golden && !m.iron);
      const pool = nonSpecial.length > 0 ? nonSpecial : mangoes.filter((m) => !m.iron);
      if (pool.length > 0) {
        const chosen = pickRandom(pool);
        chosen.healing = true;
        chosen.golden = false;
      }
    }
  }

  return mangoes;
}

function generateNests(trees: TreeSpec[], mangoes: MangoSpec[], levelId: number): NestSpec[] {
  let targetCount = 0;
  if (levelId === 1) {
    targetCount = 0;
  } else if (levelId === 2) {
    targetCount = 1;
  } else if (levelId === 3) {
    targetCount = 2;
  } else {
    targetCount = Math.min(5, 1 + Math.floor(levelId * 0.45));
  }
  targetCount = Math.min(targetCount, trees.length + 1, Math.max(0, Math.floor(mangoes.length * 0.55)));

  const nests: NestSpec[] = [];
  if (targetCount <= 0) return nests;

  const firstTreeX = trees[0].x;
  const treeOrder = trees.map((_, i) => i).sort(() => Math.random() - 0.5);

  for (let i = 0; i < targetCount; i++) {
    const tree = trees[treeOrder[i % treeOrder.length]];
    let placed: { x: number; y: number } | null = null;

    for (let attempt = 0; attempt < 50; attempt++) {
      const pt = sampleNestPoint(tree, levelId);

      // Avoid blocking the main entry corridor on the left side of the first tree
      if (pt.x < firstTreeX - 115 && pt.y < 320) continue;

      // Never overlap mangoes
      const tooCloseToMango = mangoes.some((m) => Math.hypot(m.x - pt.x, m.y - pt.y) < 88);
      if (tooCloseToMango) continue;

      // Never overlap other nests
      const tooCloseToNest = nests.some((n) => Math.hypot(n.x - pt.x, n.y - pt.y) < 115);
      if (tooCloseToNest) continue;

      // Ensure at least 60% of mangoes remain clear of nests in their approach corridor
      const candidateNests = [...nests, pt];
      const unobstructedMangoes = mangoes.filter(
        (m) =>
          !candidateNests.some(
            (n) => n.x < m.x && m.x - n.x < 125 && Math.abs(n.y - m.y) < 80,
          ),
      ).length;
      if (unobstructedMangoes < Math.ceil(mangoes.length * 0.6)) continue;

      placed = pt;
      break;
    }

    if (placed) {
      nests.push(levelId >= 20 ? { ...placed, shielded: true } : placed);
    }
  }

  return nests;
}

export function generateLevel(rawLevelId: number, currentLives: number = MAX_LIVES): LevelConfig {
  const id = Math.max(1, Math.floor(rawLevelId));
  const d = id - 1;
  const goldenWave = id >= 5 && id % 5 === 0;

  // Weather progression
  let weather: WeatherType = 'sunny';
  if (id === 1 || id === 2 || goldenWave) {
    weather = 'sunny';
  } else if (id === 3) {
    weather = 'rainy';
  } else {
    const rainChance = Math.min(0.65, 0.35 + (id - 4) * 0.045);
    weather = Math.random() < rainChance ? 'rainy' : 'sunny';
  }

  // Wind progression: sunny levels are always calm (0 wind).
  // Non-sunny levels (rainy/tropical storms) keep progressive wind difficulty.
  let windAccel = 0;
  if (weather !== 'sunny') {
    let minWind: number;
    let maxWind: number;
    if (id === 3) {
      minWind = 24;
      maxWind = 38;
    } else {
      minWind = Math.min(36, 14 + d * 2.4);
      maxWind = Math.min(60, 28 + d * 3.8);
    }
    const windMag = Math.min(
      64,
      Math.round(randRange(minWind, maxWind) * (weather === 'rainy' ? 1.12 : 1)),
    );
    const windSign = Math.random() < 0.5 ? 1 : -1;
    windAccel = windSign * windMag;
  }

  // Trees, mangoes, nests
  const trees = generateTrees(id);
  const mangoes = generateMangoes(trees, id, goldenWave, currentLives);
  const nests = generateNests(trees, mangoes, id);

  // Every level grants 6 stones
  const stones = 6;

  // Power-ups scale to keep dense later levels tactical and fair;
  // wind (W) and smoke (E) always grant 1 charge per level, plus 1 Ultimate (R).
  const powerUps: Record<PowerUpType, number> =
    id <= 2
      ? { explosive: 1, wind: 1, smoke: 1, ultimate: 1 }
      : id <= 9
        ? { explosive: 2, wind: 1, smoke: 1, ultimate: 1 }
        : { explosive: 3, wind: 1, smoke: 1, ultimate: 1 };

  // Thematic Spanish subtitle
  let subtitle: string;
  if (id === 10) {
    subtitle = '¡Aparecen los mangos de vida! Derríbalos para recuperar ♥.';
  } else if (id === 20) {
    subtitle = '¡Nidos con burbuja protectora! Absorben una explosión.';
  } else if (id === 30) {
    subtitle = '¡Mangos de hierro! Solo caen con un golpe directo de piedra.';
  } else if (goldenWave) {
    subtitle = '¡Oleada dorada especial! Demuestra tu mejor puntería.';
  } else if (weather === 'rainy') {
    subtitle = 'La lluvia tropical hace que los mangos resbalen en cadena.';
  } else {
    subtitle =
      id === 1
        ? 'Día despejado y sin viento. ¡Practica tu puntería!'
        : 'Aire en calma total. ¡Aprovecha para una puntería perfecta!';
  }

  return {
    id,
    name: `Nivel ${id}`,
    subtitle,
    weather,
    windAccel,
    stones,
    goldenWave,
    powerUps,
    trees,
    mangoes,
    nests,
  };
}
