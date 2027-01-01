(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // ../tmp/pf-build-phaser-shim-hVK2yb/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-hVK2yb/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/GameScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/types.ts
  var MAX_LIVES = 3;

  // src/levels.ts
  var WORLD_WIDTH = 1440;
  var WORLD_HEIGHT = 840;
  var GROUND_Y = 748;
  var PLAYER_X = 345;
  var THROW_ORIGIN_X = 372;
  var THROW_ORIGIN_Y = 642;
  var TREE_BASE_Y = GROUND_Y + 10;
  var TREE_ORIGIN_Y_PX = 1024 * 0.96;
  function randRange(min, max) {
    return min + Math.random() * (max - min);
  }
  function randInt(min, max) {
    return Math.floor(randRange(min, max + 1));
  }
  function pickRandom(items) {
    return items[Math.floor(Math.random() * items.length)];
  }
  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }
  function generateTrees(levelId) {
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
    const trees = [];
    if (treeCount === 2) {
      const x1 = Math.round(randRange(780, 865));
      const x2 = Math.round(randRange(Math.max(x1 + 295, 1115), 1255));
      trees.push(
        { x: x1, scale: Number(randRange(0.88, 0.96).toFixed(2)) },
        { x: x2, scale: Number(randRange(0.9, 0.98).toFixed(2)) }
      );
    } else if (treeCount === 3) {
      const lanes = [
        { min: 755, max: 805 },
        { min: 990, max: 1045 },
        { min: 1220, max: 1275 }
      ];
      for (let i = 0; i < 3; i++) {
        const lane = lanes[i];
        const prevX = i > 0 ? trees[i - 1].x : 0;
        const x = Math.round(clamp(randRange(lane.min, lane.max), prevX + 220, lane.max));
        const minScale = i === 0 ? 0.84 : 0.86;
        const maxScale = i === 2 ? 0.97 : 0.95;
        trees.push({
          x,
          scale: Number(randRange(minScale, maxScale).toFixed(2))
        });
      }
    } else {
      const lanes = [
        { min: 735, max: 770 },
        { min: 910, max: 945 },
        { min: 1085, max: 1120 },
        { min: 1255, max: 1290 }
      ];
      for (let i = 0; i < 4; i++) {
        const lane = lanes[i];
        const prevX = i > 0 ? trees[i - 1].x : 0;
        const x = Math.round(clamp(randRange(lane.min, lane.max), prevX + 170, lane.max));
        trees.push({
          x,
          scale: Number(randRange(0.8, 0.89).toFixed(2))
        });
      }
    }
    return trees;
  }
  function sampleCanopyPoint(tree) {
    const v = Math.random();
    const iy = 250 + v * 210;
    const maxHalfWidthPx = 145 + Math.sin(v * Math.PI * 0.85) * 105;
    const u = randRange(-0.86, 0.86);
    const wx = clamp(tree.x + u * maxHalfWidthPx * tree.scale, 580, 1365);
    const wy = clamp(TREE_BASE_Y + (iy - TREE_ORIGIN_Y_PX) * tree.scale, 112, 352);
    return { x: Math.round(wx), y: Math.round(wy) };
  }
  function sampleNestPoint(tree, levelId) {
    const minIy = levelId >= 5 ? 470 : 510;
    const iy = randRange(minIy, 575);
    const halfWidthPx = 185;
    const u = randRange(-0.68, 0.68);
    const wx = clamp(tree.x + u * halfWidthPx * tree.scale, 610, 1345);
    const wy = clamp(TREE_BASE_Y + (iy - TREE_ORIGIN_Y_PX) * tree.scale, 245, 435);
    return { x: Math.round(wx), y: Math.round(wy) };
  }
  function generateMangoes(trees, levelId, goldenWave, currentLives) {
    let targetCount;
    if (levelId === 1) {
      targetCount = 4;
    } else if (levelId === 2) {
      targetCount = 5;
    } else if (levelId === 3) {
      targetCount = 6;
    } else {
      targetCount = Math.min(12, 4 + Math.floor(levelId * 0.65) + (Math.random() < 0.35 ? 1 : 0));
    }
    const perTree = trees.map(() => 1);
    let remaining = Math.max(0, targetCount - trees.length);
    while (remaining > 0) {
      const idx = randInt(0, trees.length - 1);
      if (perTree[idx] < 4) {
        perTree[idx] += 1;
        remaining -= 1;
      } else {
        perTree[idx] += 1;
        remaining -= 1;
      }
    }
    const mangoes = [];
    for (let tIdx = 0; tIdx < trees.length; tIdx++) {
      const tree = trees[tIdx];
      const count = perTree[tIdx];
      for (let m = 0; m < count; m++) {
        let placed = null;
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
    if (levelId >= 30 && mangoes.length > 0) {
      const maxIron = Math.min(4, Math.max(1, Math.floor(mangoes.length * 0.4)));
      let ironCount;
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
        () => Math.random() - 0.5
      );
      for (let i = 0; i < Math.min(ironCount, ironPool.length); i++) {
        ironPool[i].iron = true;
        ironPool[i].golden = false;
        ironPool[i].healing = false;
      }
    }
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
  function generateNests(trees, mangoes, levelId) {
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
    const nests = [];
    if (targetCount <= 0) return nests;
    const firstTreeX = trees[0].x;
    const treeOrder = trees.map((_, i) => i).sort(() => Math.random() - 0.5);
    for (let i = 0; i < targetCount; i++) {
      const tree = trees[treeOrder[i % treeOrder.length]];
      let placed = null;
      for (let attempt = 0; attempt < 50; attempt++) {
        const pt = sampleNestPoint(tree, levelId);
        if (pt.x < firstTreeX - 115 && pt.y < 320) continue;
        const tooCloseToMango = mangoes.some((m) => Math.hypot(m.x - pt.x, m.y - pt.y) < 88);
        if (tooCloseToMango) continue;
        const tooCloseToNest = nests.some((n) => Math.hypot(n.x - pt.x, n.y - pt.y) < 115);
        if (tooCloseToNest) continue;
        const candidateNests = [...nests, pt];
        const unobstructedMangoes = mangoes.filter(
          (m) => !candidateNests.some(
            (n) => n.x < m.x && m.x - n.x < 125 && Math.abs(n.y - m.y) < 80
          )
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
  function generateLevel(rawLevelId, currentLives = MAX_LIVES) {
    const id = Math.max(1, Math.floor(rawLevelId));
    const d = id - 1;
    const goldenWave = id >= 5 && id % 5 === 0;
    let weather = "sunny";
    if (id === 1 || id === 2 || goldenWave) {
      weather = "sunny";
    } else if (id === 3) {
      weather = "rainy";
    } else {
      const rainChance = Math.min(0.65, 0.35 + (id - 4) * 0.045);
      weather = Math.random() < rainChance ? "rainy" : "sunny";
    }
    let windAccel = 0;
    if (weather !== "sunny") {
      let minWind;
      let maxWind;
      if (id === 3) {
        minWind = 24;
        maxWind = 38;
      } else {
        minWind = Math.min(36, 14 + d * 2.4);
        maxWind = Math.min(60, 28 + d * 3.8);
      }
      const windMag = Math.min(
        64,
        Math.round(randRange(minWind, maxWind) * (weather === "rainy" ? 1.12 : 1))
      );
      const windSign = Math.random() < 0.5 ? 1 : -1;
      windAccel = windSign * windMag;
    }
    const trees = generateTrees(id);
    const mangoes = generateMangoes(trees, id, goldenWave, currentLives);
    const nests = generateNests(trees, mangoes, id);
    const stones = 6;
    const powerUps = id <= 2 ? { explosive: 1, wind: 1, smoke: 1, ultimate: 1 } : id <= 9 ? { explosive: 2, wind: 1, smoke: 1, ultimate: 1 } : { explosive: 3, wind: 1, smoke: 1, ultimate: 1 };
    let subtitle;
    if (id === 10) {
      subtitle = "\xA1Aparecen los mangos de vida! Derr\xEDbalos para recuperar \u2665.";
    } else if (id === 20) {
      subtitle = "\xA1Nidos con burbuja protectora! Absorben una explosi\xF3n.";
    } else if (id === 30) {
      subtitle = "\xA1Mangos de hierro! Solo caen con un golpe directo de piedra.";
    } else if (goldenWave) {
      subtitle = "\xA1Oleada dorada especial! Demuestra tu mejor punter\xEDa.";
    } else if (weather === "rainy") {
      subtitle = "La lluvia tropical hace que los mangos resbalen en cadena.";
    } else {
      subtitle = id === 1 ? "D\xEDa despejado y sin viento. \xA1Practica tu punter\xEDa!" : "Aire en calma total. \xA1Aprovecha para una punter\xEDa perfecta!";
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
      nests
    };
  }

  // ../opt/pillowfort/web-kit/platform.ts
  var HOST_STORAGE_TIMEOUT_MS = 2e3;
  var timedOutStorages = /* @__PURE__ */ new WeakSet();
  function getPillowfort() {
    return globalThis.pillowfort;
  }
  function callHostStorage(storage, fn) {
    if (timedOutStorages.has(storage)) {
      return Promise.reject(new Error("Host storage timed out"));
    }
    return new Promise((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        timedOutStorages.add(storage);
        console.warn(
          "[web-kit] host storage timed out; falling back to localStorage for this session."
        );
        reject(new Error("Host storage timed out"));
      }, HOST_STORAGE_TIMEOUT_MS);
      Promise.resolve().then(fn).then(
        (value) => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            resolve(value);
          }
        },
        (err) => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            reject(err);
          }
        }
      );
    });
  }
  function readLocalStorage(key, defaultValue) {
    try {
      const raw = globalThis.localStorage?.getItem(key);
      if (raw === null || raw === void 0) return defaultValue;
      return JSON.parse(raw);
    } catch {
      return defaultValue;
    }
  }
  function writeLocalStorage(key, value) {
    try {
      if (value === void 0) {
        globalThis.localStorage?.removeItem(key);
        return;
      }
      const serialized = JSON.stringify(value);
      if (serialized !== void 0) {
        globalThis.localStorage?.setItem(key, serialized);
      }
    } catch {
    }
  }
  async function loadState(key, defaultValue) {
    const storage = getPillowfort()?.storage;
    if (storage?.get) {
      try {
        const value = await callHostStorage(
          storage,
          () => storage.get(key, defaultValue)
        );
        return value === null || value === void 0 ? defaultValue : value;
      } catch {
      }
    }
    return readLocalStorage(key, defaultValue);
  }
  async function saveState(key, value) {
    const storage = getPillowfort()?.storage;
    if (storage?.set) {
      try {
        return await callHostStorage(storage, () => storage.set(key, value));
      } catch {
      }
    }
    writeLocalStorage(key, value);
    return value;
  }
  function mirrorAutoSaveToLocalStorage(data, options) {
    if (data === void 0 || data === null) return;
    if (options.key) {
      writeLocalStorage(options.key, data);
    } else if (typeof data === "object" && !Array.isArray(data)) {
      for (const [k, v] of Object.entries(data)) {
        if (v !== void 0) writeLocalStorage(k, v);
      }
    }
  }
  async function persistAutoSaveResult(data, options) {
    if (data === void 0 || data === null) return;
    if (options.key) {
      await saveState(options.key, data);
    } else if (typeof data === "object" && !Array.isArray(data)) {
      await Promise.all(
        Object.entries(data).filter(([, v]) => v !== void 0).map(([k, v]) => saveState(k, v))
      );
    }
  }
  function registerAutoSave(callback, options = {}) {
    const storage = getPillowfort()?.storage;
    if (storage?.onAutoSave && !timedOutStorages.has(storage)) {
      return storage.onAutoSave(async (reason) => {
        const data = await callback(reason);
        if (timedOutStorages.has(storage)) {
          await persistAutoSaveResult(data, options);
          return void 0;
        }
        mirrorAutoSaveToLocalStorage(data, options);
        return data;
      }, options);
    }
    let disposed = false;
    const run = async (reason) => {
      if (disposed) return;
      try {
        const data = await callback(reason);
        await persistAutoSaveResult(data, options);
      } catch (error) {
        console.error("[web-kit] auto-save:", error);
      }
    };
    const abort = new AbortController();
    const listenerOpts = { signal: abort.signal };
    const doc = globalThis.document;
    const win = globalThis.window;
    doc?.addEventListener(
      "visibilitychange",
      () => {
        if (doc?.visibilityState === "hidden") void run("visibilitychange");
      },
      listenerOpts
    );
    win?.addEventListener("pagehide", () => void run("pagehide"), listenerOpts);
    const rawInterval = options.intervalMs ?? 1e4;
    let timer = null;
    if (Number.isFinite(rawInterval) && rawInterval > 0) {
      const clampedMs = Math.max(1e3, rawInterval);
      timer = setInterval(() => void run("interval"), clampedMs);
    }
    return () => {
      disposed = true;
      abort.abort();
      if (timer !== null) clearInterval(timer);
    };
  }

  // ../opt/pillowfort/web-kit/audio.ts
  function clamp01(v) {
    return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0;
  }
  async function readSavedMute(key) {
    const val = await loadState(key, null);
    return typeof val === "boolean" ? val : null;
  }
  function writeSavedMute(key, muted) {
    void saveState(key, muted);
  }
  function createAudio(options = {}) {
    let bgmVolume = clamp01(options.bgmVolume ?? 0.5);
    let sfxVolume = clamp01(options.sfxVolume ?? 0.8);
    let muted = Boolean(options.muted ?? false);
    const muteStorageKey = options.muteStorageKey;
    const defaultSfxMinGapMs = Math.max(0, options.defaultSfxMinGapMs ?? 40);
    const now = options.now ?? (() => performance.now());
    let ctx = null;
    let masterGain = null;
    let bgmGain = null;
    let sfxGain = null;
    let disposed = false;
    let muteExplicitlySet = false;
    const rawBytes = /* @__PURE__ */ new Map();
    const decoded = /* @__PURE__ */ new Map();
    const pendingLoads = /* @__PURE__ */ new Map();
    const registeredKeys = /* @__PURE__ */ new Set();
    const pendingDecodes = /* @__PURE__ */ new Map();
    const lastSfxAt = /* @__PURE__ */ new Map();
    let currentBgm = null;
    let pendingBgm = null;
    let loadingBgmKey = null;
    let bgmGeneration = 0;
    if (muteStorageKey) {
      void readSavedMute(muteStorageKey).then((saved) => {
        if (!disposed && !muteExplicitlySet && saved !== null) {
          muted = saved;
          syncGains();
        }
      });
    }
    function syncGains() {
      if (masterGain) masterGain.gain.value = muted ? 0 : 1;
      if (bgmGain) bgmGain.gain.value = bgmVolume;
      if (sfxGain) sfxGain.gain.value = sfxVolume;
    }
    function ensureContext() {
      if (disposed) return null;
      if (ctx) return ctx;
      const ctor = options.createContext ?? (() => {
        const AudioCtx = globalThis.AudioContext ?? globalThis.webkitAudioContext;
        if (!AudioCtx) throw new Error("AudioContext unavailable");
        return new AudioCtx();
      });
      try {
        ctx = ctor();
        masterGain = ctx.createGain();
        bgmGain = ctx.createGain();
        sfxGain = ctx.createGain();
        bgmGain.connect(masterGain);
        sfxGain.connect(masterGain);
        masterGain.connect(ctx.destination);
        syncGains();
        return ctx;
      } catch {
        ctx = null;
        return null;
      }
    }
    async function fetchBytes(url) {
      try {
        const res = await fetch(String(url));
        if (!res.ok) return null;
        return await res.arrayBuffer();
      } catch {
        return null;
      }
    }
    async function resolveBuffer(keyOrUrl) {
      if (disposed) return null;
      const cached = decoded.get(keyOrUrl);
      if (cached) return cached;
      const inflight = pendingDecodes.get(keyOrUrl);
      if (inflight) return inflight;
      const task = (async () => {
        try {
          const pendingLoad = pendingLoads.get(keyOrUrl);
          if (pendingLoad) {
            await pendingLoad;
            if (disposed) return null;
            const afterLoad = decoded.get(keyOrUrl);
            if (afterLoad) return afterLoad;
          }
          const audioCtx = ensureContext();
          if (!audioCtx) return null;
          let bytes = rawBytes.get(keyOrUrl);
          if (!bytes) {
            if (registeredKeys.has(keyOrUrl)) return null;
            const fetched = await fetchBytes(keyOrUrl);
            if (!fetched || disposed) return null;
            bytes = fetched;
          }
          const buf = await audioCtx.decodeAudioData(bytes.slice(0));
          if (disposed) return null;
          rawBytes.delete(keyOrUrl);
          decoded.set(keyOrUrl, buf);
          return buf;
        } catch {
          rawBytes.delete(keyOrUrl);
          return null;
        } finally {
          pendingDecodes.delete(keyOrUrl);
        }
      })();
      pendingDecodes.set(keyOrUrl, task);
      return task;
    }
    function stopBgm(fadeMs = 0) {
      bgmGeneration++;
      pendingBgm = null;
      loadingBgmKey = null;
      if (!currentBgm) return;
      const active = currentBgm;
      currentBgm = null;
      try {
        if (fadeMs > 0 && ctx && active.gain.gain.linearRampToValueAtTime) {
          const t = ctx.currentTime;
          active.gain.gain.cancelScheduledValues?.(t);
          active.gain.gain.setValueAtTime?.(active.gain.gain.value, t);
          active.gain.gain.linearRampToValueAtTime(0, t + fadeMs / 1e3);
          active.source.stop(t + fadeMs / 1e3);
        } else {
          active.source.stop();
        }
      } catch {
      }
    }
    function startBgmNow(key, opts, gen) {
      loadingBgmKey = key;
      void resolveBuffer(key).then((buffer) => {
        if (gen === bgmGeneration && loadingBgmKey === key) {
          loadingBgmKey = null;
        }
        if (disposed || gen !== bgmGeneration || !buffer || !ctx || !bgmGain) {
          return;
        }
        if (ctx.state === "suspended") {
          pendingBgm = { key, opts };
          return;
        }
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        const targetVol = clamp01(opts.volume ?? 1);
        source.buffer = buffer;
        source.loop = opts.loop ?? true;
        source.connect(gain);
        gain.connect(bgmGain);
        const fadeMs = Math.max(0, opts.fadeMs ?? 0);
        if (fadeMs > 0 && gain.gain.linearRampToValueAtTime) {
          const t = ctx.currentTime;
          gain.gain.setValueAtTime?.(0, t);
          gain.gain.linearRampToValueAtTime(targetVol, t + fadeMs / 1e3);
        } else {
          gain.gain.value = targetVol;
        }
        source.onended = () => {
          if (currentBgm?.source === source) {
            currentBgm = null;
          }
        };
        source.start();
        currentBgm = { key, source, gain };
      });
    }
    function playBgm(keyOrUrl, opts = {}) {
      if (disposed) return;
      if (currentBgm?.key === keyOrUrl || loadingBgmKey === keyOrUrl) return;
      stopBgm(opts.fadeMs ?? 0);
      const gen = ++bgmGeneration;
      const audioCtx = ensureContext();
      if (!audioCtx || audioCtx.state === "suspended") {
        pendingBgm = { key: keyOrUrl, opts };
        return;
      }
      startBgmNow(keyOrUrl, opts, gen);
    }
    async function unlock() {
      if (disposed) return;
      const audioCtx = ensureContext();
      if (!audioCtx) return;
      if (audioCtx.state === "suspended") {
        try {
          await audioCtx.resume();
        } catch {
          return;
        }
      }
      if (audioCtx.state === "running") {
        abort.abort();
        if (pendingBgm && !disposed) {
          const { key, opts } = pendingBgm;
          pendingBgm = null;
          startBgmNow(key, opts, bgmGeneration);
        }
      }
    }
    const abort = new AbortController();
    const win = globalThis.window;
    if (win?.addEventListener) {
      const onGesture = () => {
        void unlock();
      };
      win.addEventListener("pointerdown", onGesture, { signal: abort.signal });
      win.addEventListener("keydown", onGesture, { signal: abort.signal });
    }
    return {
      get context() {
        return ctx;
      },
      get bgmGain() {
        return bgmGain;
      },
      get sfxGain() {
        return sfxGain;
      },
      unlock,
      async load(tracks) {
        if (disposed) return { loaded: [], failed: Object.keys(tracks) };
        const loaded2 = [];
        const failed = [];
        await Promise.all(
          Object.entries(tracks).map(([key, url]) => {
            registeredKeys.add(key);
            const task = (async () => {
              const bytes = await fetchBytes(url);
              if (!bytes || disposed) {
                failed.push(key);
                return;
              }
              if (ctx) {
                try {
                  const buf = await ctx.decodeAudioData(bytes.slice(0));
                  if (disposed) {
                    failed.push(key);
                    return;
                  }
                  decoded.set(key, buf);
                  loaded2.push(key);
                  return;
                } catch {
                  failed.push(key);
                  return;
                }
              }
              rawBytes.set(key, bytes);
              loaded2.push(key);
            })();
            const tracked = task.finally(() => {
              if (pendingLoads.get(key) === tracked) {
                pendingLoads.delete(key);
              }
            });
            pendingLoads.set(key, tracked);
            return tracked;
          })
        );
        return { loaded: loaded2, failed };
      },
      playBgm,
      stopBgm,
      playSfx(keyOrUrl, opts = {}) {
        if (disposed || muted) return;
        const audioCtx = ensureContext();
        if (!audioCtx || audioCtx.state === "suspended" || !sfxGain) return;
        const minGap = opts.minGapMs ?? defaultSfxMinGapMs;
        const t = now();
        const prev = lastSfxAt.get(keyOrUrl);
        if (minGap > 0 && prev !== void 0 && t - prev < minGap) return;
        lastSfxAt.set(keyOrUrl, t);
        void resolveBuffer(keyOrUrl).then((buffer) => {
          if (disposed || muted || !buffer || !ctx || !sfxGain) return;
          const source = ctx.createBufferSource();
          const gain = ctx.createGain();
          source.buffer = buffer;
          const baseRate = opts.rate ?? 1;
          const jitter = opts.jitter ?? 0;
          if (source.playbackRate) {
            source.playbackRate.value = jitter > 0 ? Math.max(0.25, baseRate + (Math.random() * 2 - 1) * jitter) : baseRate;
          }
          gain.gain.value = clamp01(opts.volume ?? 1);
          source.connect(gain);
          gain.connect(sfxGain);
          source.start();
        });
      },
      setMuted(next) {
        muteExplicitlySet = true;
        muted = Boolean(next);
        syncGains();
        if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
      },
      toggleMute() {
        muteExplicitlySet = true;
        muted = !muted;
        syncGains();
        if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
        return muted;
      },
      isMuted: () => muted,
      setBgmVolume(volume) {
        bgmVolume = clamp01(volume);
        syncGains();
      },
      setSfxVolume(volume) {
        sfxVolume = clamp01(volume);
        syncGains();
      },
      dispose() {
        disposed = true;
        stopBgm();
        abort.abort();
        const toClose = ctx;
        ctx = null;
        masterGain = null;
        bgmGain = null;
        sfxGain = null;
        void toClose?.close?.().catch(() => {
        });
      }
    };
  }

  // src/audio.ts
  var audio = createAudio({
    bgmVolume: 0.34,
    sfxVolume: 0.72,
    muteStorageKey: "tiro_al_mango_muted",
    defaultSfxMinGapMs: 45
  });
  var loaded = false;
  var bgmStarted = false;
  var TRACKS = {
    bgm: "assets/audio/bgm_tropical.mp3",
    stretch: "assets/audio/sfx_stretch.wav",
    launch: "assets/audio/sfx_launch.wav",
    plof: "assets/audio/sfx_plof.wav",
    thud: "assets/audio/sfx_thud.wav",
    wasp: "assets/audio/sfx_wasp.wav",
    explosion: "assets/audio/sfx_explosion.wav",
    wind: "assets/audio/sfx_wind.wav",
    smoke: "assets/audio/sfx_smoke.wav",
    star: "assets/audio/sfx_star.wav",
    victory: "assets/audio/sfx_victory.wav",
    defeat: "assets/audio/sfx_defeat.wav",
    click: "assets/audio/sfx_click.wav",
    heal: "assets/audio/sfx_heal.wav",
    iron_clang: "assets/audio/sfx_iron_clang.wav"
  };
  async function initAudio() {
    if (loaded) return;
    loaded = true;
    try {
      await audio.load(TRACKS);
    } catch {
    }
  }
  function unlockAndStartBgm() {
    audio.unlock();
    if (!bgmStarted) {
      bgmStarted = true;
      audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }
  function playSfx(key, opts) {
    audio.unlock();
    audio.playSfx(key, opts);
  }
  function toggleMute() {
    const next = audio.toggleMute();
    return next;
  }
  function isMuted() {
    return audio.isMuted();
  }

  // src/storage.ts
  var SAVE_KEY = "tiro_al_mango_save_v2";
  var RANKING_KEY = "macamango_ranking_v1";
  var RANKING_API_URL = "/api/ranking";
  var MAX_RANKING_ENTRIES = 50;
  var DEFAULT_SAVE = {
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
    currentRunNests: 0
  };
  var SEED_RANKING = [
    { id: "seed-1", name: "MANGOKID", mangoes: 48, nests: 12, level: 12, createdAt: 1, isSeed: true },
    { id: "seed-2", name: "SOLTROPIC", mangoes: 36, nests: 9, level: 9, createdAt: 2, isSeed: true },
    { id: "seed-3", name: "CHICOPLAYA", mangoes: 28, nests: 7, level: 7, createdAt: 3, isSeed: true },
    { id: "seed-4", name: "BRISAMAX", mangoes: 21, nests: 5, level: 5, createdAt: 4, isSeed: true },
    { id: "seed-5", name: "PIEDRAPRO", mangoes: 14, nests: 3, level: 4, createdAt: 5, isSeed: true },
    { id: "seed-6", name: "LUNAVERDE", mangoes: 9, nests: 2, level: 3, createdAt: 6, isSeed: true },
    { id: "seed-7", name: "TICOSOL", mangoes: 5, nests: 1, level: 2, createdAt: 7, isSeed: true }
  ];
  var currentSave = structuredClone(DEFAULT_SAVE);
  var currentRanking = SEED_RANKING.map((e) => ({ ...e }));
  var lastSavedRankingId = null;
  var unregisterAutoSave = null;
  function sanitizePositiveInt(val, fallback, min = 0) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.floor(n));
  }
  function sanitizeLives(val) {
    const n = Number(val);
    if (!Number.isFinite(n)) return MAX_LIVES;
    return Math.max(1, Math.min(MAX_LIVES, Math.floor(n)));
  }
  function sanitizePlayerName(raw) {
    const cleaned = raw.replace(/[\r\n\t]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 12).toUpperCase();
    return cleaned;
  }
  function sortRankingEntries(entries) {
    return [...entries].sort((a, b) => {
      if (b.mangoes !== a.mangoes) return b.mangoes - a.mangoes;
      if (b.nests !== a.nests) return b.nests - a.nests;
      if (b.level !== a.level) return b.level - a.level;
      return b.createdAt - a.createdAt;
    });
  }
  function sanitizeRankingList(raw) {
    if (!Array.isArray(raw) || raw.length === 0) return null;
    const out = [];
    for (let i = 0; i < raw.length; i++) {
      const item = raw[i];
      if (!item || typeof item !== "object") continue;
      const name = sanitizePlayerName(typeof item.name === "string" ? item.name : "");
      if (!name) continue;
      out.push({
        id: typeof item.id === "string" && item.id.trim() ? item.id : `entry-${i}-${Date.now()}`,
        name,
        mangoes: sanitizePositiveInt(item.mangoes, 0, 0),
        nests: sanitizePositiveInt(item.nests, 0, 0),
        level: sanitizePositiveInt(item.level, 1, 1),
        createdAt: sanitizePositiveInt(item.createdAt, i + 1, 0),
        isSeed: Boolean(item.isSeed)
      });
    }
    if (out.length === 0) return null;
    return sortRankingEntries(out).slice(0, MAX_RANKING_ENTRIES);
  }
  function readLocalRankingFallback() {
    try {
      if (typeof window === "undefined" || !window.localStorage) return null;
      const rawStr = window.localStorage.getItem(RANKING_KEY);
      if (!rawStr) return null;
      return sanitizeRankingList(JSON.parse(rawStr));
    } catch {
      return null;
    }
  }
  function writeLocalRankingFallback(entries) {
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        window.localStorage.setItem(RANKING_KEY, JSON.stringify(entries));
      }
    } catch {
    }
  }
  async function hydrateSave() {
    try {
      const raw = await loadState(SAVE_KEY, DEFAULT_SAVE);
      if (raw && typeof raw === "object") {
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
          currentRunNests: sanitizePositiveInt(raw.currentRunNests, 0, 0)
        };
      }
    } catch {
      currentSave = structuredClone(DEFAULT_SAVE);
    }
    if (!unregisterAutoSave) {
      unregisterAutoSave = registerAutoSave(() => currentSave, {
        intervalMs: 15e3,
        key: SAVE_KEY
      });
    }
    return currentSave;
  }
  async function hydrateRanking() {
    let loaded2 = null;
    try {
      const res = await fetch(RANKING_API_URL, {
        method: "GET",
        headers: { Accept: "application/json" },
        cache: "no-store"
      });
      if (res.ok) {
        const data = await res.json();
        loaded2 = sanitizeRankingList(data?.entries);
        if (loaded2) {
          currentRanking = loaded2;
          writeLocalRankingFallback(currentRanking);
          return getRanking();
        }
      }
    } catch {
    }
    try {
      const raw = await loadState(RANKING_KEY, null);
      loaded2 = sanitizeRankingList(raw);
    } catch {
      loaded2 = null;
    }
    if (!loaded2) {
      loaded2 = readLocalRankingFallback();
    }
    if (loaded2) {
      currentRanking = loaded2;
    } else {
      currentRanking = sortRankingEntries(SEED_RANKING.map((e) => ({ ...e })));
      writeLocalRankingFallback(currentRanking);
      try {
        await saveState(RANKING_KEY, currentRanking);
      } catch {
      }
    }
    return getRanking();
  }
  function getRanking() {
    return currentRanking.map((entry) => ({ ...entry }));
  }
  function getLastSavedRankingId() {
    return lastSavedRankingId;
  }
  async function addRankingEntry(rawName, mangoes, nests, level) {
    const name = sanitizePlayerName(rawName) || "JUGADOR";
    const cleanMangoes = sanitizePositiveInt(mangoes, 0, 0);
    const cleanNests = sanitizePositiveInt(nests, 0, 0);
    const cleanLevel = sanitizePositiveInt(level, 1, 1);
    try {
      const res = await fetch(RANKING_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify({
          name,
          mangoes: cleanMangoes,
          nests: cleanNests,
          level: cleanLevel
        })
      });
      if (res.ok) {
        const data = await res.json();
        const sanitizedList = sanitizeRankingList(data?.list);
        if (data?.entry && sanitizedList) {
          currentRanking = sanitizedList;
          lastSavedRankingId = data.entry.id;
          writeLocalRankingFallback(currentRanking);
          const rank2 = typeof data.rank === "number" && Number.isFinite(data.rank) && data.rank > 0 ? Math.floor(data.rank) : Math.max(1, currentRanking.findIndex((item) => item.id === data.entry.id) + 1);
          return { entry: data.entry, rank: rank2, list: getRanking() };
        }
      }
    } catch {
    }
    const entry = {
      id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name,
      mangoes: cleanMangoes,
      nests: cleanNests,
      level: cleanLevel,
      createdAt: Date.now(),
      isSeed: false
    };
    currentRanking = sortRankingEntries([...currentRanking, entry]).slice(0, MAX_RANKING_ENTRIES);
    lastSavedRankingId = entry.id;
    writeLocalRankingFallback(currentRanking);
    try {
      await saveState(RANKING_KEY, currentRanking);
    } catch {
    }
    const idx = currentRanking.findIndex((item) => item.id === entry.id);
    const rank = idx >= 0 ? idx + 1 : currentRanking.length + 1;
    return { entry, rank, list: getRanking() };
  }
  function getSave() {
    return currentSave;
  }
  async function persistSave() {
    try {
      await saveState(SAVE_KEY, currentSave);
    } catch {
    }
  }
  async function recordLevelVictory(levelId, stars, livesRemaining, runMangoes = currentSave.currentRunMangoes, runNests = currentSave.currentRunNests) {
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
      maxLevelReached: currentSave.maxLevelReached
    };
  }
  async function setCurrentRunProgress(levelId, lives = MAX_LIVES, runMangoes = currentSave.currentRunMangoes, runNests = currentSave.currentRunNests) {
    currentSave.currentRunLevel = Math.max(1, Math.floor(levelId));
    currentSave.currentRunLives = sanitizeLives(lives);
    currentSave.currentRunMangoes = sanitizePositiveInt(runMangoes, 0, 0);
    currentSave.currentRunNests = sanitizePositiveInt(runNests, 0, 0);
    currentSave.maxLevelReached = Math.max(currentSave.maxLevelReached, currentSave.currentRunLevel);
    await persistSave();
  }

  // src/viewport.ts
  var MAX_DPR = 2;
  var MAX_BACKING_PIXELS = 2073600;
  function getEffectiveDpr(logicalWidth, logicalHeight) {
    if (typeof window === "undefined") return 1;
    const raw = Number(window.devicePixelRatio);
    const deviceDpr = Number.isFinite(raw) && raw > 0 ? Math.min(Math.max(raw, 1), MAX_DPR) : 1;
    const minHeightScale = logicalHeight > 0 && logicalHeight < 720 ? Math.min(MAX_DPR, 720 / logicalHeight) : 1;
    let dpr = Math.max(deviceDpr, minHeightScale);
    const basePixels = Math.max(1, logicalWidth * logicalHeight);
    if (basePixels * dpr * dpr > MAX_BACKING_PIXELS) {
      dpr = Math.sqrt(MAX_BACKING_PIXELS / basePixels);
    }
    return Math.max(1, Math.min(dpr, MAX_DPR));
  }
  var currentMetrics = {
    rotated: false,
    dpr: 1,
    logicalWidth: typeof window !== "undefined" ? window.innerWidth : 1280,
    logicalHeight: typeof window !== "undefined" ? window.innerHeight : 720,
    renderWidth: typeof window !== "undefined" ? window.innerWidth : 1280,
    renderHeight: typeof window !== "undefined" ? window.innerHeight : 720,
    physicalWidth: typeof window !== "undefined" ? window.innerWidth : 1280,
    physicalHeight: typeof window !== "undefined" ? window.innerHeight : 720
  };
  function isTouchOrMobileDevice() {
    if (typeof window === "undefined") return false;
    const isCoarsePointer = typeof window.matchMedia === "function" && (window.matchMedia("(pointer: coarse)").matches || window.matchMedia("(any-pointer: coarse)").matches);
    const hasTouch = typeof navigator !== "undefined" && navigator.maxTouchPoints > 0 || "ontouchstart" in window;
    return isCoarsePointer || hasTouch;
  }
  function shouldForceLandscape() {
    if (typeof window === "undefined") return false;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (vh <= vw) return false;
    return vw <= 900 || vw <= 1024 && isTouchOrMobileDevice();
  }
  function tryLockLandscapeOrientation() {
    if (typeof window === "undefined" || typeof screen === "undefined") return;
    try {
      const orientation = screen.orientation;
      if (orientation && typeof orientation.lock === "function") {
        const result = orientation.lock("landscape");
        if (result && typeof result.catch === "function") {
          result.catch(() => {
          });
        }
      }
    } catch {
    }
  }
  function getViewportMetrics() {
    return { ...currentMetrics };
  }
  function applyViewportLayout() {
    const physicalWidth = Math.max(1, Math.round(window.innerWidth));
    const physicalHeight = Math.max(1, Math.round(window.innerHeight));
    const rotated = shouldForceLandscape();
    const logicalWidth = rotated ? physicalHeight : physicalWidth;
    const logicalHeight = rotated ? physicalWidth : physicalHeight;
    const dpr = getEffectiveDpr(logicalWidth, logicalHeight);
    const renderWidth = Math.max(1, Math.round(logicalWidth * dpr));
    const renderHeight = Math.max(1, Math.round(logicalHeight * dpr));
    currentMetrics = {
      rotated,
      dpr,
      logicalWidth,
      logicalHeight,
      renderWidth,
      renderHeight,
      physicalWidth,
      physicalHeight
    };
    const stage = document.getElementById("app-stage");
    if (stage) {
      stage.style.width = `${logicalWidth}px`;
      stage.style.height = `${logicalHeight}px`;
      stage.classList.toggle("rotated-landscape", rotated);
    }
    document.body.classList.toggle("force-landscape", rotated);
    document.body.classList.toggle(
      "compact-landscape",
      logicalHeight <= 480 || logicalWidth <= 920
    );
    document.body.classList.toggle(
      "tiny-landscape",
      logicalHeight <= 395 || logicalWidth <= 720
    );
    return { ...currentMetrics };
  }
  function initViewportManager(onResize) {
    const initial = applyViewportLayout();
    if (initial.rotated || isTouchOrMobileDevice()) {
      tryLockLandscapeOrientation();
    }
    const handleResize = () => {
      const prev = currentMetrics;
      const next = applyViewportLayout();
      if (next.rotated !== prev.rotated || next.dpr !== prev.dpr || next.logicalWidth !== prev.logicalWidth || next.logicalHeight !== prev.logicalHeight || next.renderWidth !== prev.renderWidth || next.renderHeight !== prev.renderHeight) {
        onResize(next);
      }
      if (next.rotated) {
        tryLockLandscapeOrientation();
      }
    };
    window.addEventListener("resize", handleResize);
    window.addEventListener("orientationchange", () => {
      handleResize();
      window.setTimeout(handleResize, 120);
    });
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", handleResize);
    }
    if (screen.orientation && typeof screen.orientation.addEventListener === "function") {
      screen.orientation.addEventListener("change", handleResize);
    }
    const onFirstGesture = () => {
      if (shouldForceLandscape() || isTouchOrMobileDevice()) {
        tryLockLandscapeOrientation();
      }
    };
    window.addEventListener("pointerdown", onFirstGesture, { once: true, passive: true });
    return initial;
  }
  function extractClientCoords(ev, identifier) {
    if (!ev) return null;
    if ("clientX" in ev && "clientY" in ev) {
      const me = ev;
      if (typeof me.clientX === "number" && typeof me.clientY === "number") {
        return { x: me.clientX, y: me.clientY };
      }
    }
    if ("changedTouches" in ev) {
      const te = ev;
      const list = te.changedTouches.length > 0 ? te.changedTouches : te.touches;
      if (list && list.length > 0) {
        let touch = list[0];
        if (typeof identifier === "number") {
          for (let i = 0; i < list.length; i++) {
            if (list[i].identifier === identifier) {
              touch = list[i];
              break;
            }
          }
        }
        return { x: touch.clientX, y: touch.clientY };
      }
    }
    return null;
  }
  function mapPointerToCanvas(pointer, canvas, canvasWidth, canvasHeight) {
    if (!canvas) {
      return { x: pointer.x, y: pointer.y };
    }
    const client = extractClientCoords(pointer.event, pointer.identifier);
    if (!client) {
      return { x: pointer.x, y: pointer.y };
    }
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      return { x: pointer.x, y: pointer.y };
    }
    if (currentMetrics.rotated) {
      const localX2 = (client.y - rect.top) / rect.height * canvasWidth;
      const localY2 = (rect.right - client.x) / rect.width * canvasHeight;
      return { x: localX2, y: localY2 };
    }
    const localX = (client.x - rect.left) / rect.width * canvasWidth;
    const localY = (client.y - rect.top) / rect.height * canvasHeight;
    return { x: localX, y: localY };
  }

  // src/scenes/GameScene.ts
  var GRAVITY = 760;
  var MAX_PULL = 152;
  var LAUNCH_POWER = 8.85;
  var MAX_ULTIMATE_TARGETS = 6;
  var DIRT_BIKE_X = 200;
  var DIRT_BIKE_Y = GROUND_Y + 8;
  var DIRT_BIKE_SCALE = 0.42;
  var GameScene = class extends import_phaser.default.Scene {
    callbacks;
    screenState = "title";
    currentLevel = generateLevel(1);
    // Display layers
    bgImage;
    riverGfx;
    windBackGfx;
    trees = [];
    dirtBikeShadowGfx;
    dirtBikeSprite;
    mangoGlowGfx;
    nestShieldGfx;
    foliageGfx;
    playerSprite;
    trajectoryGfx;
    windFrontGfx;
    weatherGfx;
    fxGfx;
    loadedStoneSprite;
    // Entities
    mangoes = [];
    nests = [];
    wasps = [];
    activeStone = null;
    rainDrops = [];
    windStreaks = [];
    windLeaves = [];
    grassTufts = [];
    particles = [];
    stormBolts = [];
    // Gameplay state
    lives = MAX_LIVES;
    runMangoesKnocked = 0;
    runNestsDestroyed = 0;
    stonesRemaining = 6;
    powerUps = { explosive: 1, wind: 1, smoke: 1, ultimate: 1 };
    explosiveArmed = false;
    smokeTimer = 0;
    windGustTimer = 0;
    ultimateTimer = 0;
    shotCombo = 0;
    settleTimer = 0;
    worldTime = 0;
    playerPoseTimer = 0;
    playerHurtTimer = 0;
    playerPanicTimer = 0;
    throwArcTimer = 0;
    playerIdleOrigin = [0.5, 0.9844];
    playerPanicOrigin = [0.5, 0.9844];
    nextSwarmId = 1;
    stungSwarms = /* @__PURE__ */ new Set();
    playerState = "idle";
    // Drag aiming state
    isDragging = false;
    dragStartX = 0;
    dragStartY = 0;
    pullX = 0;
    pullY = 0;
    paused = false;
    // Resize listener reference
    resizeHandler;
    sceneReady = false;
    pendingLevel = null;
    constructor() {
      super({ key: "GameScene" });
    }
    setCallbacks(callbacks) {
      this.callbacks = callbacks;
    }
    preload() {
      this.load.pack("player_idle_pack", "assets/player_idle/pack.json");
      this.load.pack("player_wasp_panic_pack", "assets/player_wasp_panic/pack.json");
      this.load.image("bg_sunny", "assets/backgrounds/bg_sunny.png");
      this.load.image("bg_rainy", "assets/backgrounds/bg_rainy.png");
      this.load.image("mango_tree", "assets/sprites/mango_tree.png");
      this.load.image("mango", "assets/sprites/mango.png");
      this.load.image("mango_iron", "assets/sprites/mango_iron.png");
      this.load.image("dirt_bike", "assets/sprites/dirt_bike.png");
      this.load.spritesheet("player", "assets/sprites/player_sheet_4x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.spritesheet("wasp_nest", "assets/sprites/wasp_nest_2x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("wasp", "assets/sprites/wasp_sheet_2x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.spritesheet("stones", "assets/sprites/stones_sheet_2x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
    }
    create() {
      this.paused = false;
      this.worldTime = 0;
      const idleMeta = this.cache.json.get("player_idle__anims");
      if (Array.isArray(idleMeta?.origin) && idleMeta.origin.length === 2) {
        this.playerIdleOrigin = [idleMeta.origin[0], idleMeta.origin[1]];
      }
      const panicMeta = this.cache.json.get("player_wasp_panic__anims");
      if (Array.isArray(panicMeta?.origin) && panicMeta.origin.length === 2) {
        this.playerPanicOrigin = [panicMeta.origin[0], panicMeta.origin[1]];
      }
      if (!this.anims.exists("wasp_fly")) {
        this.anims.create({
          key: "wasp_fly",
          frames: this.anims.generateFrameNumbers("wasp", { start: 0, end: 1 }),
          frameRate: 18,
          repeat: -1
        });
      }
      this.bgImage = this.add.image(WORLD_WIDTH * 0.5, WORLD_HEIGHT * 0.5, "bg_sunny").setDepth(0);
      this.riverGfx = this.add.graphics().setDepth(1);
      this.windBackGfx = this.add.graphics().setDepth(5);
      this.dirtBikeShadowGfx = this.add.graphics().setDepth(7);
      this.dirtBikeSprite = this.add.image(DIRT_BIKE_X, DIRT_BIKE_Y, "dirt_bike").setOrigin(0.5, 0.985).setScale(DIRT_BIKE_SCALE).setDepth(8);
      this.playerSprite = this.add.sprite(PLAYER_X, GROUND_Y + 4, "player", 0).setOrigin(0.5, 0.96).setScale(0.72).setDepth(15);
      this.loadedStoneSprite = this.add.sprite(THROW_ORIGIN_X, THROW_ORIGIN_Y, "stones", 0).setOrigin(0.5, 0.74).setScale(0.115).setDepth(17);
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
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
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
        this.loadLevel(save.currentRunLevel, "title", false);
      }
    }
    initRainDrops() {
      this.rainDrops = [];
      for (let i = 0; i < 85; i++) {
        this.rainDrops.push({
          x: Math.random() * (WORLD_WIDTH + 300) - 150,
          y: Math.random() * WORLD_HEIGHT,
          len: 16 + Math.random() * 16,
          speed: 680 + Math.random() * 260
        });
      }
    }
    initWindAtmosphere() {
      this.windStreaks = [];
      for (let i = 0; i < 18; i++) {
        const isBack = i < 8;
        const maxLife = 2 + Math.random() * 1.6;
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
          layer: isBack ? "back" : "front",
          curl: Math.random() < 0.42,
          life: Math.random() * maxLife,
          maxLife
        });
      }
      const leafPalettes = [
        { color: 5417010, highlight: 10281563 },
        { color: 4165417, highlight: 8376651 },
        { color: 7780406, highlight: 12774507 },
        { color: 10404923, highlight: 15267202 }
      ];
      this.windLeaves = [];
      for (let i = 0; i < 26; i++) {
        const isLeaf = i < 15;
        const pal = leafPalettes[i % leafPalettes.length];
        this.windLeaves.push({
          x: Math.random() * (WORLD_WIDTH + 140) - 70,
          y: 80 + Math.random() * (GROUND_Y - 120),
          vyBase: isLeaf ? 14 + Math.random() * 24 : -4 + Math.random() * 16,
          size: isLeaf ? 6.5 + Math.random() * 4.2 : 2.4 + Math.random() * 2,
          angle: Math.random() * Math.PI * 2,
          spinSpeed: (Math.random() > 0.5 ? 1 : -1) * (1.8 + Math.random() * 3.2),
          flutterPhase: Math.random() * Math.PI * 2,
          flutterSpeed: 2.6 + Math.random() * 2.8,
          speedMul: isLeaf ? 0.78 + Math.random() * 0.5 : 0.65 + Math.random() * 0.6,
          color: isLeaf ? pal.color : 16775119,
          highlight: isLeaf ? pal.highlight : 16777215,
          alpha: isLeaf ? 0.92 : 0.5 + Math.random() * 0.28,
          kind: isLeaf ? "leaf" : "pollen",
          layer: i % 3 === 0 ? "back" : "front"
        });
      }
    }
    initGrassTufts() {
      this.grassTufts = [];
      const grassColors = [5017129, 6136625, 4094498, 7582522];
      const xPositions = [
        445,
        510,
        565,
        625,
        680,
        735,
        790,
        845,
        900,
        955,
        1010,
        1065,
        1120,
        1175,
        1230,
        1285,
        1340,
        1395,
        540,
        660,
        820,
        985,
        1150,
        1310
      ];
      for (let i = 0; i < xPositions.length; i++) {
        const backRow = i >= 18;
        this.grassTufts.push({
          x: xPositions[i] + (Math.random() - 0.5) * 18,
          y: backRow ? GROUND_Y - 12 + Math.random() * 8 : GROUND_Y + 6 + Math.random() * 18,
          scale: backRow ? 0.72 + Math.random() * 0.22 : 0.85 + Math.random() * 0.35,
          blades: 3 + i % 2,
          phase: Math.random() * Math.PI * 2,
          tint: grassColors[i % grassColors.length]
        });
      }
    }
    updateDirtBikeVisuals() {
      if (!this.dirtBikeSprite || !this.dirtBikeShadowGfx) return;
      const isRainy = this.currentLevel.weather === "rainy";
      const isGolden = Boolean(this.currentLevel.goldenWave);
      if (isRainy && isGolden) {
        this.dirtBikeSprite.setTint(14473400);
      } else if (isRainy) {
        this.dirtBikeSprite.setTint(13624558);
      } else if (isGolden) {
        this.dirtBikeSprite.setTint(16770995);
      } else {
        this.dirtBikeSprite.clearTint();
      }
      this.dirtBikeShadowGfx.clear();
      const shadowColor = isRainy ? 1778728 : 2824459;
      const softAlpha = isRainy ? 0.14 : isGolden ? 0.2 : 0.17;
      const midAlpha = isRainy ? 0.22 : isGolden ? 0.3 : 0.26;
      const contactAlpha = isRainy ? 0.32 : isGolden ? 0.44 : 0.4;
      const rearX = DIRT_BIKE_X - 157 * DIRT_BIKE_SCALE;
      const rearY = DIRT_BIKE_Y + 0.7 * DIRT_BIKE_SCALE;
      const standX = DIRT_BIKE_X - 42 * DIRT_BIKE_SCALE;
      const standY = DIRT_BIKE_Y - 57.3 * DIRT_BIKE_SCALE;
      const frontX = DIRT_BIKE_X + 169 * DIRT_BIKE_SCALE;
      const frontY = DIRT_BIKE_Y - 64.3 * DIRT_BIKE_SCALE;
      const midX = (rearX + frontX) * 0.5;
      const midY = (rearY + frontY) * 0.5 - 2;
      const roadAngle = Math.atan2(frontY - rearY, frontX - rearX);
      const fillRotatedEllipse = (cx, cy, rx, ry, angle, segments = 24) => {
        const cosA = Math.cos(angle);
        const sinA = Math.sin(angle);
        const pts = [];
        for (let i = 0; i < segments; i++) {
          const t = i / segments * Math.PI * 2;
          const lx = Math.cos(t) * rx;
          const ly = Math.sin(t) * ry;
          pts.push(
            new import_phaser.default.Math.Vector2(
              cx + lx * cosA - ly * sinA,
              cy + lx * sinA + ly * cosA
            )
          );
        }
        this.dirtBikeShadowGfx.fillPoints(pts, true);
      };
      this.dirtBikeShadowGfx.fillStyle(shadowColor, softAlpha);
      fillRotatedEllipse(midX + 2, midY + 1, 108, 22, roadAngle);
      this.dirtBikeShadowGfx.fillStyle(shadowColor, midAlpha);
      fillRotatedEllipse(midX, midY, 92, 15, roadAngle);
      this.dirtBikeShadowGfx.fillStyle(shadowColor, contactAlpha);
      fillRotatedEllipse(rearX + 2, rearY, 27, 8, roadAngle, 18);
      fillRotatedEllipse(frontX - 2, frontY, 23, 7, roadAngle, 18);
      this.dirtBikeShadowGfx.fillEllipse(standX, standY + 1, 16, 6);
    }
    updateCameraLayout() {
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
      const visibleW = vw / zoom + 40;
      const visibleH = vh / zoom + 40;
      const bgScale = Math.max(visibleW / this.bgImage.width, visibleH / this.bgImage.height);
      this.bgImage.setPosition(centerX, centerY).setScale(bgScale);
    }
    getPointerWorldPoint(pointer) {
      const { x, y } = mapPointerToCanvas(
        pointer,
        this.game.canvas,
        this.scale.width,
        this.scale.height
      );
      return this.cameras.main.getWorldPoint(x, y);
    }
    bindInput() {
      this.input.on("pointerdown", (pointer) => {
        if (this.screenState !== "playing" || this.paused) return;
        unlockAndStartBgm();
        if (this.activeStone && this.activeStone.active && this.activeStone.explosive && !this.activeStone.exploded) {
          this.detonateStone(this.activeStone);
          return;
        }
        if (this.activeStone || this.stonesRemaining <= 0) return;
        const worldPt = this.getPointerWorldPoint(pointer);
        this.isDragging = true;
        this.dragStartX = worldPt.x;
        this.dragStartY = worldPt.y;
        this.pullX = 0;
        this.pullY = 0;
        this.setPlayerPose("aiming");
        this.refreshLoadedStone();
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.isDragging || this.screenState !== "playing" || this.paused) return;
        const worldPt = this.getPointerWorldPoint(pointer);
        let dx = worldPt.x - this.dragStartX;
        let dy = worldPt.y - this.dragStartY;
        const dist = Math.hypot(dx, dy);
        if (dist > MAX_PULL) {
          dx = dx / dist * MAX_PULL;
          dy = dy / dist * MAX_PULL;
        }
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
        if (dist >= 24 && this.screenState === "playing" && !this.activeStone && this.stonesRemaining > 0) {
          const vx = -this.pullX * LAUNCH_POWER;
          const vy = -this.pullY * LAUNCH_POWER;
          this.fireShot(vx, vy);
        } else {
          this.setPlayerPose("idle");
          this.refreshLoadedStone();
        }
        this.pullX = 0;
        this.pullY = 0;
      };
      this.input.on("pointerup", releasePointer);
      this.input.on("pointerupoutside", releasePointer);
      const isTypingInInput = () => {
        const tag = document.activeElement?.tagName;
        return tag === "INPUT" || tag === "TEXTAREA";
      };
      this.input.keyboard?.on("keydown-Q", () => {
        if (this.screenState === "playing" && !isTypingInInput()) this.usePowerUp("explosive");
      });
      this.input.keyboard?.on("keydown-W", () => {
        if (this.screenState === "playing" && !isTypingInInput()) this.usePowerUp("wind");
      });
      this.input.keyboard?.on("keydown-E", () => {
        if (this.screenState === "playing" && !isTypingInInput()) this.usePowerUp("smoke");
      });
      this.input.keyboard?.on("keydown-R", () => {
        if (this.screenState === "playing" && !isTypingInInput()) this.usePowerUp("ultimate");
      });
      this.input.keyboard?.on("keydown-SPACE", () => {
        if (this.screenState === "playing" && !isTypingInInput() && this.activeStone && this.activeStone.active && this.activeStone.explosive && !this.activeStone.exploded) {
          this.detonateStone(this.activeStone);
        }
      });
    }
    loadLevel(levelId, mode = "playing", reuseLayout = false) {
      const safeId = Math.max(1, Math.floor(levelId));
      if (!reuseLayout || this.currentLevel.id !== safeId) {
        this.currentLevel = generateLevel(safeId, this.lives);
      } else if (safeId >= 10 && this.lives < MAX_LIVES && this.currentLevel.mangoes.length > 0 && !this.currentLevel.mangoes.some((m) => m.healing)) {
        const nonSpecial = this.currentLevel.mangoes.filter((m) => !m.golden && !m.iron);
        const pool = nonSpecial.length > 0 ? nonSpecial : this.currentLevel.mangoes.filter((m) => !m.iron);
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
      this.setPlayerPose("idle");
      const bgKey = this.currentLevel.weather === "rainy" ? "bg_rainy" : "bg_sunny";
      this.bgImage.setTexture(bgKey);
      if (this.currentLevel.goldenWave) {
        this.bgImage.setTint(16770736);
      } else {
        this.bgImage.clearTint();
      }
      this.updateDirtBikeVisuals();
      this.updateCameraLayout();
      for (let i = 0; i < this.currentLevel.trees.length; i++) {
        const spec = this.currentLevel.trees[i];
        const sprite = this.add.image(spec.x, GROUND_Y + 10, "mango_tree").setOrigin(0.5, 0.96).setScale(spec.scale).setDepth(6);
        if (this.currentLevel.weather === "rainy") {
          sprite.setTint(14216949);
        }
        this.trees.push({
          sprite,
          x: spec.x,
          scale: spec.scale,
          phase: i * 1.45 + Math.random() * 1.2,
          swayAngle: 0
        });
      }
      const findNearestTreeIndex = (x) => {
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
      for (const spec of this.currentLevel.mangoes) {
        const isIron = Boolean(spec.iron);
        const isHealing = !isIron && Boolean(spec.healing);
        const isGolden = !isIron && !isHealing && Boolean(spec.golden);
        const sprite = this.add.image(spec.x, spec.y, isIron ? "mango_iron" : "mango").setOrigin(0.5, 0.16).setScale(isIron ? 0.245 : isHealing ? 0.25 : isGolden ? 0.255 : 0.23).setDepth(10);
        if (isHealing) {
          sprite.setTint(16752324);
        } else if (isGolden) {
          sprite.setTint(16773258);
        }
        let heartBadge;
        if (isHealing) {
          heartBadge = this.add.text(spec.x + 19, spec.y - 2, "\u2665", {
            fontFamily: "LilitaOne, sans-serif",
            fontSize: "24px",
            color: "#ff3b77",
            stroke: "#fff6df",
            strokeThickness: 5,
            resolution: getViewportMetrics().dpr
          }).setOrigin(0.5).setDepth(12);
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
          state: "hanging",
          golden: isGolden,
          healing: isHealing,
          iron: isIron,
          bounces: 0,
          noChain: false
        });
      }
      for (const spec of this.currentLevel.nests) {
        const sprite = this.add.sprite(spec.x, spec.y, "wasp_nest", 0).setOrigin(0.5, 0.78).setScale(0.34).setDepth(11);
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
          shieldPopTimer: 0
        });
      }
      this.refreshLoadedStone();
      this.emitState();
    }
    startGameFromTitle() {
      const save = getSave();
      this.lives = save.currentRunLives;
      this.runMangoesKnocked = save.currentRunMangoes;
      this.runNestsDestroyed = save.currentRunNests;
      const reuse = this.currentLevel.id === save.currentRunLevel;
      this.loadLevel(save.currentRunLevel, "playing", reuse);
    }
    startNewRun() {
      this.lives = MAX_LIVES;
      this.runMangoesKnocked = 0;
      this.runNestsDestroyed = 0;
      void setCurrentRunProgress(1, MAX_LIVES, 0, 0);
      this.loadLevel(1, "playing", false);
    }
    retryCurrentLevel() {
      if (this.lives <= 0) {
        this.startNewRun();
        return;
      }
      this.loadLevel(this.currentLevel.id, "playing", true);
    }
    startNextLevel() {
      const nextId = this.currentLevel.id + 1;
      void setCurrentRunProgress(nextId, this.lives, this.runMangoesKnocked, this.runNestsDestroyed);
      this.loadLevel(nextId, "playing", false);
    }
    returnToTitle() {
      this.screenState = "title";
      this.isDragging = false;
      this.pullX = 0;
      this.pullY = 0;
      this.playerPanicTimer = 0;
      this.playerHurtTimer = 0;
      this.throwArcTimer = 0;
      this.tweens.killTweensOf(this.playerSprite);
      this.playerSprite.clearTint();
      this.playerSprite.setRotation(0);
      this.setPlayerPose("idle");
      this.loadedStoneSprite.setVisible(false);
      this.emitState();
    }
    getPortraitState() {
      if (this.playerState === "victory") return "victory";
      if (this.playerState === "panic" || this.playerHurtTimer > 0) return "stung";
      return "normal";
    }
    setPlayerPose(pose) {
      const prevPortrait = this.getPortraitState();
      const wasPanic = this.playerState === "panic";
      this.playerState = pose;
      if (pose === "panic") {
        this.playerSprite.setOrigin(this.playerPanicOrigin[0], this.playerPanicOrigin[1]);
        this.playerSprite.setScale(1);
        this.playerSprite.setRotation(0);
        if (!wasPanic) {
          this.playerSprite.setPosition(PLAYER_X, GROUND_Y + 8);
        }
        this.playerSprite.anims.timeScale = 1.25;
        if (this.anims.exists("player_wasp_panic")) {
          this.playerSprite.play("player_wasp_panic", true);
        }
        if (this.sceneReady && this.getPortraitState() !== prevPortrait) {
          this.emitState();
        }
        return;
      }
      if (pose === "idle" && this.anims.exists("player_idle")) {
        this.playerSprite.setOrigin(this.playerIdleOrigin[0], this.playerIdleOrigin[1]);
        this.playerSprite.setScale(1);
        this.playerSprite.setRotation(0);
        this.playerSprite.setPosition(PLAYER_X, GROUND_Y + 6);
        this.playerSprite.anims.timeScale = 1;
        this.playerSprite.play("player_idle", true);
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
      this.playerSprite.setTexture("player", frameMap[pose]);
      this.playerSprite.setOrigin(0.5, 0.96);
      this.playerSprite.setScale(0.72);
      this.playerSprite.setRotation(0);
      this.playerSprite.setPosition(PLAYER_X, GROUND_Y + 4);
      if (pose === "release") {
        this.playerPoseTimer = 0.42;
        this.tweens.killTweensOf(this.playerSprite);
        this.playerSprite.setPosition(PLAYER_X + 12, GROUND_Y + 4);
        this.playerSprite.setRotation(0.065);
        this.tweens.add({
          targets: this.playerSprite,
          x: PLAYER_X,
          rotation: 0,
          duration: 240,
          ease: "Back.easeOut"
        });
      }
      if (this.sceneReady && this.getPortraitState() !== prevPortrait) {
        this.emitState();
      }
    }
    getHeldStonePosition() {
      if (this.isDragging) {
        const pullRatio = Math.min(1, Math.hypot(this.pullX, this.pullY) / MAX_PULL);
        return {
          x: PLAYER_X - 66 + this.pullX * 0.14 - pullRatio * 6,
          y: GROUND_Y - 110 + this.pullY * 0.14
        };
      }
      const idleBob = Math.sin(this.worldTime * 3.1) * 1.8;
      const idleSwayX = Math.sin(this.worldTime * 1.55) * 1.2;
      return {
        x: PLAYER_X - 30 + idleSwayX,
        y: GROUND_Y - 56 + idleBob
      };
    }
    refreshLoadedStone() {
      const show = this.screenState === "playing" && !this.activeStone && this.stonesRemaining > 0 && (this.isDragging || this.explosiveArmed);
      this.loadedStoneSprite.setVisible(show);
      this.loadedStoneSprite.setFrame(this.explosiveArmed ? 1 : 0);
      this.loadedStoneSprite.setScale(this.explosiveArmed ? 0.13 : 0.11);
      const pos = this.getHeldStonePosition();
      this.loadedStoneSprite.setPosition(pos.x, pos.y);
    }
    fireShot(vx, vy) {
      if (this.screenState !== "playing" || this.activeStone || this.stonesRemaining <= 0) {
        return false;
      }
      this.stonesRemaining -= 1;
      const isExplosive = this.explosiveArmed;
      this.explosiveArmed = false;
      this.shotCombo = 0;
      this.settleTimer = 0;
      const stoneSprite = this.add.sprite(THROW_ORIGIN_X, THROW_ORIGIN_Y, "stones", isExplosive ? 1 : 0).setOrigin(0.5, 0.74).setScale(isExplosive ? 0.14 : 0.12).setDepth(19);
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
        bouncedNests: /* @__PURE__ */ new Set()
      };
      this.throwArcTimer = 0.22;
      this.setPlayerPose("release");
      this.loadedStoneSprite.setVisible(false);
      playSfx("launch", { volume: 0.75, jitter: 0.08 });
      this.emitState();
      return true;
    }
    usePowerUp(type) {
      if (this.screenState !== "playing") return false;
      if (type === "explosive") {
        if (this.explosiveArmed) {
          this.explosiveArmed = false;
          this.powerUps.explosive += 1;
          playSfx("click");
          this.refreshLoadedStone();
          this.emitState();
          return true;
        }
        if (this.powerUps.explosive <= 0 || this.stonesRemaining <= 0) return false;
        this.powerUps.explosive -= 1;
        this.explosiveArmed = true;
        playSfx("click", { rate: 1.25 });
        this.spawnFloatingText(THROW_ORIGIN_X + 20, THROW_ORIGIN_Y - 58, "\xA1EXPLOSIVA LISTA!", "#ff7b1a");
        this.refreshLoadedStone();
        this.emitState();
        return true;
      }
      if (type === "wind") {
        if (this.powerUps.wind <= 0) return false;
        this.powerUps.wind -= 1;
        this.windGustTimer = 1.9;
        playSfx("wind", { volume: 0.8 });
        this.spawnFloatingText(690, 220, "\xA1R\xC1FAGA DE VIENTO!", "#5ce1ff");
        for (const w of this.wasps) {
          w.blownAway = true;
          w.vx = 720;
          w.vy = -180 + (Math.random() - 0.5) * 160;
        }
        this.playerPanicTimer = Math.min(this.playerPanicTimer, 0.35);
        if (this.activeStone && this.activeStone.active) {
          this.activeStone.vx += 240;
          this.activeStone.vy -= 85;
        }
        const hanging = this.mangoes.filter((m) => m.state === "hanging" && !m.iron);
        const knockCount = this.currentLevel.weather === "rainy" ? 2 : 1;
        for (let i = 0; i < Math.min(knockCount, hanging.length); i++) {
          const m = hanging[i];
          this.knockMango(m, 230 + Math.random() * 110, -110, false);
        }
        for (const m of this.mangoes) {
          if (m.state === "hanging" && m.iron) {
            this.showIronImmunityFeedback(m);
          }
        }
        this.emitState();
        return true;
      }
      if (type === "smoke") {
        if (this.powerUps.smoke <= 0 || this.smokeTimer > 0) return false;
        this.powerUps.smoke -= 1;
        this.smokeTimer = 12;
        playSfx("smoke", { volume: 0.8 });
        this.spawnFloatingText(PLAYER_X + 40, GROUND_Y - 190, "\xA1HUMO PROTECTOR!", "#e9e1ff");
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
      if (type === "ultimate") {
        if (this.powerUps.ultimate <= 0 || this.ultimateTimer > 0) return false;
        this.powerUps.ultimate -= 1;
        this.ultimateTimer = 1.45;
        this.shotCombo = 0;
        playSfx("wind", { volume: 0.9, rate: 0.9 });
        playSfx("explosion", { volume: 0.85, rate: 1.05 });
        playSfx("star", { volume: 0.75, rate: 1.1 });
        this.cameras.main.shake(320, 0.015);
        this.cameras.main.flash(280, 255, 224, 102, false);
        this.spawnFloatingText(760, 175, "\xA1TORMENTA TROPICAL!", "#ffe854");
        for (const w of this.wasps) {
          w.blownAway = true;
          w.vx = 780;
          w.vy = -220 + (Math.random() - 0.5) * 180;
        }
        this.playerPanicTimer = 0;
        if (this.playerState === "panic") {
          this.setPlayerPose("idle");
        }
        const candidates = [];
        for (const m of this.mangoes) {
          if (m.state === "hanging") {
            if (m.iron) {
              this.showIronImmunityFeedback(m);
              continue;
            }
            candidates.push({ kind: "mango", mango: m, x: m.x, y: m.y });
          }
        }
        for (const n of this.nests) {
          if (!n.destroyed) {
            candidates.push({ kind: "nest", nest: n, x: n.x, y: n.y - 10 });
          }
        }
        for (let i = candidates.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = candidates[i];
          candidates[i] = candidates[j];
          candidates[j] = tmp;
        }
        const chosen = candidates.slice(0, MAX_ULTIMATE_TARGETS).sort((a, b) => a.x - b.x);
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
            targetMango: target.kind === "mango" ? target.mango : null,
            targetNest: target.kind === "nest" ? target.nest : null,
            impacted: false
          });
        });
        this.emitState();
        return true;
      }
      return false;
    }
    updateStormBolts(dt) {
      if (this.stormBolts.length === 0) return;
      for (let i = this.stormBolts.length - 1; i >= 0; i--) {
        const b = this.stormBolts[i];
        if (b.delay > 0) {
          b.delay -= dt;
          continue;
        }
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (Math.random() < dt * 45) {
          this.particles.push({
            x: b.x + (Math.random() - 0.5) * 10,
            y: b.y + (Math.random() - 0.5) * 10,
            vx: -b.vx * 0.12 + (Math.random() - 0.5) * 60,
            vy: -b.vy * 0.12 - 20,
            size: 5 + Math.random() * 5,
            color: Math.random() > 0.35 ? 16769095 : 16743194,
            alpha: 0.95,
            life: 0,
            maxLife: 0.32,
            gravity: -20
          });
        }
        if (b.y >= b.targetY) {
          b.impacted = true;
          playSfx("explosion", { volume: 0.55, rate: 1.15 + Math.random() * 0.2 });
          this.cameras.main.shake(120, 7e-3);
          if (b.targetMango) {
            this.spawnSplash(b.targetX, b.targetY, 16769095, 16);
            this.spawnSplash(b.targetX, b.targetY, 16743194, 10);
            if (b.targetMango.state === "hanging" && !b.targetMango.iron) {
              this.knockMango(b.targetMango, 160 + Math.random() * 140, -140, false, true);
            }
          } else if (b.targetNest && !b.targetNest.destroyed) {
            if (b.targetNest.shielded) {
              this.spawnSplash(b.targetX, b.targetY, 16769095, 8);
              this.deflectExplosionOnNest(b.targetNest);
            } else {
              this.spawnSplash(b.targetX, b.targetY, 16769095, 14);
              this.spawnSplash(b.targetX, b.targetY, 16743194, 8);
              this.destroyWaspNest(b.targetNest);
            }
            this.emitState();
          } else {
            this.spawnSplash(b.targetX, b.targetY, 16769095, 12);
          }
          this.stormBolts.splice(i, 1);
        }
      }
      if (this.stormBolts.length === 0 && this.ultimateTimer <= 0) {
        this.emitState();
      }
    }
    update(_time, deltaMs) {
      if (this.paused) return;
      const dt = Math.min(deltaMs / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.worldTime += dt;
      if (this.playerPoseTimer > 0) {
        this.playerPoseTimer -= dt;
        if (this.playerPoseTimer <= 0 && this.playerState === "release") {
          this.setPlayerPose("idle");
        }
      }
      if (this.playerState === "panic") {
        if (this.screenState === "playing") {
          this.playerPanicTimer = Math.max(0, this.playerPanicTimer - dt);
          if (this.playerPanicTimer <= 0) {
            this.setPlayerPose("idle");
          }
        }
        if (this.playerState === "panic" && !this.tweens.isTweening(this.playerSprite)) {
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
            this.playerSprite.setTint(16731469);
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
            color: 15394047,
            alpha: 0.45,
            life: 0,
            maxLife: 1.4,
            gravity: -15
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
      const ambientWind = this.currentLevel.weather === "sunny" ? 0 : this.currentLevel.windAccel;
      const effectiveWind = ambientWind + (this.windGustTimer > 0 ? 220 : 0);
      const absWind = Math.abs(effectiveWind);
      const isCalm = absWind < 0.5;
      if (this.playerState === "idle" && !this.tweens.isTweening(this.playerSprite)) {
        if (this.anims.exists("player_idle")) {
          const windLean = isCalm ? 0 : import_phaser.default.Math.Clamp(effectiveWind * 12e-5, -0.012, 0.012);
          const breezePulse = isCalm ? 0 : Math.sin(this.worldTime * 2.4) * 4e-3;
          this.playerSprite.setRotation(windLean + breezePulse);
        } else {
          const breath = Math.sin(this.worldTime * 3.1);
          this.playerSprite.setScale(0.72 * (1 - breath * 0.012), 0.72 * (1 + breath * 0.018));
          this.playerSprite.setRotation(Math.sin(this.worldTime * 1.55) * 0.018);
        }
      }
      this.updateTrees(effectiveWind);
      this.updateMangoes(dt, effectiveWind);
      const windNorm = isCalm ? 0 : import_phaser.default.Math.Clamp(absWind / 55, 0.14, 1.8);
      const nestWindTilt = isCalm ? 0 : import_phaser.default.Math.Clamp(effectiveWind * 11e-4, -0.11, 0.14);
      for (const n of this.nests) {
        if (n.destroyed) continue;
        const tree = n.treeIndex >= 0 ? this.trees[n.treeIndex] : void 0;
        const heightAboveRoot = GROUND_Y + 10 - n.anchorY;
        const canopyDx = tree ? Math.sin(tree.swayAngle) * heightAboveRoot : 0;
        const canopyDy = tree ? (1 - Math.cos(tree.swayAngle)) * heightAboveRoot : 0;
        n.x = n.anchorX + canopyDx;
        n.y = n.anchorY + canopyDy;
        n.sprite.setPosition(n.x, n.y);
        const swayAmp = isCalm ? 0.01 : 0.045 + windNorm * 0.055 + (this.windGustTimer > 0 ? 0.14 : 0);
        const swayFreq = isCalm ? 1.15 : 2.1 + windNorm * 0.9;
        const sway = Math.sin(this.worldTime * swayFreq + n.phase) * swayAmp + nestWindTilt;
        n.sprite.setRotation(sway);
        if (n.shieldPopTimer > 0) {
          n.shieldPopTimer = Math.max(0, n.shieldPopTimer - dt);
        }
      }
      this.updateStone(dt, effectiveWind);
      this.updateWasps(dt);
      this.updateParticles(dt);
      this.updateWindAtmosphere(dt, effectiveWind);
      if (this.currentLevel.weather === "rainy") {
        this.updateRain(dt, effectiveWind);
      }
      if (this.screenState === "playing") {
        this.checkRoundResolution(dt);
      }
      this.drawRiverEffects();
      this.drawWindAtmosphere(effectiveWind);
      this.drawGrassTufts(effectiveWind);
      this.drawAimAndTrajectory(effectiveWind);
      this.drawFx();
      this.drawWeather(effectiveWind);
    }
    updateTrees(effectiveWind) {
      const isRainy = this.currentLevel.weather === "rainy";
      const absWind = Math.abs(effectiveWind);
      if (absWind < 0.5) {
        for (const t of this.trees) {
          t.swayAngle = 0;
          t.sprite.setRotation(0);
        }
        return;
      }
      const windNorm = import_phaser.default.Math.Clamp(absWind / 55, 0.14, 1.8);
      const windBias = import_phaser.default.Math.Clamp(effectiveWind * 52e-5, -0.04, 0.052);
      const swayAmp = (7e-3 + windNorm * 0.013) * (isRainy ? 1.2 : 1);
      const swayFreq = 1.55 + windNorm * 1.1;
      for (const t of this.trees) {
        const primary = Math.sin(this.worldTime * swayFreq + t.phase) * swayAmp;
        const secondary = Math.sin(this.worldTime * swayFreq * 2.15 + t.phase * 1.7) * (swayAmp * 0.3);
        t.swayAngle = windBias + primary + secondary;
        t.sprite.setRotation(t.swayAngle);
      }
    }
    updateMangoes(dt, effectiveWind) {
      const isRainy = this.currentLevel.weather === "rainy";
      const absWind = Math.abs(effectiveWind);
      const isCalm = absWind < 0.5;
      const windNorm = isCalm ? 0 : import_phaser.default.Math.Clamp(absWind / 55, 0.14, 1.8);
      for (const m of this.mangoes) {
        if (m.state === "hanging") {
          const tree = m.treeIndex >= 0 ? this.trees[m.treeIndex] : void 0;
          const heightAboveRoot = GROUND_Y + 10 - m.anchorY;
          const canopyDx = tree ? Math.sin(tree.swayAngle) * heightAboveRoot : 0;
          const canopyDy = tree ? (1 - Math.cos(tree.swayAngle)) * heightAboveRoot : 0;
          const stemX = m.anchorX + canopyDx;
          const stemY = m.anchorY + canopyDy;
          m.sprite.setPosition(stemX, stemY);
          const baseSway = isCalm ? isRainy ? 0.022 : 0.01 : (isRainy ? 0.12 : 0.065) + windNorm * 0.065 + (this.windGustTimer > 0 ? 0.22 : 0);
          const swayAmp = m.iron ? baseSway * 0.25 : baseSway;
          const windTilt = isCalm ? 0 : -import_phaser.default.Math.Clamp(effectiveWind * (m.iron ? 3e-4 : 18e-4), -0.22, 0.28);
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
            if (Math.random() < dt * 2.4) {
              this.particles.push({
                x: m.x + (Math.random() - 0.5) * 34,
                y: m.y + (Math.random() - 0.5) * 28,
                vx: (Math.random() - 0.5) * 18,
                vy: -32 - Math.random() * 24,
                size: 3 + Math.random() * 2.5,
                color: Math.random() < 0.65 ? 16743074 : 16769154,
                alpha: 0.9,
                life: 0,
                maxLife: 0.65 + Math.random() * 0.3,
                gravity: -12
              });
            }
          }
        } else if (m.state === "falling") {
          m.vy += GRAVITY * (m.iron ? 1.25 : 1) * dt;
          m.vx += effectiveWind * (m.iron ? 0.1 : 0.4) * dt;
          m.x += m.vx * dt;
          m.y += m.vy * dt;
          m.sprite.setPosition(m.x, m.y);
          m.sprite.rotation += m.rotSpeed * dt;
          if (!m.noChain) {
            const chainRadius = isRainy ? 56 : 44;
            for (const other of this.mangoes) {
              if (other.state === "hanging" && !other.iron) {
                const d = Math.hypot(m.x - other.x, m.y - other.y);
                if (d < chainRadius) {
                  this.knockMango(other, m.vx * 0.65 + (Math.random() - 0.5) * 90, -80, true);
                }
              }
            }
          }
          if (m.y >= GROUND_Y - 14) {
            m.y = GROUND_Y - 14;
            if (m.bounces < (m.iron ? 1 : isRainy ? 2 : 1) && Math.abs(m.vy) > 120) {
              m.vy = -m.vy * (m.iron ? 0.26 : isRainy ? 0.48 : 0.34);
              m.vx *= m.iron ? 0.62 : isRainy ? 0.92 : 0.72;
              m.bounces += 1;
              if (m.iron) {
                playSfx("iron_clang", { volume: 0.48, rate: 0.78, jitter: 0.08 });
                this.spawnSplash(m.x, GROUND_Y - 6, 13358561, 6);
              } else {
                playSfx("thud", { volume: 0.5, jitter: 0.12 });
                this.spawnSplash(m.x, GROUND_Y - 6, isRainy ? 9167615 : 8308816, 5);
              }
            } else {
              m.state = "collected";
              m.sprite.setVisible(false);
              this.spawnSplash(
                m.x,
                GROUND_Y - 12,
                m.iron ? 14412542 : m.healing ? 16739229 : 16760358,
                8
              );
              this.emitState();
            }
          }
        }
      }
    }
    showIronImmunityFeedback(m) {
      if (m.state !== "hanging" || !m.iron) return;
      playSfx("iron_clang", { volume: 0.52, rate: 1.38, jitter: 0.06 });
      this.spawnSplash(m.x, m.y, 14871807, 7);
      this.spawnSplash(m.x, m.y, 9741240, 5);
      this.spawnFloatingText(m.x, m.y - 26, "\xA1INMUNE!", "#dbeafe");
      this.tweens.killTweensOf(m.sprite);
      m.sprite.setScale(0.245);
      this.tweens.add({
        targets: m.sprite,
        scaleX: 0.275,
        scaleY: 0.22,
        duration: 85,
        yoyo: true,
        ease: "Quad.easeOut"
      });
    }
    knockMango(m, impulseX, impulseY, isChain, noChain = false) {
      if (m.state !== "hanging") return;
      m.state = "falling";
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
            this.runNestsDestroyed
          );
          playSfx("heal", { volume: 0.88 });
          this.spawnHeartParticles(m.x, m.y, 7);
          this.spawnSplash(m.x, m.y, 16735370, 12);
          this.spawnSplash(m.x, m.y - 8, 16769126, 6);
          this.spawnFloatingText(m.x, m.y - 26, "+1 VIDA \u2665", "#ff6b9d");
        } else {
          playSfx("heal", { volume: 0.78, rate: 1.12 });
          this.spawnHeartParticles(m.x, m.y, 5);
          this.spawnSplash(m.x, m.y, 16745889, 10);
          this.spawnSplash(m.x, m.y - 8, 16769126, 8);
          this.spawnFloatingText(m.x, m.y - 26, "\xA1VIDA LLENA!", "#ffe066");
        }
        this.emitState();
        return;
      }
      if (m.iron) {
        playSfx("iron_clang", { volume: 0.9, rate: 0.96 + Math.min(this.shotCombo, 4) * 0.05 });
        this.spawnSplash(m.x, m.y, 16317180, 10);
        this.spawnSplash(m.x, m.y, 16765286, 8);
        this.spawnSplash(m.x, m.y, 9741240, 6);
        const label2 = this.shotCombo >= 2 ? `\xA1CLANG! x${this.shotCombo}` : "\xA1CLANG!";
        this.spawnFloatingText(m.x, m.y - 24, label2, "#dbeafe");
        this.emitState();
        return;
      }
      playSfx("plof", { volume: 0.85, rate: 0.95 + Math.min(this.shotCombo, 5) * 0.08 });
      this.spawnSplash(m.x, m.y, 16756249, 10);
      this.spawnSplash(m.x, m.y - 10, 3916884, 4);
      const label = this.shotCombo >= 2 ? `\xA1PLOF! x${this.shotCombo}` : isChain ? "\xA1CADENA!" : "\xA1PLOF!";
      this.spawnFloatingText(m.x, m.y - 24, label, m.golden ? "#ffe854" : "#ffcf33");
      this.emitState();
    }
    updateStone(dt, effectiveWind) {
      const stone = this.activeStone;
      if (!stone || !stone.active) return;
      stone.age += dt;
      stone.vx += effectiveWind * dt;
      stone.vy += GRAVITY * dt;
      stone.x += stone.vx * dt;
      stone.y += stone.vy * dt;
      stone.sprite.setPosition(stone.x, stone.y);
      stone.sprite.rotation += stone.vx * 0.015 * dt;
      if (stone.explosive && Math.random() < dt * 32) {
        this.particles.push({
          x: stone.x,
          y: stone.y,
          vx: -stone.vx * 0.1 + (Math.random() - 0.5) * 50,
          vy: -stone.vy * 0.1 - 30,
          size: 5 + Math.random() * 5,
          color: Math.random() > 0.4 ? 16743194 : 16769095,
          alpha: 0.95,
          life: 0,
          maxLife: 0.35,
          gravity: -40
        });
      }
      const isRainy = this.currentLevel.weather === "rainy";
      const mangoHitRadius = isRainy ? 50 : 42;
      for (const m of this.mangoes) {
        if (m.state !== "hanging") continue;
        const dist = Math.hypot(stone.x - m.x, stone.y - m.y);
        if (dist < mangoHitRadius) {
          if (stone.explosive) {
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
          if (isRainy) {
            for (const near of this.mangoes) {
              if (near.state === "hanging" && !near.iron && Math.hypot(near.x - m.x, near.y - m.y) < 105) {
                this.knockMango(near, 90 + Math.random() * 70, -65, true);
              }
            }
          }
        }
      }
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
            let nx;
            let ny;
            if (bubbleDist > 1e-3) {
              nx = dx / bubbleDist;
              ny = dy / bubbleDist;
            } else {
              const spd = Math.hypot(stone.vx, stone.vy) || 1;
              nx = -stone.vx / spd;
              ny = -stone.vy / spd;
            }
            stone.x = bubbleCx + nx * (bubbleHitRadius + 4);
            stone.y = bubbleCy + ny * (bubbleHitRadius + 4);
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
            this.spawnSplash(stone.x, stone.y, 10418175, 6);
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
      if (stone.y >= GROUND_Y - 8) {
        if (stone.explosive) {
          this.detonateStone(stone);
          return;
        }
        stone.y = GROUND_Y - 8;
        playSfx("thud", { volume: 0.55 });
        this.spawnSplash(stone.x, GROUND_Y - 4, 9203014, 7);
        this.finishStoneFlight();
        return;
      }
      if (stone.x > WORLD_WIDTH + 120 || stone.x < -120 || stone.age > 5.5) {
        this.finishStoneFlight();
      }
    }
    detonateStone(stone) {
      if (stone.exploded) return;
      stone.exploded = true;
      playSfx("explosion", { volume: 0.9 });
      this.cameras.main.shake(220, 0.011);
      const blastRadius = 205;
      this.spawnSplash(stone.x, stone.y, 16739098, 24);
      this.spawnSplash(stone.x, stone.y, 16769095, 16);
      this.spawnFloatingText(stone.x, stone.y - 34, "\xA1BOOM!", "#ff6b1a");
      for (const m of this.mangoes) {
        if (m.state === "hanging") {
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
    deflectExplosionOnNest(n) {
      if (n.destroyed || !n.shielded) return;
      n.shielded = false;
      n.shieldPopTimer = 0.42;
      playSfx("plof", { volume: 0.65, rate: 1.55 });
      playSfx("star", { volume: 0.45, rate: 1.45 });
      const cx = n.x;
      const cy = n.y - 6;
      const bubbleRadius = 52;
      for (let i = 0; i < 16; i++) {
        const ang = i / 16 * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
        const spd = 95 + Math.random() * 145;
        this.particles.push({
          x: cx + Math.cos(ang) * bubbleRadius * (0.85 + Math.random() * 0.2),
          y: cy + Math.sin(ang) * bubbleRadius * (0.85 + Math.random() * 0.2),
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 25,
          size: 4 + Math.random() * 4.5,
          color: i % 3 === 0 ? 16777215 : i % 2 === 0 ? 10418175 : 5105919,
          alpha: 0.95,
          life: 0,
          maxLife: 0.38 + Math.random() * 0.22,
          gravity: 190
        });
      }
      this.spawnSplash(cx, cy, 5105919, 10);
      this.spawnSplash(cx, cy, 14744831, 6);
      this.spawnFloatingText(n.x, n.y - 72, "\xA1BURBUJA ROTA!", "#70f3ff");
      this.tweens.killTweensOf(n.sprite);
      n.sprite.setScale(0.34);
      this.tweens.add({
        targets: n.sprite,
        scaleX: 0.37,
        scaleY: 0.31,
        duration: 90,
        yoyo: true,
        ease: "Quad.easeOut"
      });
    }
    destroyWaspNest(n) {
      if (n.destroyed) return;
      n.destroyed = true;
      n.disturbed = true;
      this.runNestsDestroyed += 1;
      this.spawnSplash(n.x, n.y - 22, 13936490, 16);
      this.spawnSplash(n.x, n.y - 22, 9067058, 12);
      this.spawnSplash(n.x, n.y - 22, 16747556, 10);
      this.spawnFloatingText(n.x, n.y - 64, "\xA1NIDO DESTRUIDO!", "#7dff8b");
      n.sprite.setFrame(1);
      this.tweens.add({
        targets: n.sprite,
        scaleX: n.sprite.scaleX * 1.25,
        scaleY: n.sprite.scaleY * 0.45,
        alpha: 0,
        angle: (Math.random() > 0.5 ? 1 : -1) * 28,
        duration: 240,
        ease: "Cubic.easeOut",
        onComplete: () => {
          if (n.sprite.active) {
            n.sprite.setVisible(false);
          }
        }
      });
    }
    triggerWaspNest(n) {
      if (n.disturbed) return;
      n.disturbed = true;
      n.sprite.setFrame(1);
      this.spawnSplash(n.x, n.y, 13936490, 10);
      const protectedBySmoke = this.smokeTimer > 0;
      if (protectedBySmoke) {
        playSfx("smoke", { volume: 0.7 });
        this.spawnFloatingText(n.x, n.y - 40, "\xA1AVISPAS CALMADAS!", "#e5dcff");
      } else {
        playSfx("wasp", { volume: 0.8 });
        this.cameras.main.shake(180, 8e-3);
        this.spawnFloatingText(n.x, n.y - 40, "\xA1AVISPAS!", "#ff4d4d");
        this.emitState();
      }
      const swarmId = this.nextSwarmId++;
      for (let i = 0; i < 5; i++) {
        const ws = this.add.sprite(n.x + (Math.random() - 0.5) * 30, n.y + (Math.random() - 0.5) * 30, "wasp", 0).setOrigin(0.5, 0.7).setScale(0.22).setDepth(22);
        ws.play("wasp_fly");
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
          orbitPhase: Math.random() * Math.PI * 2
        });
      }
    }
    handlePlayerStungByWasp(x, y) {
      if (this.screenState !== "playing") return;
      this.lives = Math.max(0, this.lives - 1);
      this.playerHurtTimer = 0.7;
      this.playerPanicTimer = Math.max(this.playerPanicTimer, 1.8);
      this.setPlayerPose("panic");
      this.playerSprite.setTint(16731469);
      this.tweens.killTweensOf(this.playerSprite);
      this.playerSprite.setPosition(PLAYER_X, GROUND_Y + 8);
      this.tweens.add({
        targets: this.playerSprite,
        x: PLAYER_X - 18,
        y: GROUND_Y - 10,
        duration: 95,
        yoyo: true,
        ease: "Quad.easeOut",
        onComplete: () => {
          if (this.playerSprite.active) {
            this.playerSprite.setPosition(
              PLAYER_X,
              this.playerState === "panic" ? GROUND_Y + 8 : GROUND_Y + 4
            );
          }
        }
      });
      this.cameras.main.shake(260, 0.014);
      this.cameras.main.flash(220, 255, 65, 65, false);
      playSfx("wasp", { volume: 0.95, rate: 1.18 });
      playSfx("thud", { volume: 0.75, rate: 0.85 });
      this.spawnSplash(x, y, 16726843, 14);
      this.spawnSplash(PLAYER_X, GROUND_Y - 90, 16769095, 8);
      this.spawnFloatingText(PLAYER_X + 22, GROUND_Y - 175, "\xA1PICADURA! -1 \u2665", "#ff4757");
      if (this.lives <= 0) {
        this.isDragging = false;
        this.pullX = 0;
        this.pullY = 0;
        void this.resolveLevel(false, "wasp_sting");
      } else {
        void setCurrentRunProgress(
          this.currentLevel.id,
          this.lives,
          this.runMangoesKnocked,
          this.runNestsDestroyed
        );
        this.emitState();
      }
    }
    updateWasps(dt) {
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
          if (this.screenState === "playing") {
            const distToPlayer = Math.hypot(w.x - PLAYER_X, w.y - (GROUND_Y - 88));
            if (distToPlayer < 135 && this.smokeTimer <= 0 && !this.isDragging) {
              this.playerPanicTimer = Math.max(this.playerPanicTimer, 0.45);
              if (this.playerState !== "panic") {
                this.setPlayerPose("panic");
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
    finishStoneFlight() {
      if (!this.activeStone) return;
      this.activeStone.active = false;
      this.activeStone.sprite.destroy();
      this.activeStone = null;
      this.settleTimer = 0.55;
      this.refreshLoadedStone();
      this.emitState();
    }
    checkRoundResolution(dt) {
      if (this.activeStone || this.stormBolts.length > 0) return;
      const hangingCount = this.mangoes.filter((m) => m.state === "hanging").length;
      const fallingCount = this.mangoes.filter((m) => m.state === "falling").length;
      if (hangingCount === 0 && fallingCount === 0) {
        void this.resolveLevel(true);
        return;
      }
      if (this.stonesRemaining <= 0 && fallingCount === 0) {
        if (this.settleTimer > 0) {
          this.settleTimer -= dt;
          return;
        }
        void this.resolveLevel(false, "out_of_stones");
      }
    }
    async resolveLevel(won, lossReason) {
      if (this.screenState !== "playing") return;
      this.screenState = "gameover";
      this.isDragging = false;
      this.pullX = 0;
      this.pullY = 0;
      this.loadedStoneSprite.setVisible(false);
      if (!won && lossReason === "out_of_stones") {
        this.lives = Math.max(0, this.lives - 1);
      }
      const isGameOver = !won && this.lives <= 0;
      const mangoesTotal = this.mangoes.length;
      const mangoesKnocked = this.mangoes.filter((m) => m.state !== "hanging").length;
      const mangoesRemaining = Math.max(0, mangoesTotal - mangoesKnocked);
      const nestsTotal = this.nests.length;
      const nestsDestroyed = this.nests.filter((n) => n.destroyed).length;
      let stars = 0;
      if (won) {
        this.setPlayerPose("victory");
        stars = this.stonesRemaining >= 2 || this.stonesRemaining >= 1 && this.stungSwarms.size === 0 ? 3 : this.stonesRemaining >= 1 || this.stungSwarms.size === 0 ? 2 : 1;
        playSfx("victory", { volume: 0.85 });
        if (stars >= 2) {
          this.time.delayedCall(260, () => playSfx("star", { volume: 0.7 }));
        }
      } else {
        playSfx("defeat", { volume: 0.85 });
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
          totalRunNests
        );
        isNewRecord = rec.isNewRecord;
        maxLevelReached = rec.maxLevelReached;
      } else if (isGameOver) {
        await setCurrentRunProgress(1, MAX_LIVES, 0, 0);
        maxLevelReached = getSave().maxLevelReached;
      } else {
        await setCurrentRunProgress(
          this.currentLevel.id,
          this.lives,
          totalRunMangoes,
          totalRunNests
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
        isNewRecord
      });
    }
    spawnSplash(x, y, color, count) {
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
          gravity: 460
        });
      }
    }
    spawnFloatingText(x, y, message, color) {
      const txt = this.add.text(x, y, message, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "30px",
        color,
        stroke: "#4a2612",
        strokeThickness: 6,
        resolution: getViewportMetrics().dpr
      }).setOrigin(0.5).setDepth(30);
      this.tweens.add({
        targets: txt,
        y: y - 58,
        alpha: 0,
        scale: 1.15,
        duration: 950,
        ease: "Cubic.easeOut",
        onComplete: () => txt.destroy()
      });
    }
    spawnHeartParticles(x, y, count) {
      const colors = ["#ff477e", "#ff85a1", "#ffb3c6", "#ffe066"];
      const dpr = getViewportMetrics().dpr;
      for (let i = 0; i < count; i++) {
        const ang = -Math.PI * 0.5 + (Math.random() - 0.5) * Math.PI * 1.15;
        const dist = 42 + Math.random() * 58;
        const color = colors[i % colors.length];
        const heart = this.add.text(x + (Math.random() - 0.5) * 18, y + (Math.random() - 0.5) * 14, "\u2665", {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: `${18 + Math.floor(Math.random() * 10)}px`,
          color,
          stroke: "#590d22",
          strokeThickness: 4,
          resolution: dpr
        }).setOrigin(0.5).setDepth(29);
        this.tweens.add({
          targets: heart,
          x: heart.x + Math.cos(ang) * dist,
          y: heart.y + Math.sin(ang) * dist - 24,
          alpha: 0,
          scale: 1.3,
          duration: 720 + Math.random() * 240,
          ease: "Cubic.easeOut",
          onComplete: () => heart.destroy()
        });
      }
    }
    updateParticles(dt) {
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
    updateWindAtmosphere(dt, effectiveWind) {
      const absWind = Math.abs(effectiveWind);
      if (absWind < 0.5) return;
      const windDir = effectiveWind < -0.5 ? -1 : 1;
      const windNorm = import_phaser.default.Math.Clamp(absWind / 55, 0.14, 1.8);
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
          if (s.layer === "back") {
            s.y = 65 + Math.random() * 290;
          } else {
            s.y = 115 + Math.random() * (GROUND_Y - 210);
          }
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
        const flutterY = lf.kind === "leaf" ? Math.sin(lf.flutterPhase) * (24 + windNorm * 18) : Math.sin(lf.flutterPhase * 0.7) * 14;
        lf.y += (lf.vyBase + flutterY) * dt;
        const wrappedX = windDir > 0 && lf.x > WORLD_WIDTH + 75 || windDir < 0 && lf.x < -75;
        const hitGround = lf.y > GROUND_Y - 8 || lf.y < 30;
        if (wrappedX || hitGround) {
          if (lf.kind === "leaf" && this.trees.length > 0 && Math.random() < 0.42) {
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
    drawWindAtmosphere(effectiveWind) {
      this.windBackGfx.clear();
      this.windFrontGfx.clear();
      const absWind = Math.abs(effectiveWind);
      if (absWind < 0.5) return;
      const windDir = effectiveWind < -0.5 ? -1 : 1;
      const windNorm = import_phaser.default.Math.Clamp(absWind / 55, 0.14, 1.8);
      const isRainy = this.currentLevel.weather === "rainy";
      const isGolden = Boolean(this.currentLevel.goldenWave);
      const streakColor = isRainy ? 14283519 : isGolden ? 16775388 : 16777215;
      const streakHaloColor = isRainy ? 5210009 : isGolden ? 13079098 : 6203596;
      const strengthAlpha = 0.78 + Math.min(0.45, windNorm * 0.42);
      const segments = 10;
      for (const s of this.windStreaks) {
        const gfx = s.layer === "back" ? this.windBackGfx : this.windFrontGfx;
        const lifeNorm = import_phaser.default.Math.Clamp(s.life / s.maxLife, 0, 1);
        const env = Math.sin(lifeNorm * Math.PI);
        const baseAlpha = Math.min(0.76, s.alpha * strengthAlpha * env);
        if (baseAlpha <= 0.015) continue;
        const curLen = s.length * (0.82 + windNorm * 0.36);
        const amp = s.amp * (0.82 + Math.min(0.5, windNorm * 0.25));
        const pts = [];
        for (let i = 0; i <= segments; i++) {
          const t = i / segments;
          const px = s.x - windDir * (1 - t) * curLen;
          const envelope = 0.35 + 0.65 * Math.sin(t * Math.PI);
          const wave = Math.sin(t * Math.PI * 2 * s.waves + s.phase + this.worldTime * (2.6 + windNorm)) * amp;
          pts.push({ x: px, y: s.y + wave * envelope });
        }
        gfx.lineStyle(s.thickness + 2.2, streakHaloColor, baseAlpha * 0.22);
        gfx.beginPath();
        gfx.moveTo(pts[0].x, pts[0].y + 1);
        for (let i = 1; i <= segments; i++) {
          gfx.lineTo(pts[i].x, pts[i].y + 1);
        }
        gfx.strokePath();
        for (let i = 0; i < segments; i++) {
          const midT = (i + 0.5) / segments;
          const taper = Math.sin(midT * Math.PI);
          const segW = Math.max(1, s.thickness * (0.35 + 0.65 * taper));
          const segA = baseAlpha * (0.32 + 0.68 * taper);
          gfx.lineStyle(segW, streakColor, segA);
          gfx.beginPath();
          gfx.moveTo(pts[i].x, pts[i].y);
          gfx.lineTo(pts[i + 1].x, pts[i + 1].y);
          gfx.strokePath();
        }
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
      const pollenColor = isRainy ? 14283519 : isGolden ? 16771212 : 16775382;
      for (const lf of this.windLeaves) {
        const gfx = lf.layer === "back" ? this.windBackGfx : this.windFrontGfx;
        if (lf.kind === "pollen") {
          const twinkle = 0.65 + 0.35 * Math.sin(lf.flutterPhase * 1.4);
          gfx.fillStyle(pollenColor, lf.alpha * twinkle * (isRainy ? 0.55 : 0.92));
          gfx.fillCircle(lf.x, lf.y, lf.size);
          continue;
        }
        const cosA = Math.cos(lf.angle);
        const sinA = Math.sin(lf.angle);
        const rx = lf.size * 1.35;
        const ry = Math.max(2, lf.size * 0.62 * (0.45 + 0.55 * Math.abs(Math.cos(lf.flutterPhase))));
        const leafColor = isRainy ? 4558410 : lf.color;
        const localPts = [
          { x: -rx, y: 0 },
          { x: -rx * 0.35, y: -ry },
          { x: rx * 0.4, y: -ry * 0.78 },
          { x: rx, y: 0 },
          { x: rx * 0.4, y: ry * 0.78 },
          { x: -rx * 0.35, y: ry }
        ];
        const worldPts = localPts.map(
          (p) => new import_phaser.default.Math.Vector2(
            lf.x + p.x * cosA - p.y * sinA,
            lf.y + p.x * sinA + p.y * cosA
          )
        );
        gfx.fillStyle(leafColor, lf.alpha);
        gfx.fillPoints(worldPts, true);
        gfx.lineStyle(1.2, 1985046, lf.alpha * 0.65);
        gfx.strokePoints(worldPts, true, true);
        gfx.lineStyle(1.1, lf.highlight, lf.alpha * 0.7);
        gfx.beginPath();
        gfx.moveTo(lf.x - rx * 0.7 * cosA, lf.y - rx * 0.7 * sinA);
        gfx.lineTo(lf.x + rx * 0.75 * cosA, lf.y + rx * 0.75 * sinA);
        gfx.strokePath();
      }
    }
    drawGrassTufts(effectiveWind) {
      this.foliageGfx.clear();
      const absWind = Math.abs(effectiveWind);
      const isCalm = absWind < 0.5;
      const windDir = effectiveWind < -0.5 ? -1 : 1;
      const windNorm = isCalm ? 0 : import_phaser.default.Math.Clamp(absWind / 55, 0.14, 1.8);
      const isRainy = this.currentLevel.weather === "rainy";
      const baseBend = isCalm ? 0 : import_phaser.default.Math.Clamp(effectiveWind * 0.22, -16, 22);
      const waveFreq = isCalm ? 1.1 : 2.6 + windNorm * 2.2;
      for (const tuft of this.grassTufts) {
        const wavePhase = isCalm ? this.worldTime * waveFreq + tuft.phase : this.worldTime * waveFreq - tuft.x * 85e-4 * windDir + tuft.phase;
        const gustOsc = Math.sin(wavePhase) * (isCalm ? 0.5 : 3.5 + windNorm * 5.5);
        const bladeColor = isRainy ? 3698236 : tuft.tint;
        for (let b = 0; b < tuft.blades; b++) {
          const offsetRatio = tuft.blades > 1 ? b / (tuft.blades - 1) - 0.5 : 0;
          const bx = tuft.x + offsetRatio * 10 * tuft.scale;
          const by = tuft.y;
          const bladeH = (13 + b % 2 * 5) * tuft.scale;
          const lean = (offsetRatio * 6 + baseBend + gustOsc) * tuft.scale;
          const midX = bx + lean * 0.42;
          const midY = by - bladeH * 0.56;
          const tipX = bx + lean;
          const tipY = by - bladeH * (1 - Math.min(0.28, Math.abs(lean) * 8e-3));
          this.foliageGfx.lineStyle(2.1 * tuft.scale, bladeColor, 0.72);
          this.foliageGfx.beginPath();
          this.foliageGfx.moveTo(bx, by);
          this.foliageGfx.lineTo(midX, midY);
          this.foliageGfx.lineTo(tipX, tipY);
          this.foliageGfx.strokePath();
        }
      }
    }
    updateRain(dt, effectiveWind) {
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
    drawAimAndTrajectory(effectiveWind) {
      this.trajectoryGfx.clear();
      if (this.screenState !== "playing") return;
      if (this.throwArcTimer > 0) {
        const a = Math.min(1, this.throwArcTimer / 0.22);
        const cx = PLAYER_X - 4;
        const cy = GROUND_Y - 102;
        this.trajectoryGfx.lineStyle(5 * a, 16775388, 0.72 * a);
        this.trajectoryGfx.beginPath();
        this.trajectoryGfx.arc(cx, cy, 74, -2.55, -0.55, false);
        this.trajectoryGfx.strokePath();
        this.trajectoryGfx.lineStyle(3 * a, 16765530, 0.55 * a);
        this.trajectoryGfx.beginPath();
        this.trajectoryGfx.arc(cx, cy, 62, -2.35, -0.7, false);
        this.trajectoryGfx.strokePath();
      }
      if (!this.activeStone && this.stonesRemaining > 0) {
        const handPos2 = this.getHeldStonePosition();
        this.loadedStoneSprite.setPosition(handPos2.x, handPos2.y);
        if (this.isDragging && this.playerState === "aiming") {
          const dist2 = Math.hypot(this.pullX, this.pullY);
          const pullRatio2 = Math.min(1, dist2 / MAX_PULL);
          this.playerSprite.setRotation(-pullRatio2 * 0.085);
          this.playerSprite.setPosition(PLAYER_X - pullRatio2 * 7, GROUND_Y + 4);
        }
      }
      if (!this.isDragging) return;
      const dist = Math.hypot(this.pullX, this.pullY);
      if (dist < 14) return;
      const pullRatio = Math.min(1, dist / MAX_PULL);
      const handPos = this.getHeldStonePosition();
      const ringRadius = 19 + pullRatio * 10;
      const ringColor = this.explosiveArmed ? 16743194 : pullRatio > 0.75 ? 16758531 : 16775126;
      this.trajectoryGfx.lineStyle(3, 4859410, 0.55);
      this.trajectoryGfx.strokeCircle(handPos.x, handPos.y, ringRadius + 1.5);
      this.trajectoryGfx.lineStyle(3, ringColor, 0.9);
      this.trajectoryGfx.beginPath();
      this.trajectoryGfx.arc(
        handPos.x,
        handPos.y,
        ringRadius,
        -Math.PI * 0.5,
        -Math.PI * 0.5 + Math.PI * 2 * pullRatio,
        false
      );
      this.trajectoryGfx.strokePath();
      const vx0 = -this.pullX * LAUNCH_POWER;
      const vy0 = -this.pullY * LAUNCH_POWER;
      const dotCount = this.currentLevel.weather === "rainy" ? 10 : 15;
      const stepT = 0.075;
      for (let i = 1; i <= dotCount; i++) {
        const t = i * stepT;
        const px = THROW_ORIGIN_X + vx0 * t + 0.5 * effectiveWind * t * t;
        const py = THROW_ORIGIN_Y + vy0 * t + 0.5 * GRAVITY * t * t;
        if (py > GROUND_Y) break;
        const alpha = Math.max(0.18, 1 - i / (dotCount + 2));
        const radius = Math.max(3.5, 7.5 - i * 0.25);
        this.trajectoryGfx.fillStyle(4859410, alpha * 0.75);
        this.trajectoryGfx.fillCircle(px, py, radius + 2);
        this.trajectoryGfx.fillStyle(this.explosiveArmed ? 16752412 : 16775126, alpha);
        this.trajectoryGfx.fillCircle(px, py, radius);
      }
    }
    drawFx() {
      this.mangoGlowGfx.clear();
      for (const m of this.mangoes) {
        if (m.state !== "hanging") continue;
        if (m.healing) {
          const pulse = 1 + Math.sin(this.worldTime * 4.2 + m.phase) * 0.14;
          const gy = m.y + 4;
          this.mangoGlowGfx.fillStyle(16731528, 0.22);
          this.mangoGlowGfx.fillCircle(m.x, gy, 44 * pulse);
          this.mangoGlowGfx.fillStyle(16751035, 0.34);
          this.mangoGlowGfx.fillCircle(m.x, gy, 31 * pulse);
          this.mangoGlowGfx.fillStyle(16769202, 0.4);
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
          this.nestShieldGfx.fillStyle(3725823, 0.13);
          this.nestShieldGfx.fillCircle(cx, cy, r + 5);
          this.nestShieldGfx.fillStyle(5105919, 0.16);
          this.nestShieldGfx.fillCircle(cx, cy, r);
          this.nestShieldGfx.lineStyle(2.5, 7271167, 0.74);
          this.nestShieldGfx.strokeCircle(cx, cy, r);
          const shimmerAlpha = 0.28 + 0.16 * Math.sin(this.worldTime * 4.8 + n.phase);
          this.nestShieldGfx.lineStyle(1.4, 12515583, shimmerAlpha);
          this.nestShieldGfx.strokeCircle(cx, cy, r - 4.5);
          this.nestShieldGfx.lineStyle(3.4, 16777215, 0.52);
          this.nestShieldGfx.beginPath();
          this.nestShieldGfx.arc(cx, cy, r - 8.5, -Math.PI * 0.82, -Math.PI * 0.44, false);
          this.nestShieldGfx.strokePath();
          this.nestShieldGfx.fillStyle(16777215, 0.65);
          this.nestShieldGfx.fillCircle(cx - r * 0.42, cy - r * 0.5, 3.8);
        } else if (n.shieldPopTimer > 0) {
          const fade = n.shieldPopTimer / 0.42;
          const prog = 1 - fade;
          const popR = 52 + prog * 38;
          if (fade > 0.65) {
            const flashAlpha = (fade - 0.65) / 0.35 * 0.35;
            this.nestShieldGfx.fillStyle(14482175, flashAlpha);
            this.nestShieldGfx.fillCircle(cx, cy, 52 + prog * 12);
          }
          this.nestShieldGfx.lineStyle(3.4 * fade, 10418175, fade * 0.9);
          this.nestShieldGfx.strokeCircle(cx, cy, popR);
          const fragmentCount = 6;
          const fragR = 52 + prog * 28;
          this.nestShieldGfx.lineStyle(2.6 * fade, 16777215, fade * 0.85);
          for (let i = 0; i < fragmentCount; i++) {
            const baseAng = i / fragmentCount * Math.PI * 2 + n.phase;
            const arcSpan = 0.42 * fade;
            this.nestShieldGfx.beginPath();
            this.nestShieldGfx.arc(cx, cy, fragR, baseAng, baseAng + arcSpan, false);
            this.nestShieldGfx.strokePath();
          }
        }
      }
      this.fxGfx.clear();
      if (this.smokeTimer > 0) {
        const pulse = 1 + Math.sin(this.worldTime * 4) * 0.05;
        this.fxGfx.lineStyle(4, 15394047, 0.55);
        this.fxGfx.strokeCircle(PLAYER_X + 6, GROUND_Y - 82, 82 * pulse);
      }
      if (this.windGustTimer > 0) {
        const a = Math.min(0.75, this.windGustTimer * 0.6);
        this.fxGfx.lineStyle(4, 14219519, a);
        for (let i = 0; i < 8; i++) {
          const y = 170 + i * 62;
          const x = (this.worldTime * 950 + i * 210) % (WORLD_WIDTH + 240) - 120;
          this.fxGfx.beginPath();
          this.fxGfx.moveTo(x, y);
          this.fxGfx.lineTo(x + 135, y - 6);
          this.fxGfx.strokePath();
        }
      }
      if (this.ultimateTimer > 0) {
        const a = Math.min(0.8, this.ultimateTimer * 0.7);
        this.fxGfx.lineStyle(3.5, 16770155, a * 0.7);
        for (let i = 0; i < 7; i++) {
          const x = (this.worldTime * 1100 + i * 240) % (WORLD_WIDTH + 280) - 140;
          const y = 90 + i * 74;
          this.fxGfx.beginPath();
          this.fxGfx.moveTo(x, y);
          this.fxGfx.lineTo(x + 110, y + 68);
          this.fxGfx.strokePath();
        }
      }
      for (const b of this.stormBolts) {
        if (b.delay > 0) continue;
        this.fxGfx.lineStyle(12, 16747546, 0.42);
        this.fxGfx.beginPath();
        this.fxGfx.moveTo(b.x, b.y);
        this.fxGfx.lineTo(b.x - b.vx * 0.085, b.y - b.vy * 0.085);
        this.fxGfx.strokePath();
        this.fxGfx.lineStyle(5, 16774568, 0.92);
        this.fxGfx.beginPath();
        this.fxGfx.moveTo(b.x, b.y);
        this.fxGfx.lineTo(b.x - b.vx * 0.06, b.y - b.vy * 0.06);
        this.fxGfx.strokePath();
        this.fxGfx.fillStyle(16743168, 0.55);
        this.fxGfx.fillCircle(b.x, b.y, 20);
        this.fxGfx.fillStyle(16769095, 0.95);
        this.fxGfx.fillCircle(b.x, b.y, 12);
        this.fxGfx.fillStyle(16777215, 1);
        this.fxGfx.fillCircle(b.x, b.y, 6);
      }
      for (const p of this.particles) {
        const t = 1 - p.life / p.maxLife;
        this.fxGfx.fillStyle(p.color, p.alpha * t);
        this.fxGfx.fillCircle(p.x, p.y, p.size * (0.4 + 0.6 * t));
      }
    }
    drawRiverEffects() {
      this.riverGfx.clear();
      if (!this.bgImage) return;
      const bgLeft = this.bgImage.x - this.bgImage.displayWidth * 0.5;
      const bgTop = this.bgImage.y - this.bgImage.displayHeight * 0.5;
      const bgW = this.bgImage.displayWidth;
      const bgH = this.bgImage.displayHeight;
      const isRainy = this.currentLevel.weather === "rainy";
      const isGolden = Boolean(this.currentLevel.goldenWave);
      const t = this.worldTime;
      const shimmers = [
        { u: 0.558, v: 0.654, len: 0.015, phase: 0.2, speed: 0.7 },
        { u: 0.562, v: 0.672, len: 0.018, phase: 1.5, speed: 0.85 },
        { u: 0.538, v: 0.688, len: 0.02, phase: 2.8, speed: 0.75 },
        { u: 0.566, v: 0.706, len: 0.025, phase: 0.9, speed: 0.95 },
        { u: 0.584, v: 0.72, len: 0.028, phase: 3.6, speed: 0.8 },
        { u: 0.562, v: 0.73, len: 0.024, phase: 4.9, speed: 0.9 },
        { u: 0.608, v: 0.736, len: 0.026, phase: 2.1, speed: 0.78 }
      ];
      const shimmerColor = isGolden ? 16773304 : isRainy ? 11850720 : 15005695;
      const shimmerMaxAlpha = isRainy ? 0.14 : isGolden ? 0.28 : 0.24;
      for (const s of shimmers) {
        const wave = 0.5 + 0.5 * Math.sin(t * s.speed * 1.7 + s.phase);
        const driftU = Math.sin(t * s.speed * 0.55 + s.phase) * 4e-3;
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
      if (isRainy) {
        const ripples = [
          { u: 0.555, v: 0.665, period: 1.5, offset: 0, scale: 0.65 },
          { u: 0.535, v: 0.692, period: 1.7, offset: 0.45, scale: 0.8 },
          { u: 0.576, v: 0.714, period: 1.4, offset: 0.85, scale: 0.95 },
          { u: 0.612, v: 0.732, period: 1.6, offset: 1.15, scale: 1.05 },
          { u: 0.558, v: 0.736, period: 1.8, offset: 0.25, scale: 1 }
        ];
        const rippleColor = isGolden ? 15587492 : 13034222;
        for (const r of ripples) {
          const prog = (t + r.offset) % r.period / r.period;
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
    drawWeather(effectiveWind) {
      this.weatherGfx.clear();
      if (this.currentLevel.weather !== "rainy") return;
      const windVx = effectiveWind * 4.5;
      this.weatherGfx.lineStyle(2, 13234431, 0.48);
      for (const r of this.rainDrops) {
        const slantX = windVx * (r.len / r.speed);
        this.weatherGfx.beginPath();
        this.weatherGfx.moveTo(r.x, r.y);
        this.weatherGfx.lineTo(r.x + slantX, r.y + r.len);
        this.weatherGfx.strokePath();
      }
    }
    getStateSnapshot() {
      const mangoesTotal = this.mangoes.length;
      const mangoesKnocked = this.mangoes.filter((m) => m.state !== "hanging").length;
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
        windAccel: this.currentLevel.weather === "sunny" ? 0 : this.currentLevel.windAccel,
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
          state: this.playerState
        }
      };
    }
    getNestPositions() {
      return this.nests.filter((n) => !n.destroyed).map((n) => ({ x: n.x, y: n.y, shielded: n.shielded }));
    }
    getMangoPositions() {
      return this.mangoes.map((m) => ({
        x: m.x,
        y: m.y,
        golden: m.golden,
        healing: m.healing,
        iron: m.iron,
        state: m.state
      }));
    }
    setLives(lives) {
      this.lives = Math.max(1, Math.min(MAX_LIVES, Math.floor(lives)));
      void setCurrentRunProgress(
        this.currentLevel.id,
        this.lives,
        this.runMangoesKnocked,
        this.runNestsDestroyed
      );
      this.emitState();
    }
    setPaused(paused) {
      this.paused = paused;
    }
    emitState() {
      this.callbacks?.onStateChange(this.currentLevel, this.getStateSnapshot());
    }
  };

  // src/ui.ts
  var PORTRAIT_ASSETS = {
    normal: "assets/ui/portrait_normal.png",
    stung: "assets/ui/portrait_stung.png",
    victory: "assets/ui/portrait_victory.png"
  };
  var PORTRAIT_ALTS = {
    normal: "Recolector listo para lanzar",
    stung: "\xA1Recolector picado por avispas!",
    victory: "\xA1Recolector celebrando la victoria!"
  };
  function escapeHtml(text) {
    return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  var GameUI = class {
    titleScreen = document.getElementById("title-screen");
    uiRoot = document.getElementById("ui-root");
    modalResult = document.getElementById("modal-result");
    resultCard = document.getElementById("result-card");
    modalRanking = document.getElementById("modal-ranking");
    btnPlay = document.getElementById("btn-play");
    btnNewRun = document.getElementById("btn-new-run");
    btnTitleRanking = document.getElementById("btn-title-ranking");
    devCreditLink = document.getElementById("dev-credit-link");
    btnMenu = document.getElementById("btn-menu");
    btnMute = document.getElementById("btn-mute");
    btnNextLevel = document.getElementById("btn-next-level");
    btnRestartRun = document.getElementById("btn-restart-run");
    btnReplay = document.getElementById("btn-replay");
    btnResultRanking = document.getElementById("btn-result-ranking");
    btnResultMenu = document.getElementById("btn-result-menu");
    btnRankingClose = document.getElementById("btn-ranking-close");
    hudLevelName = document.getElementById("hud-level-name");
    hudLivesCard = document.getElementById("hud-lives-card");
    hudPortrait = document.getElementById("hud-portrait");
    hudLives = document.getElementById("hud-lives");
    hudWindPill = document.getElementById("hud-wind-pill");
    hudWind = document.getElementById("hud-wind");
    hudMangoes = document.getElementById("hud-mangoes");
    hudMangoTray = document.getElementById("hud-mango-tray");
    hudMangoIcons = document.getElementById("hud-mango-icons");
    hudStones = document.getElementById("hud-stones");
    hudStoneIcons = document.getElementById("hud-stone-icons");
    hudAmmoTray = document.getElementById("hud-ammo-tray");
    puExplosiveBtn = document.getElementById("pu-explosive");
    puWindBtn = document.getElementById("pu-wind");
    puSmokeBtn = document.getElementById("pu-smoke");
    puUltimateBtn = document.getElementById("pu-ultimate");
    puExplosiveCount = document.getElementById("pu-explosive-count");
    puWindCount = document.getElementById("pu-wind-count");
    puSmokeCount = document.getElementById("pu-smoke-count");
    puUltimateCount = document.getElementById("pu-ultimate-count");
    puSmokeTimer = document.getElementById("pu-smoke-timer");
    resultTitle = document.getElementById("result-title");
    resultStars = document.getElementById("result-stars");
    resultLives = document.getElementById("result-lives");
    resultSubtitle = document.getElementById("result-subtitle");
    resultBreakdown = document.getElementById("result-breakdown");
    gameoverPanel = document.getElementById("gameover-panel");
    goTotalMangoes = document.getElementById("go-total-mangoes");
    goTotalNests = document.getElementById("go-total-nests");
    goLevelReached = document.getElementById("go-level-reached");
    goLivesChip = document.getElementById("go-lives-chip");
    goPlayerNameInput = document.getElementById("go-player-name");
    btnSaveRanking = document.getElementById("btn-save-ranking");
    goSaveStatus = document.getElementById("go-save-status");
    rankingTbody = document.getElementById("ranking-tbody");
    callbacks;
    lastLivesShown = null;
    lastPortraitState = null;
    lastStoneRenderKey = "";
    lastMangoRenderKey = "";
    lastMangoesKnocked = 0;
    lastMangoLevelId = null;
    currentGameOverResult = null;
    currentRunSaved = false;
    highlightedRankingId = null;
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.preloadPortraits();
      this.renderStoneIcons(6, 6, false);
      this.renderMangoIcons(0, 4, 1);
      this.bindEvents();
      this.syncMuteButton();
      this.refreshTitleStats();
    }
    preloadPortraits() {
      for (const src of Object.values(PORTRAIT_ASSETS)) {
        const img = new Image();
        img.src = src;
      }
    }
    renderHeartsHtml(lives, maxLives) {
      let html = "";
      for (let i = 0; i < maxLives; i++) {
        const lost = i >= lives;
        html += `<span class="heart-icon${lost ? " lost" : ""}">\u2665</span>`;
      }
      return html;
    }
    renderStoneIcons(stonesRemaining, stonesTotal, explosiveArmed) {
      const totalSlots = Math.max(1, Math.min(6, stonesTotal));
      const remaining = Math.min(Math.max(0, stonesRemaining), totalSlots);
      const key = `${remaining}/${totalSlots}:${explosiveArmed ? 1 : 0}`;
      if (key === this.lastStoneRenderKey) return;
      this.lastStoneRenderKey = key;
      let html = "";
      for (let i = 0; i < totalSlots; i++) {
        const isSpent = i >= remaining;
        const isArmedSlot = !isSpent && i === 0 && explosiveArmed;
        const classes = [
          "ammo-stone-icon",
          isSpent ? "spent" : "",
          isArmedSlot ? "explosive-loaded" : ""
        ].filter(Boolean).join(" ");
        html += `<span class="${classes}" aria-hidden="true"></span>`;
      }
      this.hudStoneIcons.innerHTML = html;
    }
    renderMangoIcons(mangoesKnocked, mangoesTotal, levelId) {
      const totalSlots = Math.max(1, mangoesTotal);
      const knocked = Math.min(Math.max(0, mangoesKnocked), totalSlots);
      const key = `${levelId}:${knocked}/${totalSlots}`;
      if (key === this.lastMangoRenderKey) return;
      const prevKnocked = this.lastMangoLevelId === levelId ? this.lastMangoesKnocked : 0;
      this.lastMangoRenderKey = key;
      this.lastMangoesKnocked = knocked;
      this.lastMangoLevelId = levelId;
      this.hudMangoTray.classList.toggle("dense", totalSlots >= 9);
      this.hudMangoTray.classList.toggle("complete", knocked >= totalSlots && totalSlots > 0);
      let html = "";
      for (let i = 0; i < totalSlots; i++) {
        const isCollected = i < knocked;
        const isNewlyCollected = isCollected && i >= prevKnocked && prevKnocked < knocked;
        const classes = [
          "mango-slot-icon",
          isCollected ? "collected" : "",
          isNewlyCollected ? "just-collected" : ""
        ].filter(Boolean).join(" ");
        html += `<span class="${classes}" aria-hidden="true"></span>`;
      }
      this.hudMangoIcons.innerHTML = html;
    }
    bindEvents() {
      const startFromTitle = () => {
        if (this.titleScreen.classList.contains("hidden")) return;
        if (!this.modalRanking.classList.contains("hidden")) return;
        unlockAndStartBgm();
        playSfx("click");
        this.hideAllModals();
        this.callbacks.onPlay();
      };
      this.btnPlay.addEventListener("click", (e) => {
        e.stopPropagation();
        startFromTitle();
      });
      this.titleScreen.addEventListener("click", (e) => {
        const target = e.target;
        if (target?.closest("#btn-new-run") || target?.closest("#btn-title-ranking") || target?.closest("#dev-credit-link")) {
          return;
        }
        startFromTitle();
      });
      this.btnTitleRanking.addEventListener("click", (e) => {
        e.stopPropagation();
        unlockAndStartBgm();
        playSfx("click");
        this.openRankingModal();
      });
      if (this.devCreditLink) {
        this.devCreditLink.addEventListener("click", (e) => {
          e.stopPropagation();
          playSfx("click");
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
            return;
          }
          e.preventDefault();
          const url = this.devCreditLink?.href || "https://www.facebook.com/profile.php?id=61575230444319";
          const opened = window.open(url, "_blank", "noopener,noreferrer");
          if (opened) {
            opened.opener = null;
          }
        });
      }
      window.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !this.modalRanking.classList.contains("hidden")) {
          e.preventDefault();
          playSfx("click");
          this.closeRankingModal();
          return;
        }
        const activeTag = document.activeElement?.tagName;
        if (activeTag === "INPUT" || activeTag === "TEXTAREA" || activeTag === "A") return;
        if (!this.titleScreen.classList.contains("hidden") && this.modalRanking.classList.contains("hidden") && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          startFromTitle();
        }
      });
      this.btnNewRun.addEventListener("click", (e) => {
        e.stopPropagation();
        unlockAndStartBgm();
        playSfx("click");
        this.hideAllModals();
        this.callbacks.onNewRun();
      });
      this.btnMenu.addEventListener("click", () => {
        playSfx("click");
        this.callbacks.onMenu();
      });
      this.btnMute.addEventListener("click", () => {
        unlockAndStartBgm();
        toggleMute();
        this.syncMuteButton();
        if (!isMuted()) playSfx("click");
      });
      this.btnNextLevel.addEventListener("click", () => {
        playSfx("click");
        this.modalResult.classList.add("hidden");
        this.callbacks.onNextLevel();
      });
      this.btnRestartRun.addEventListener("click", () => {
        playSfx("click");
        this.hideAllModals();
        this.callbacks.onNewRun();
      });
      this.btnReplay.addEventListener("click", () => {
        playSfx("click");
        this.modalResult.classList.add("hidden");
        this.callbacks.onRetry();
      });
      this.btnResultRanking.addEventListener("click", () => {
        playSfx("click");
        this.openRankingModal();
      });
      this.btnResultMenu.addEventListener("click", () => {
        playSfx("click");
        this.hideAllModals();
        this.callbacks.onMenu();
      });
      this.btnSaveRanking.addEventListener("click", () => {
        void this.handleSaveRanking();
      });
      this.goPlayerNameInput.addEventListener("keydown", (e) => {
        e.stopPropagation();
        if (e.key === "Enter") {
          e.preventDefault();
          void this.handleSaveRanking();
        }
      });
      this.goPlayerNameInput.addEventListener("input", () => {
        const val = this.goPlayerNameInput.value;
        if (val.length > 12) {
          this.goPlayerNameInput.value = val.slice(0, 12);
        }
        if (this.goSaveStatus.classList.contains("error")) {
          this.goSaveStatus.textContent = "";
          this.goSaveStatus.classList.remove("error");
        }
      });
      this.btnRankingClose.addEventListener("click", () => {
        playSfx("click");
        this.closeRankingModal();
      });
      this.modalRanking.addEventListener("click", (e) => {
        if (e.target === this.modalRanking) {
          playSfx("click");
          this.closeRankingModal();
        }
      });
      this.puExplosiveBtn.addEventListener("click", () => {
        unlockAndStartBgm();
        this.callbacks.onUsePowerUp("explosive");
      });
      this.puWindBtn.addEventListener("click", () => {
        unlockAndStartBgm();
        this.callbacks.onUsePowerUp("wind");
      });
      this.puSmokeBtn.addEventListener("click", () => {
        unlockAndStartBgm();
        this.callbacks.onUsePowerUp("smoke");
      });
      this.puUltimateBtn.addEventListener("click", () => {
        unlockAndStartBgm();
        this.callbacks.onUsePowerUp("ultimate");
      });
    }
    async handleSaveRanking() {
      if (!this.currentGameOverResult || this.currentRunSaved) return;
      const sanitized = sanitizePlayerName(this.goPlayerNameInput.value);
      if (!sanitized) {
        playSfx("click", { rate: 0.72 });
        this.goSaveStatus.textContent = "Escribe tu nombre (m\xE1x. 12 letras).";
        this.goSaveStatus.classList.remove("success");
        this.goSaveStatus.classList.add("error");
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
        this.currentGameOverResult.levelId
      );
      this.currentRunSaved = true;
      this.highlightedRankingId = entry.id;
      this.btnSaveRanking.textContent = "\u2713 Guardado";
      this.btnSaveRanking.classList.add("saved");
      this.goSaveStatus.textContent = `\xA1Registrado en el puesto #${rank} del Ranking Mundial!`;
      this.goSaveStatus.classList.remove("error");
      this.goSaveStatus.classList.add("success");
      playSfx("star", { volume: 0.75 });
    }
    openRankingModal() {
      const entries = getRanking();
      const highlightId = this.highlightedRankingId ?? getLastSavedRankingId();
      const rowsHtml = entries.map((entry, idx) => {
        const pos = idx + 1;
        const isCurrent = Boolean(highlightId && entry.id === highlightId);
        const medal = pos === 1 ? "\u{1F947}" : pos === 2 ? "\u{1F948}" : pos === 3 ? "\u{1F949}" : `#${pos}`;
        const rankClass = pos === 1 ? "top-1" : pos === 2 ? "top-2" : pos === 3 ? "top-3" : "";
        const rowClass = [rankClass, isCurrent ? "is-current" : ""].filter(Boolean).join(" ");
        const youBadge = isCurrent ? '<span class="ranking-you-badge">T\xDA</span>' : "";
        return `<tr class="${rowClass}" data-entry-id="${escapeHtml(entry.id)}">
          <td class="col-pos"><span class="rank-pill">${medal}</span></td>
          <td class="col-name"><span class="rank-name-text">${escapeHtml(entry.name)}</span>${youBadge}</td>
          <td class="col-num col-mangoes">${entry.mangoes}</td>
          <td class="col-num col-nests">${entry.nests}</td>
          <td class="col-num col-level">Nv. ${entry.level}</td>
        </tr>`;
      }).join("");
      this.rankingTbody.innerHTML = rowsHtml;
      this.modalRanking.classList.remove("hidden");
      if (highlightId) {
        const currentRow = this.rankingTbody.querySelector("tr.is-current");
        if (currentRow && typeof currentRow.scrollIntoView === "function") {
          currentRow.scrollIntoView({ block: "center", behavior: "smooth" });
        }
      }
    }
    closeRankingModal() {
      this.modalRanking.classList.add("hidden");
    }
    syncMuteButton() {
      this.btnMute.textContent = isMuted() ? "Silencio" : "Sonido";
    }
    refreshTitleStats() {
      const save = getSave();
      if (save.currentRunLevel > 1) {
        this.btnPlay.textContent = `Continuar (Nv. ${save.currentRunLevel})`;
        this.btnNewRun.classList.remove("hidden");
      } else {
        this.btnPlay.textContent = "\xA1Jugar!";
        this.btnNewRun.classList.add("hidden");
      }
    }
    showTitle() {
      this.refreshTitleStats();
      this.titleScreen.classList.remove("hidden");
      this.uiRoot.classList.add("hidden");
      this.modalResult.classList.add("hidden");
      this.modalRanking.classList.add("hidden");
    }
    showGameplay() {
      this.titleScreen.classList.add("hidden");
      this.uiRoot.classList.remove("hidden");
      this.modalResult.classList.add("hidden");
      this.modalRanking.classList.add("hidden");
    }
    hideAllModals() {
      this.modalResult.classList.add("hidden");
      this.modalRanking.classList.add("hidden");
    }
    isModalOpen() {
      return !this.titleScreen.classList.contains("hidden") || !this.modalResult.classList.contains("hidden") || !this.modalRanking.classList.contains("hidden");
    }
    updateHud(level, state) {
      this.hudLevelName.textContent = `Nivel ${level.id}`;
      this.hudLives.innerHTML = this.renderHeartsHtml(state.lives, state.maxLives);
      if (this.lastLivesShown !== null && state.lives < this.lastLivesShown) {
        this.hudLivesCard.classList.remove("hurt", "healed");
        void this.hudLivesCard.offsetWidth;
        this.hudLivesCard.classList.add("hurt");
      } else if (this.lastLivesShown !== null && state.lives > this.lastLivesShown) {
        this.hudLivesCard.classList.remove("hurt", "healed");
        void this.hudLivesCard.offsetWidth;
        this.hudLivesCard.classList.add("healed");
      }
      this.lastLivesShown = state.lives;
      if (this.lastPortraitState !== state.portraitState) {
        this.lastPortraitState = state.portraitState;
        this.hudPortrait.src = PORTRAIT_ASSETS[state.portraitState];
        this.hudPortrait.alt = PORTRAIT_ALTS[state.portraitState];
        this.hudLivesCard.dataset.mood = state.portraitState;
        this.hudLivesCard.classList.remove("mood-pop");
        void this.hudLivesCard.offsetWidth;
        this.hudLivesCard.classList.add("mood-pop");
      }
      const baseWind = level.weather === "sunny" ? 0 : level.windAccel;
      const isGust = state.windGustActive;
      const effectiveWind = isGust ? 220 : baseWind;
      const absWind = Math.abs(effectiveWind);
      const isCalm = !isGust && absWind < 0.5;
      let windState = "calm";
      let windDir = "none";
      let windLabel = "Sin viento";
      let ariaWind = "Sin viento";
      if (isGust) {
        windState = "gust";
        windDir = "right";
        windLabel = "R\xE1faga";
        ariaWind = "R\xE1faga de viento hacia la derecha";
      } else if (!isCalm) {
        windDir = effectiveWind > 0 ? "right" : "left";
        const dirWord = windDir === "right" ? "la derecha" : "la izquierda";
        if (absWind < 22) {
          windState = "light";
          windLabel = "Suave";
        } else if (absWind < 34) {
          windState = "medium";
          windLabel = "Moderado";
        } else {
          windState = "strong";
          windLabel = "Fuerte";
        }
        ariaWind = `Viento ${windLabel.toLowerCase()} hacia ${dirWord}`;
      }
      this.hudWindPill.dataset.windState = windState;
      this.hudWindPill.dataset.windDir = windDir;
      this.hudWindPill.setAttribute("aria-label", ariaWind);
      this.hudWindPill.title = ariaWind;
      this.hudWind.textContent = windLabel;
      const knocked = state.mangoesKnocked;
      this.hudMangoes.textContent = `${knocked}/${state.mangoesTotal}`;
      this.renderMangoIcons(knocked, state.mangoesTotal, level.id);
      this.hudStones.textContent = `x${state.stonesRemaining}`;
      this.hudAmmoTray.classList.toggle("low", state.stonesRemaining === 1);
      this.hudAmmoTray.classList.toggle("empty", state.stonesRemaining <= 0);
      this.hudAmmoTray.classList.toggle("explosive-armed", state.explosiveArmed);
      this.renderStoneIcons(state.stonesRemaining, level.stones, state.explosiveArmed);
      this.puExplosiveCount.textContent = String(state.powerUps.explosive);
      this.puWindCount.textContent = String(state.powerUps.wind);
      this.puSmokeCount.textContent = String(state.powerUps.smoke);
      this.puUltimateCount.textContent = String(state.powerUps.ultimate);
      this.puExplosiveBtn.disabled = (state.powerUps.explosive <= 0 || state.stonesRemaining <= 0) && !state.explosiveArmed;
      this.puExplosiveBtn.classList.toggle("active", state.explosiveArmed);
      this.puWindBtn.disabled = state.powerUps.wind <= 0 && !state.windGustActive;
      this.puWindBtn.classList.toggle("active", state.windGustActive);
      this.puSmokeBtn.disabled = state.powerUps.smoke <= 0 && !state.smokeActive;
      this.puSmokeBtn.classList.toggle("active", state.smokeActive);
      if (state.smokeActive && state.smokeRemaining > 0) {
        this.puSmokeTimer.textContent = `${state.smokeRemaining}s`;
        this.puSmokeTimer.classList.remove("hidden");
      } else {
        this.puSmokeTimer.textContent = "";
        this.puSmokeTimer.classList.add("hidden");
      }
      this.puUltimateBtn.disabled = state.powerUps.ultimate <= 0 && !state.ultimateActive;
      this.puUltimateBtn.classList.toggle("active", state.ultimateActive);
    }
    showResult(result) {
      this.resultTitle.classList.toggle("gameover", result.isGameOver);
      this.resultCard.classList.toggle("gameover-card", result.isGameOver);
      if (result.isGameOver) {
        this.currentGameOverResult = result;
        this.currentRunSaved = false;
        this.resultTitle.textContent = "\xA1FIN DE LA PARTIDA!";
        this.resultSubtitle.textContent = result.lossReason === "wasp_sting" ? "\xA1Las avispas te picaron y te quedaste sin vidas!" : "Te quedaste sin piedras y perdiste tu \xFAltima vida.";
        this.resultStars.classList.add("hidden");
        this.resultLives.classList.add("hidden");
        this.resultBreakdown.classList.add("hidden");
        this.gameoverPanel.classList.remove("hidden");
        this.goTotalMangoes.textContent = String(result.totalRunMangoes);
        this.goTotalNests.textContent = String(result.totalRunNests);
        this.goLevelReached.textContent = `Nivel ${result.levelId}`;
        this.goLivesChip.innerHTML = `<span class="hearts-row">${this.renderHeartsHtml(0, result.maxLives)}</span><span>0 vidas</span>`;
        this.goPlayerNameInput.value = "";
        this.goPlayerNameInput.disabled = false;
        this.btnSaveRanking.disabled = false;
        this.btnSaveRanking.textContent = "Guardar";
        this.btnSaveRanking.classList.remove("saved");
        this.goSaveStatus.textContent = "";
        this.goSaveStatus.classList.remove("error", "success");
        this.btnNextLevel.classList.add("hidden");
        this.btnReplay.classList.add("hidden");
        this.btnRestartRun.classList.remove("hidden");
        this.btnRestartRun.textContent = "Jugar de nuevo";
        this.btnResultRanking.classList.remove("hidden");
        this.btnResultMenu.textContent = "Men\xFA";
        this.modalResult.classList.remove("hidden");
        return;
      }
      this.currentGameOverResult = null;
      this.gameoverPanel.classList.add("hidden");
      this.resultBreakdown.classList.remove("hidden");
      if (result.won) {
        this.resultTitle.textContent = `\xA1Nivel ${result.levelId} Completado!`;
        this.resultSubtitle.textContent = result.stars === 3 ? "\xA1Punter\xEDa perfecta! Prep\xE1rate para un reto mayor." : result.stars === 2 ? "\xA1Muy buen tiro! Intenta ahorrar m\xE1s piedras para 3\u2605." : "\xA1Lo lograste! Afina tu arco para conseguir m\xE1s estrellas.";
        this.resultStars.innerHTML = [1, 2, 3].map((n) => `<span class="${n <= result.stars ? "lit" : ""}">\u2605</span>`).join("");
        this.resultStars.classList.remove("hidden");
        this.resultLives.classList.add("hidden");
      } else {
        this.resultTitle.textContent = `\xA1Sin Piedras! (Nivel ${result.levelId})`;
        this.resultSubtitle.textContent = `Faltaron ${result.mangoesRemaining} ${result.mangoesRemaining === 1 ? "mango" : "mangos"} por derribar. Perdiste 1 vida.`;
        this.resultStars.classList.add("hidden");
        const livesLabel = result.livesRemaining === 1 ? "\xA1Te queda 1 vida!" : `Te quedan ${result.livesRemaining} vidas`;
        this.resultLives.innerHTML = `<span class="hearts-row">${this.renderHeartsHtml(result.livesRemaining, result.maxLives)}</span><span>${livesLabel}</span>`;
        this.resultLives.classList.remove("hidden");
      }
      const nestsSummary = result.nestsTotal > 0 ? `${result.nestsDestroyed} / ${result.nestsTotal}` : "0";
      const rows = [
        `<div class="score-row"><span>Mangos derribados</span><span>${result.mangoesKnocked} / ${result.mangoesTotal}</span></div>`,
        `<div class="score-row"><span>Nidos destruidos</span><span>${nestsSummary}</span></div>`
      ];
      this.resultBreakdown.innerHTML = rows.join("");
      this.btnNextLevel.textContent = `Nivel ${result.levelId + 1} \u2192`;
      this.btnNextLevel.classList.toggle("hidden", !result.won);
      this.btnRestartRun.classList.add("hidden");
      this.btnResultRanking.classList.add("hidden");
      this.btnReplay.classList.remove("hidden");
      this.btnReplay.textContent = result.won ? "Repetir" : "Reintentar";
      this.btnResultMenu.textContent = "Inicio";
      this.modalResult.classList.remove("hidden");
    }
  };

  // src/main.ts
  async function bootstrap() {
    await Promise.all([
      document.fonts?.ready?.catch(() => void 0),
      hydrateSave(),
      hydrateRanking(),
      initAudio()
    ]);
    let phaserGame = null;
    const initialViewport = initViewportManager((metrics) => {
      if (phaserGame && phaserGame.isBooted) {
        const targetZoom = 1 / metrics.dpr;
        if (Math.abs(phaserGame.scale.zoom - targetZoom) > 1e-3) {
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
      onUsePowerUp: (type) => {
        gameScene.usePowerUp(type);
      }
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
      }
    });
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: initialViewport.renderWidth,
      height: initialViewport.renderHeight,
      backgroundColor: "#234d20",
      scale: {
        mode: import_phaser2.default.Scale.NONE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER,
        zoom: 1 / initialViewport.dpr
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [gameScene]
    };
    phaserGame = new import_phaser2.default.Game(config);
    phaserGame.events.once("ready", () => {
      const canvas = phaserGame?.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
      if (phaserGame) {
        const latest = getViewportMetrics();
        const targetZoom = 1 / latest.dpr;
        if (Math.abs(phaserGame.scale.zoom - targetZoom) > 1e-3) {
          phaserGame.scale.setZoom(targetZoom);
        }
        if (phaserGame.scale.width !== latest.renderWidth || phaserGame.scale.height !== latest.renderHeight) {
          phaserGame.scale.resize(latest.renderWidth, latest.renderHeight);
        }
        phaserGame.scale.updateBounds();
      }
    });
    const handle = {
      get state() {
        return gameScene.getStateSnapshot();
      },
      set state(_v) {
      },
      sim(seconds) {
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
      startLevel(levelId) {
        ui.showGameplay();
        gameScene.loadLevel(levelId, "playing", false);
      },
      fireShot(vx, vy) {
        return gameScene.fireShot(vx, vy);
      },
      usePowerUp(type) {
        return gameScene.usePowerUp(type);
      },
      getNestPositions() {
        return gameScene.getNestPositions();
      },
      getMangoPositions() {
        return gameScene.getMangoPositions();
      },
      setLives(lives) {
        gameScene.setLives(lives);
      },
      getViewport() {
        return getViewportMetrics();
      }
    };
    window.game = handle;
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWhWSzJ5Yi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvR2FtZVNjZW5lLnRzIiwgIi4uL3NyYy90eXBlcy50cyIsICIuLi9zcmMvbGV2ZWxzLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3N0b3JhZ2UudHMiLCAiLi4vc3JjL3ZpZXdwb3J0LnRzIiwgIi4uL3NyYy91aS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBHYW1lU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9HYW1lU2NlbmUnO1xuaW1wb3J0IHsgR2FtZVVJIH0gZnJvbSAnLi91aSc7XG5pbXBvcnQgeyBpbml0QXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IGh5ZHJhdGVSYW5raW5nLCBoeWRyYXRlU2F2ZSB9IGZyb20gJy4vc3RvcmFnZSc7XG5pbXBvcnQgeyBnZXRWaWV3cG9ydE1ldHJpY3MsIGluaXRWaWV3cG9ydE1hbmFnZXIgfSBmcm9tICcuL3ZpZXdwb3J0JztcbmltcG9ydCB0eXBlIHsgR2FtZUhhbmRsZSwgUG93ZXJVcFR5cGUgfSBmcm9tICcuL3R5cGVzJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBXYWl0IGZvciBjdXN0b20gT0ZMIGZvbnRzLCBzYXZlZCBwcm9ncmVzcywgYW5kIHJhbmtpbmcgYmVmb3JlIGJvb3RpbmdcbiAgYXdhaXQgUHJvbWlzZS5hbGwoW1xuICAgIGRvY3VtZW50LmZvbnRzPy5yZWFkeT8uY2F0Y2goKCkgPT4gdW5kZWZpbmVkKSxcbiAgICBoeWRyYXRlU2F2ZSgpLFxuICAgIGh5ZHJhdGVSYW5raW5nKCksXG4gICAgaW5pdEF1ZGlvKCksXG4gIF0pO1xuXG4gIGxldCBwaGFzZXJHYW1lOiBQaGFzZXIuR2FtZSB8IG51bGwgPSBudWxsO1xuICBjb25zdCBpbml0aWFsVmlld3BvcnQgPSBpbml0Vmlld3BvcnRNYW5hZ2VyKChtZXRyaWNzKSA9PiB7XG4gICAgaWYgKHBoYXNlckdhbWUgJiYgcGhhc2VyR2FtZS5pc0Jvb3RlZCkge1xuICAgICAgY29uc3QgdGFyZ2V0Wm9vbSA9IDEgLyBtZXRyaWNzLmRwcjtcbiAgICAgIGlmIChNYXRoLmFicyhwaGFzZXJHYW1lLnNjYWxlLnpvb20gLSB0YXJnZXRab29tKSA+IDAuMDAxKSB7XG4gICAgICAgIHBoYXNlckdhbWUuc2NhbGUuc2V0Wm9vbSh0YXJnZXRab29tKTtcbiAgICAgIH1cbiAgICAgIHBoYXNlckdhbWUuc2NhbGUucmVzaXplKG1ldHJpY3MucmVuZGVyV2lkdGgsIG1ldHJpY3MucmVuZGVySGVpZ2h0KTtcbiAgICAgIHBoYXNlckdhbWUuc2NhbGUudXBkYXRlQm91bmRzKCk7XG4gICAgfVxuICB9KTtcblxuICBjb25zdCBnYW1lU2NlbmUgPSBuZXcgR2FtZVNjZW5lKCk7XG5cbiAgY29uc3QgdWkgPSBuZXcgR2FtZVVJKHtcbiAgICBvblBsYXk6ICgpID0+IHtcbiAgICAgIHVpLnNob3dHYW1lcGxheSgpO1xuICAgICAgZ2FtZVNjZW5lLnN0YXJ0R2FtZUZyb21UaXRsZSgpO1xuICAgIH0sXG4gICAgb25OZXdSdW46ICgpID0+IHtcbiAgICAgIHVpLnNob3dHYW1lcGxheSgpO1xuICAgICAgZ2FtZVNjZW5lLnN0YXJ0TmV3UnVuKCk7XG4gICAgfSxcbiAgICBvblJldHJ5OiAoKSA9PiB7XG4gICAgICB1aS5zaG93R2FtZXBsYXkoKTtcbiAgICAgIGdhbWVTY2VuZS5yZXRyeUN1cnJlbnRMZXZlbCgpO1xuICAgIH0sXG4gICAgb25OZXh0TGV2ZWw6ICgpID0+IHtcbiAgICAgIHVpLnNob3dHYW1lcGxheSgpO1xuICAgICAgZ2FtZVNjZW5lLnN0YXJ0TmV4dExldmVsKCk7XG4gICAgfSxcbiAgICBvbk1lbnU6ICgpID0+IHtcbiAgICAgIGdhbWVTY2VuZS5yZXR1cm5Ub1RpdGxlKCk7XG4gICAgICB1aS5zaG93VGl0bGUoKTtcbiAgICB9LFxuICAgIG9uVXNlUG93ZXJVcDogKHR5cGU6IFBvd2VyVXBUeXBlKSA9PiB7XG4gICAgICBnYW1lU2NlbmUudXNlUG93ZXJVcCh0eXBlKTtcbiAgICB9LFxuICB9KTtcblxuICBnYW1lU2NlbmUuc2V0Q2FsbGJhY2tzKHtcbiAgICBvblN0YXRlQ2hhbmdlOiAobGV2ZWwsIHNuYXBzaG90KSA9PiB7XG4gICAgICB1aS51cGRhdGVIdWQobGV2ZWwsIHNuYXBzaG90KTtcbiAgICAgIGlmICh3aW5kb3cuZ2FtZSkge1xuICAgICAgICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHNuYXBzaG90O1xuICAgICAgfVxuICAgIH0sXG4gICAgb25MZXZlbEVuZDogKHJlc3VsdCkgPT4ge1xuICAgICAgdWkuc2hvd1Jlc3VsdChyZXN1bHQpO1xuICAgIH0sXG4gIH0pO1xuXG4gIGNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgd2lkdGg6IGluaXRpYWxWaWV3cG9ydC5yZW5kZXJXaWR0aCxcbiAgICBoZWlnaHQ6IGluaXRpYWxWaWV3cG9ydC5yZW5kZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzIzNGQyMCcsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5OT05FLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICAgIHpvb206IDEgLyBpbml0aWFsVmlld3BvcnQuZHByLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW2dhbWVTY2VuZV0sXG4gIH07XG5cbiAgcGhhc2VyR2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseSBhbmQgc3luYyBmaW5hbCB2aWV3cG9ydCBtZXRyaWNzIGFmdGVyIGJvb3RcbiAgcGhhc2VyR2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gICAgY29uc3QgY2FudmFzID0gcGhhc2VyR2FtZT8uY2FudmFzO1xuICAgIGlmIChjYW52YXMpIHtcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgfSk7XG4gICAgfVxuICAgIGlmIChwaGFzZXJHYW1lKSB7XG4gICAgICBjb25zdCBsYXRlc3QgPSBnZXRWaWV3cG9ydE1ldHJpY3MoKTtcbiAgICAgIGNvbnN0IHRhcmdldFpvb20gPSAxIC8gbGF0ZXN0LmRwcjtcbiAgICAgIGlmIChNYXRoLmFicyhwaGFzZXJHYW1lLnNjYWxlLnpvb20gLSB0YXJnZXRab29tKSA+IDAuMDAxKSB7XG4gICAgICAgIHBoYXNlckdhbWUuc2NhbGUuc2V0Wm9vbSh0YXJnZXRab29tKTtcbiAgICAgIH1cbiAgICAgIGlmIChcbiAgICAgICAgcGhhc2VyR2FtZS5zY2FsZS53aWR0aCAhPT0gbGF0ZXN0LnJlbmRlcldpZHRoIHx8XG4gICAgICAgIHBoYXNlckdhbWUuc2NhbGUuaGVpZ2h0ICE9PSBsYXRlc3QucmVuZGVySGVpZ2h0XG4gICAgICApIHtcbiAgICAgICAgcGhhc2VyR2FtZS5zY2FsZS5yZXNpemUobGF0ZXN0LnJlbmRlcldpZHRoLCBsYXRlc3QucmVuZGVySGVpZ2h0KTtcbiAgICAgIH1cbiAgICAgIHBoYXNlckdhbWUuc2NhbGUudXBkYXRlQm91bmRzKCk7XG4gICAgfVxuICB9KTtcblxuICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIGdhbWVTY2VuZS5nZXRTdGF0ZVNuYXBzaG90KCk7XG4gICAgfSxcbiAgICBzZXQgc3RhdGUoX3YpIHtcbiAgICAgIC8vIEdldHRlciBhbHdheXMgcmV0dXJucyBsaXZlIHNuYXBzaG90XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBnYW1lU2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBnYW1lU2NlbmUuc2V0UGF1c2VkKHRydWUpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgZ2FtZVNjZW5lLnNldFBhdXNlZChmYWxzZSk7XG4gICAgfSxcbiAgICBzdGFydExldmVsKGxldmVsSWQ6IG51bWJlcikge1xuICAgICAgdWkuc2hvd0dhbWVwbGF5KCk7XG4gICAgICBnYW1lU2NlbmUubG9hZExldmVsKGxldmVsSWQsICdwbGF5aW5nJywgZmFsc2UpO1xuICAgIH0sXG4gICAgZmlyZVNob3Qodng6IG51bWJlciwgdnk6IG51bWJlcikge1xuICAgICAgcmV0dXJuIGdhbWVTY2VuZS5maXJlU2hvdCh2eCwgdnkpO1xuICAgIH0sXG4gICAgdXNlUG93ZXJVcCh0eXBlOiBQb3dlclVwVHlwZSkge1xuICAgICAgcmV0dXJuIGdhbWVTY2VuZS51c2VQb3dlclVwKHR5cGUpO1xuICAgIH0sXG4gICAgZ2V0TmVzdFBvc2l0aW9ucygpIHtcbiAgICAgIHJldHVybiBnYW1lU2NlbmUuZ2V0TmVzdFBvc2l0aW9ucygpO1xuICAgIH0sXG4gICAgZ2V0TWFuZ29Qb3NpdGlvbnMoKSB7XG4gICAgICByZXR1cm4gZ2FtZVNjZW5lLmdldE1hbmdvUG9zaXRpb25zKCk7XG4gICAgfSxcbiAgICBzZXRMaXZlcyhsaXZlczogbnVtYmVyKSB7XG4gICAgICBnYW1lU2NlbmUuc2V0TGl2ZXMobGl2ZXMpO1xuICAgIH0sXG4gICAgZ2V0Vmlld3BvcnQoKSB7XG4gICAgICByZXR1cm4gZ2V0Vmlld3BvcnRNZXRyaWNzKCk7XG4gICAgfSxcbiAgfTtcblxuICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQge1xuICBHUk9VTkRfWSxcbiAgUExBWUVSX1gsXG4gIFRIUk9XX09SSUdJTl9YLFxuICBUSFJPV19PUklHSU5fWSxcbiAgV09STERfSEVJR0hULFxuICBXT1JMRF9XSURUSCxcbiAgZ2VuZXJhdGVMZXZlbCxcbn0gZnJvbSAnLi4vbGV2ZWxzJztcbmltcG9ydCB7IHBsYXlTZngsIHVubG9ja0FuZFN0YXJ0QmdtIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgZ2V0U2F2ZSwgcmVjb3JkTGV2ZWxWaWN0b3J5LCBzZXRDdXJyZW50UnVuUHJvZ3Jlc3MgfSBmcm9tICcuLi9zdG9yYWdlJztcbmltcG9ydCB7IGdldFZpZXdwb3J0TWV0cmljcywgbWFwUG9pbnRlclRvQ2FudmFzIH0gZnJvbSAnLi4vdmlld3BvcnQnO1xuaW1wb3J0IHtcbiAgTUFYX0xJVkVTLFxuICB0eXBlIEdhbWVTdGF0ZVNuYXBzaG90LFxuICB0eXBlIExldmVsQ29uZmlnLFxuICB0eXBlIExldmVsUmVzdWx0LFxuICB0eXBlIExvc3NSZWFzb24sXG4gIHR5cGUgUG9ydHJhaXRTdGF0ZSxcbiAgdHlwZSBQb3dlclVwVHlwZSxcbiAgdHlwZSBTY3JlZW5TdGF0ZSxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5jb25zdCBHUkFWSVRZID0gNzYwO1xuY29uc3QgTUFYX1BVTEwgPSAxNTI7XG5jb25zdCBMQVVOQ0hfUE9XRVIgPSA4Ljg1O1xuY29uc3QgTUFYX1VMVElNQVRFX1RBUkdFVFMgPSA2O1xuY29uc3QgRElSVF9CSUtFX1ggPSAyMDA7XG5jb25zdCBESVJUX0JJS0VfWSA9IEdST1VORF9ZICsgODtcbmNvbnN0IERJUlRfQklLRV9TQ0FMRSA9IDAuNDI7XG5cbmludGVyZmFjZSBUcmVlRW50aXR5IHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHg6IG51bWJlcjtcbiAgc2NhbGU6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbiAgc3dheUFuZ2xlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBNYW5nb0VudGl0eSB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBoZWFydEJhZGdlPzogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHRyZWVJbmRleDogbnVtYmVyO1xuICBhbmNob3JYOiBudW1iZXI7XG4gIGFuY2hvclk6IG51bWJlcjtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHJvdFNwZWVkOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG4gIHN0YXRlOiAnaGFuZ2luZycgfCAnZmFsbGluZycgfCAnY29sbGVjdGVkJztcbiAgZ29sZGVuOiBib29sZWFuO1xuICBoZWFsaW5nOiBib29sZWFuO1xuICBpcm9uOiBib29sZWFuO1xuICBib3VuY2VzOiBudW1iZXI7XG4gIG5vQ2hhaW46IGJvb2xlYW47XG59XG5cbmludGVyZmFjZSBOZXN0RW50aXR5IHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICB0cmVlSW5kZXg6IG51bWJlcjtcbiAgYW5jaG9yWDogbnVtYmVyO1xuICBhbmNob3JZOiBudW1iZXI7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xuICBkaXN0dXJiZWQ6IGJvb2xlYW47XG4gIGRlc3Ryb3llZDogYm9vbGVhbjtcbiAgc2hpZWxkZWQ6IGJvb2xlYW47XG4gIHNoaWVsZFBvcFRpbWVyOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBXaW5kU3RyZWFrIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIGxlbmd0aDogbnVtYmVyO1xuICBhbXA6IG51bWJlcjtcbiAgd2F2ZXM6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbiAgc3BlZWRNdWw6IG51bWJlcjtcbiAgdGhpY2tuZXNzOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIGxheWVyOiAnYmFjaycgfCAnZnJvbnQnO1xuICBjdXJsOiBib29sZWFuO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFdpbmRMZWFmIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ5QmFzZTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGFuZ2xlOiBudW1iZXI7XG4gIHNwaW5TcGVlZDogbnVtYmVyO1xuICBmbHV0dGVyUGhhc2U6IG51bWJlcjtcbiAgZmx1dHRlclNwZWVkOiBudW1iZXI7XG4gIHNwZWVkTXVsOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIGhpZ2hsaWdodDogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBraW5kOiAnbGVhZicgfCAncG9sbGVuJztcbiAgbGF5ZXI6ICdiYWNrJyB8ICdmcm9udCc7XG59XG5cbmludGVyZmFjZSBHcmFzc1R1ZnQge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgc2NhbGU6IG51bWJlcjtcbiAgYmxhZGVzOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG4gIHRpbnQ6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFdhc3BFbnRpdHkge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHN3YXJtSWQ6IG51bWJlcjtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHRhcmdldFg6IG51bWJlcjtcbiAgdGFyZ2V0WTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIGNhbG1lZDogYm9vbGVhbjtcbiAgYmxvd25Bd2F5OiBib29sZWFuO1xuICBvcmJpdFBoYXNlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBBY3RpdmVTdG9uZSB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGV4cGxvc2l2ZTogYm9vbGVhbjtcbiAgYWN0aXZlOiBib29sZWFuO1xuICBleHBsb2RlZDogYm9vbGVhbjtcbiAgYWdlOiBudW1iZXI7XG4gIGhpdENvdW50OiBudW1iZXI7XG4gIGJvdW5jZWROZXN0czogU2V0PE5lc3RFbnRpdHk+O1xufVxuXG5pbnRlcmZhY2UgUmFpbkRyb3Age1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgbGVuOiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBQYXJ0aWNsZURvdCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBncmF2aXR5OiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTdG9ybUJvbHQge1xuICBkZWxheTogbnVtYmVyO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgdGFyZ2V0WDogbnVtYmVyO1xuICB0YXJnZXRZOiBudW1iZXI7XG4gIHRhcmdldE1hbmdvOiBNYW5nb0VudGl0eSB8IG51bGw7XG4gIHRhcmdldE5lc3Q6IE5lc3RFbnRpdHkgfCBudWxsO1xuICBpbXBhY3RlZDogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBTY2VuZUNhbGxiYWNrcyB7XG4gIG9uU3RhdGVDaGFuZ2U6IChsZXZlbDogTGV2ZWxDb25maWcsIHN0YXRlOiBHYW1lU3RhdGVTbmFwc2hvdCkgPT4gdm9pZDtcbiAgb25MZXZlbEVuZDogKHJlc3VsdDogTGV2ZWxSZXN1bHQpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBHYW1lU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGNhbGxiYWNrcyE6IFNjZW5lQ2FsbGJhY2tzO1xuICBwcml2YXRlIHNjcmVlblN0YXRlOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgY3VycmVudExldmVsOiBMZXZlbENvbmZpZyA9IGdlbmVyYXRlTGV2ZWwoMSk7XG5cbiAgLy8gRGlzcGxheSBsYXllcnNcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHJpdmVyR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHdpbmRCYWNrR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHRyZWVzOiBUcmVlRW50aXR5W10gPSBbXTtcbiAgcHJpdmF0ZSBkaXJ0QmlrZVNoYWRvd0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBkaXJ0QmlrZVNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBtYW5nb0dsb3dHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbmVzdFNoaWVsZEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmb2xpYWdlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHBsYXllclNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHByaXZhdGUgdHJhamVjdG9yeUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB3aW5kRnJvbnRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgd2VhdGhlckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmeEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBsb2FkZWRTdG9uZVNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG5cbiAgLy8gRW50aXRpZXNcbiAgcHJpdmF0ZSBtYW5nb2VzOiBNYW5nb0VudGl0eVtdID0gW107XG4gIHByaXZhdGUgbmVzdHM6IE5lc3RFbnRpdHlbXSA9IFtdO1xuICBwcml2YXRlIHdhc3BzOiBXYXNwRW50aXR5W10gPSBbXTtcbiAgcHJpdmF0ZSBhY3RpdmVTdG9uZTogQWN0aXZlU3RvbmUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSByYWluRHJvcHM6IFJhaW5Ecm9wW10gPSBbXTtcbiAgcHJpdmF0ZSB3aW5kU3RyZWFrczogV2luZFN0cmVha1tdID0gW107XG4gIHByaXZhdGUgd2luZExlYXZlczogV2luZExlYWZbXSA9IFtdO1xuICBwcml2YXRlIGdyYXNzVHVmdHM6IEdyYXNzVHVmdFtdID0gW107XG4gIHByaXZhdGUgcGFydGljbGVzOiBQYXJ0aWNsZURvdFtdID0gW107XG4gIHByaXZhdGUgc3Rvcm1Cb2x0czogU3Rvcm1Cb2x0W10gPSBbXTtcblxuICAvLyBHYW1lcGxheSBzdGF0ZVxuICBwcml2YXRlIGxpdmVzID0gTUFYX0xJVkVTO1xuICBwcml2YXRlIHJ1bk1hbmdvZXNLbm9ja2VkID0gMDtcbiAgcHJpdmF0ZSBydW5OZXN0c0Rlc3Ryb3llZCA9IDA7XG4gIHByaXZhdGUgc3RvbmVzUmVtYWluaW5nID0gNjtcbiAgcHJpdmF0ZSBwb3dlclVwczogUmVjb3JkPFBvd2VyVXBUeXBlLCBudW1iZXI+ID0geyBleHBsb3NpdmU6IDEsIHdpbmQ6IDEsIHNtb2tlOiAxLCB1bHRpbWF0ZTogMSB9O1xuICBwcml2YXRlIGV4cGxvc2l2ZUFybWVkID0gZmFsc2U7XG4gIHByaXZhdGUgc21va2VUaW1lciA9IDA7XG4gIHByaXZhdGUgd2luZEd1c3RUaW1lciA9IDA7XG4gIHByaXZhdGUgdWx0aW1hdGVUaW1lciA9IDA7XG4gIHByaXZhdGUgc2hvdENvbWJvID0gMDtcbiAgcHJpdmF0ZSBzZXR0bGVUaW1lciA9IDA7XG4gIHByaXZhdGUgd29ybGRUaW1lID0gMDtcbiAgcHJpdmF0ZSBwbGF5ZXJQb3NlVGltZXIgPSAwO1xuICBwcml2YXRlIHBsYXllckh1cnRUaW1lciA9IDA7XG4gIHByaXZhdGUgcGxheWVyUGFuaWNUaW1lciA9IDA7XG4gIHByaXZhdGUgdGhyb3dBcmNUaW1lciA9IDA7XG4gIHByaXZhdGUgcGxheWVySWRsZU9yaWdpbjogW251bWJlciwgbnVtYmVyXSA9IFswLjUsIDAuOTg0NF07XG4gIHByaXZhdGUgcGxheWVyUGFuaWNPcmlnaW46IFtudW1iZXIsIG51bWJlcl0gPSBbMC41LCAwLjk4NDRdO1xuICBwcml2YXRlIG5leHRTd2FybUlkID0gMTtcbiAgcHJpdmF0ZSBzdHVuZ1N3YXJtcyA9IG5ldyBTZXQ8bnVtYmVyPigpO1xuICBwcml2YXRlIHBsYXllclN0YXRlOiAnaWRsZScgfCAnYWltaW5nJyB8ICdyZWxlYXNlJyB8ICd2aWN0b3J5JyB8ICdwYW5pYycgPSAnaWRsZSc7XG5cbiAgLy8gRHJhZyBhaW1pbmcgc3RhdGVcbiAgcHJpdmF0ZSBpc0RyYWdnaW5nID0gZmFsc2U7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0WCA9IDA7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0WSA9IDA7XG4gIHByaXZhdGUgcHVsbFggPSAwO1xuICBwcml2YXRlIHB1bGxZID0gMDtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcblxuICAvLyBSZXNpemUgbGlzdGVuZXIgcmVmZXJlbmNlXG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86ICgpID0+IHZvaWQ7XG4gIHByaXZhdGUgc2NlbmVSZWFkeSA9IGZhbHNlO1xuICBwcml2YXRlIHBlbmRpbmdMZXZlbDogeyBpZDogbnVtYmVyOyBtb2RlOiBTY3JlZW5TdGF0ZTsgcmV1c2VMYXlvdXQ6IGJvb2xlYW4gfSB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnR2FtZVNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRDYWxsYmFja3MoY2FsbGJhY2tzOiBTY2VuZUNhbGxiYWNrcyk6IHZvaWQge1xuICAgIHRoaXMuY2FsbGJhY2tzID0gY2FsbGJhY2tzO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLnBhY2soJ3BsYXllcl9pZGxlX3BhY2snLCAnYXNzZXRzL3BsYXllcl9pZGxlL3BhY2suanNvbicpO1xuICAgIHRoaXMubG9hZC5wYWNrKCdwbGF5ZXJfd2FzcF9wYW5pY19wYWNrJywgJ2Fzc2V0cy9wbGF5ZXJfd2FzcF9wYW5pYy9wYWNrLmpzb24nKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JnX3N1bm55JywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9iZ19zdW5ueS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JnX3JhaW55JywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9iZ19yYWlueS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21hbmdvX3RyZWUnLCAnYXNzZXRzL3Nwcml0ZXMvbWFuZ29fdHJlZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21hbmdvJywgJ2Fzc2V0cy9zcHJpdGVzL21hbmdvLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbWFuZ29faXJvbicsICdhc3NldHMvc3ByaXRlcy9tYW5nb19pcm9uLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZGlydF9iaWtlJywgJ2Fzc2V0cy9zcHJpdGVzL2RpcnRfYmlrZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ3BsYXllcicsICdhc3NldHMvc3ByaXRlcy9wbGF5ZXJfc2hlZXRfNHgxLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDI1NixcbiAgICAgIGZyYW1lSGVpZ2h0OiAyNTYsXG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCd3YXNwX25lc3QnLCAnYXNzZXRzL3Nwcml0ZXMvd2FzcF9uZXN0XzJ4MS5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnd2FzcCcsICdhc3NldHMvc3ByaXRlcy93YXNwX3NoZWV0XzJ4MS5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiAyNTYsXG4gICAgICBmcmFtZUhlaWdodDogMjU2LFxuICAgIH0pO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnc3RvbmVzJywgJ2Fzc2V0cy9zcHJpdGVzL3N0b25lc19zaGVldF8yeDEucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLndvcmxkVGltZSA9IDA7XG5cbiAgICBjb25zdCBpZGxlTWV0YSA9IHRoaXMuY2FjaGUuanNvbi5nZXQoJ3BsYXllcl9pZGxlX19hbmltcycpIGFzXG4gICAgICB8IHsgb3JpZ2luPzogW251bWJlciwgbnVtYmVyXSB9XG4gICAgICB8IHVuZGVmaW5lZDtcbiAgICBpZiAoQXJyYXkuaXNBcnJheShpZGxlTWV0YT8ub3JpZ2luKSAmJiBpZGxlTWV0YS5vcmlnaW4ubGVuZ3RoID09PSAyKSB7XG4gICAgICB0aGlzLnBsYXllcklkbGVPcmlnaW4gPSBbaWRsZU1ldGEub3JpZ2luWzBdLCBpZGxlTWV0YS5vcmlnaW5bMV1dO1xuICAgIH1cblxuICAgIGNvbnN0IHBhbmljTWV0YSA9IHRoaXMuY2FjaGUuanNvbi5nZXQoJ3BsYXllcl93YXNwX3BhbmljX19hbmltcycpIGFzXG4gICAgICB8IHsgb3JpZ2luPzogW251bWJlciwgbnVtYmVyXSB9XG4gICAgICB8IHVuZGVmaW5lZDtcbiAgICBpZiAoQXJyYXkuaXNBcnJheShwYW5pY01ldGE/Lm9yaWdpbikgJiYgcGFuaWNNZXRhLm9yaWdpbi5sZW5ndGggPT09IDIpIHtcbiAgICAgIHRoaXMucGxheWVyUGFuaWNPcmlnaW4gPSBbcGFuaWNNZXRhLm9yaWdpblswXSwgcGFuaWNNZXRhLm9yaWdpblsxXV07XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLmFuaW1zLmV4aXN0cygnd2FzcF9mbHknKSkge1xuICAgICAgdGhpcy5hbmltcy5jcmVhdGUoe1xuICAgICAgICBrZXk6ICd3YXNwX2ZseScsXG4gICAgICAgIGZyYW1lczogdGhpcy5hbmltcy5nZW5lcmF0ZUZyYW1lTnVtYmVycygnd2FzcCcsIHsgc3RhcnQ6IDAsIGVuZDogMSB9KSxcbiAgICAgICAgZnJhbWVSYXRlOiAxOCxcbiAgICAgICAgcmVwZWF0OiAtMSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKFdPUkxEX1dJRFRIICogMC41LCBXT1JMRF9IRUlHSFQgKiAwLjUsICdiZ19zdW5ueScpLnNldERlcHRoKDApO1xuICAgIHRoaXMucml2ZXJHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEpO1xuICAgIHRoaXMud2luZEJhY2tHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDUpO1xuXG4gICAgdGhpcy5kaXJ0QmlrZVNoYWRvd0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNyk7XG4gICAgdGhpcy5kaXJ0QmlrZVNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoRElSVF9CSUtFX1gsIERJUlRfQklLRV9ZLCAnZGlydF9iaWtlJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjk4NSlcbiAgICAgIC5zZXRTY2FsZShESVJUX0JJS0VfU0NBTEUpXG4gICAgICAuc2V0RGVwdGgoOCk7XG5cbiAgICB0aGlzLnBsYXllclNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuc3ByaXRlKFBMQVlFUl9YLCBHUk9VTkRfWSArIDQsICdwbGF5ZXInLCAwKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuOTYpXG4gICAgICAuc2V0U2NhbGUoMC43MilcbiAgICAgIC5zZXREZXB0aCgxNSk7XG5cbiAgICB0aGlzLmxvYWRlZFN0b25lU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5zcHJpdGUoVEhST1dfT1JJR0lOX1gsIFRIUk9XX09SSUdJTl9ZLCAnc3RvbmVzJywgMClcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjc0KVxuICAgICAgLnNldFNjYWxlKDAuMTE1KVxuICAgICAgLnNldERlcHRoKDE3KTtcblxuICAgIHRoaXMubWFuZ29HbG93R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg5KTtcbiAgICB0aGlzLm5lc3RTaGllbGRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEyKTtcbiAgICB0aGlzLmZvbGlhZ2VHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEzKTtcbiAgICB0aGlzLnRyYWplY3RvcnlHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE4KTtcbiAgICB0aGlzLmZ4R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyNCk7XG4gICAgdGhpcy53aW5kRnJvbnRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDI2KTtcbiAgICB0aGlzLndlYXRoZXJHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDI4KTtcblxuICAgIHRoaXMuaW5pdFJhaW5Ecm9wcygpO1xuICAgIHRoaXMuaW5pdFdpbmRBdG1vc3BoZXJlKCk7XG4gICAgdGhpcy5pbml0R3Jhc3NUdWZ0cygpO1xuICAgIHRoaXMuYmluZElucHV0KCk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8uY2xlYXJDYXB0dXJlcygpO1xuXG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKCkgPT4gdGhpcy51cGRhdGVDYW1lcmFMYXlvdXQoKTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuc2NlbmVSZWFkeSA9IHRydWU7XG4gICAgdGhpcy51cGRhdGVDYW1lcmFMYXlvdXQoKTtcbiAgICBjb25zdCBpbml0aWFsID0gdGhpcy5wZW5kaW5nTGV2ZWw7XG4gICAgdGhpcy5wZW5kaW5nTGV2ZWwgPSBudWxsO1xuICAgIGlmIChpbml0aWFsKSB7XG4gICAgICB0aGlzLmxvYWRMZXZlbChpbml0aWFsLmlkLCBpbml0aWFsLm1vZGUsIGluaXRpYWwucmV1c2VMYXlvdXQpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBzYXZlID0gZ2V0U2F2ZSgpO1xuICAgICAgdGhpcy5saXZlcyA9IHNhdmUuY3VycmVudFJ1bkxpdmVzO1xuICAgICAgdGhpcy5ydW5NYW5nb2VzS25vY2tlZCA9IHNhdmUuY3VycmVudFJ1bk1hbmdvZXM7XG4gICAgICB0aGlzLnJ1bk5lc3RzRGVzdHJveWVkID0gc2F2ZS5jdXJyZW50UnVuTmVzdHM7XG4gICAgICB0aGlzLmxvYWRMZXZlbChzYXZlLmN1cnJlbnRSdW5MZXZlbCwgJ3RpdGxlJywgZmFsc2UpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaW5pdFJhaW5Ecm9wcygpOiB2b2lkIHtcbiAgICB0aGlzLnJhaW5Ecm9wcyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgODU7IGkrKykge1xuICAgICAgdGhpcy5yYWluRHJvcHMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCkgKiAoV09STERfV0lEVEggKyAzMDApIC0gMTUwLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpICogV09STERfSEVJR0hULFxuICAgICAgICBsZW46IDE2ICsgTWF0aC5yYW5kb20oKSAqIDE2LFxuICAgICAgICBzcGVlZDogNjgwICsgTWF0aC5yYW5kb20oKSAqIDI2MCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaW5pdFdpbmRBdG1vc3BoZXJlKCk6IHZvaWQge1xuICAgIHRoaXMud2luZFN0cmVha3MgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE4OyBpKyspIHtcbiAgICAgIGNvbnN0IGlzQmFjayA9IGkgPCA4O1xuICAgICAgY29uc3QgbWF4TGlmZSA9IDIuMCArIE1hdGgucmFuZG9tKCkgKiAxLjY7XG4gICAgICB0aGlzLndpbmRTdHJlYWtzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpICogKFdPUkxEX1dJRFRIICsgMjgwKSAtIDE0MCxcbiAgICAgICAgeTogaXNCYWNrID8gNjUgKyBNYXRoLnJhbmRvbSgpICogMjkwIDogMTIwICsgTWF0aC5yYW5kb20oKSAqIChHUk9VTkRfWSAtIDIxMCksXG4gICAgICAgIGxlbmd0aDogKGlzQmFjayA/IDEyNSA6IDExMCkgKyBNYXRoLnJhbmRvbSgpICogMTIwLFxuICAgICAgICBhbXA6IChpc0JhY2sgPyA2IDogOCkgKyBNYXRoLnJhbmRvbSgpICogOSxcbiAgICAgICAgd2F2ZXM6IDAuOCArIE1hdGgucmFuZG9tKCkgKiAwLjYsXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIHNwZWVkTXVsOiAwLjggKyBNYXRoLnJhbmRvbSgpICogMC40OCxcbiAgICAgICAgdGhpY2tuZXNzOiBpc0JhY2sgPyAyLjIgKyBNYXRoLnJhbmRvbSgpICogMS4zIDogMi42ICsgTWF0aC5yYW5kb20oKSAqIDEuNixcbiAgICAgICAgYWxwaGE6IGlzQmFjayA/IDAuMzQgKyBNYXRoLnJhbmRvbSgpICogMC4xNiA6IDAuNDQgKyBNYXRoLnJhbmRvbSgpICogMC4yLFxuICAgICAgICBsYXllcjogaXNCYWNrID8gJ2JhY2snIDogJ2Zyb250JyxcbiAgICAgICAgY3VybDogTWF0aC5yYW5kb20oKSA8IDAuNDIsXG4gICAgICAgIGxpZmU6IE1hdGgucmFuZG9tKCkgKiBtYXhMaWZlLFxuICAgICAgICBtYXhMaWZlLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgY29uc3QgbGVhZlBhbGV0dGVzOiBBcnJheTx7IGNvbG9yOiBudW1iZXI7IGhpZ2hsaWdodDogbnVtYmVyIH0+ID0gW1xuICAgICAgeyBjb2xvcjogMHg1MmE4MzIsIGhpZ2hsaWdodDogMHg5Y2UyNWIgfSxcbiAgICAgIHsgY29sb3I6IDB4M2Y4ZjI5LCBoaWdobGlnaHQ6IDB4N2ZkMTRiIH0sXG4gICAgICB7IGNvbG9yOiAweDc2YjgzNiwgaGlnaGxpZ2h0OiAweGMyZWM2YiB9LFxuICAgICAgeyBjb2xvcjogMHg5ZWM0M2IsIGhpZ2hsaWdodDogMHhlOGY1ODIgfSxcbiAgICBdO1xuICAgIHRoaXMud2luZExlYXZlcyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjY7IGkrKykge1xuICAgICAgY29uc3QgaXNMZWFmID0gaSA8IDE1O1xuICAgICAgY29uc3QgcGFsID0gbGVhZlBhbGV0dGVzW2kgJSBsZWFmUGFsZXR0ZXMubGVuZ3RoXTtcbiAgICAgIHRoaXMud2luZExlYXZlcy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSAqIChXT1JMRF9XSURUSCArIDE0MCkgLSA3MCxcbiAgICAgICAgeTogODAgKyBNYXRoLnJhbmRvbSgpICogKEdST1VORF9ZIC0gMTIwKSxcbiAgICAgICAgdnlCYXNlOiBpc0xlYWYgPyAxNCArIE1hdGgucmFuZG9tKCkgKiAyNCA6IC00ICsgTWF0aC5yYW5kb20oKSAqIDE2LFxuICAgICAgICBzaXplOiBpc0xlYWYgPyA2LjUgKyBNYXRoLnJhbmRvbSgpICogNC4yIDogMi40ICsgTWF0aC5yYW5kb20oKSAqIDIuMCxcbiAgICAgICAgYW5nbGU6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgc3BpblNwZWVkOiAoTWF0aC5yYW5kb20oKSA+IDAuNSA/IDEgOiAtMSkgKiAoMS44ICsgTWF0aC5yYW5kb20oKSAqIDMuMiksXG4gICAgICAgIGZsdXR0ZXJQaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICBmbHV0dGVyU3BlZWQ6IDIuNiArIE1hdGgucmFuZG9tKCkgKiAyLjgsXG4gICAgICAgIHNwZWVkTXVsOiBpc0xlYWYgPyAwLjc4ICsgTWF0aC5yYW5kb20oKSAqIDAuNSA6IDAuNjUgKyBNYXRoLnJhbmRvbSgpICogMC42LFxuICAgICAgICBjb2xvcjogaXNMZWFmID8gcGFsLmNvbG9yIDogMHhmZmY3Y2YsXG4gICAgICAgIGhpZ2hsaWdodDogaXNMZWFmID8gcGFsLmhpZ2hsaWdodCA6IDB4ZmZmZmZmLFxuICAgICAgICBhbHBoYTogaXNMZWFmID8gMC45MiA6IDAuNSArIE1hdGgucmFuZG9tKCkgKiAwLjI4LFxuICAgICAgICBraW5kOiBpc0xlYWYgPyAnbGVhZicgOiAncG9sbGVuJyxcbiAgICAgICAgbGF5ZXI6IGkgJSAzID09PSAwID8gJ2JhY2snIDogJ2Zyb250JyxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaW5pdEdyYXNzVHVmdHMoKTogdm9pZCB7XG4gICAgdGhpcy5ncmFzc1R1ZnRzID0gW107XG4gICAgY29uc3QgZ3Jhc3NDb2xvcnMgPSBbMHg0YzhlMjksIDB4NWRhMzMxLCAweDNlN2EyMiwgMHg3M2IzM2FdO1xuICAgIGNvbnN0IHhQb3NpdGlvbnMgPSBbXG4gICAgICA0NDUsIDUxMCwgNTY1LCA2MjUsIDY4MCwgNzM1LCA3OTAsIDg0NSwgOTAwLCA5NTUsXG4gICAgICAxMDEwLCAxMDY1LCAxMTIwLCAxMTc1LCAxMjMwLCAxMjg1LCAxMzQwLCAxMzk1LFxuICAgICAgNTQwLCA2NjAsIDgyMCwgOTg1LCAxMTUwLCAxMzEwLFxuICAgIF07XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB4UG9zaXRpb25zLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBiYWNrUm93ID0gaSA+PSAxODtcbiAgICAgIHRoaXMuZ3Jhc3NUdWZ0cy5wdXNoKHtcbiAgICAgICAgeDogeFBvc2l0aW9uc1tpXSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE4LFxuICAgICAgICB5OiBiYWNrUm93ID8gR1JPVU5EX1kgLSAxMiArIE1hdGgucmFuZG9tKCkgKiA4IDogR1JPVU5EX1kgKyA2ICsgTWF0aC5yYW5kb20oKSAqIDE4LFxuICAgICAgICBzY2FsZTogYmFja1JvdyA/IDAuNzIgKyBNYXRoLnJhbmRvbSgpICogMC4yMiA6IDAuODUgKyBNYXRoLnJhbmRvbSgpICogMC4zNSxcbiAgICAgICAgYmxhZGVzOiAzICsgKGkgJSAyKSxcbiAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgdGludDogZ3Jhc3NDb2xvcnNbaSAlIGdyYXNzQ29sb3JzLmxlbmd0aF0sXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZURpcnRCaWtlVmlzdWFscygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuZGlydEJpa2VTcHJpdGUgfHwgIXRoaXMuZGlydEJpa2VTaGFkb3dHZngpIHJldHVybjtcblxuICAgIGNvbnN0IGlzUmFpbnkgPSB0aGlzLmN1cnJlbnRMZXZlbC53ZWF0aGVyID09PSAncmFpbnknO1xuICAgIGNvbnN0IGlzR29sZGVuID0gQm9vbGVhbih0aGlzLmN1cnJlbnRMZXZlbC5nb2xkZW5XYXZlKTtcblxuICAgIGlmIChpc1JhaW55ICYmIGlzR29sZGVuKSB7XG4gICAgICB0aGlzLmRpcnRCaWtlU3ByaXRlLnNldFRpbnQoMHhkY2Q4YjgpO1xuICAgIH0gZWxzZSBpZiAoaXNSYWlueSkge1xuICAgICAgdGhpcy5kaXJ0QmlrZVNwcml0ZS5zZXRUaW50KDB4Y2ZlNGVlKTtcbiAgICB9IGVsc2UgaWYgKGlzR29sZGVuKSB7XG4gICAgICB0aGlzLmRpcnRCaWtlU3ByaXRlLnNldFRpbnQoMHhmZmU3YjMpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmRpcnRCaWtlU3ByaXRlLmNsZWFyVGludCgpO1xuICAgIH1cblxuICAgIHRoaXMuZGlydEJpa2VTaGFkb3dHZnguY2xlYXIoKTtcbiAgICBjb25zdCBzaGFkb3dDb2xvciA9IGlzUmFpbnkgPyAweDFiMjQyOCA6IDB4MmIxOTBiO1xuICAgIGNvbnN0IHNvZnRBbHBoYSA9IGlzUmFpbnkgPyAwLjE0IDogaXNHb2xkZW4gPyAwLjIgOiAwLjE3O1xuICAgIGNvbnN0IG1pZEFscGhhID0gaXNSYWlueSA/IDAuMjIgOiBpc0dvbGRlbiA/IDAuMyA6IDAuMjY7XG4gICAgY29uc3QgY29udGFjdEFscGhhID0gaXNSYWlueSA/IDAuMzIgOiBpc0dvbGRlbiA/IDAuNDQgOiAwLjQ7XG5cbiAgICAvLyBDb21wdXRlIHdvcmxkLXNwYWNlIGNvbnRhY3QgcG9pbnRzIGZvciB0aGUgMy80IHJlYXItcmlnaHQgZGlydCBiaWtlIHNwcml0ZVxuICAgIGNvbnN0IHJlYXJYID0gRElSVF9CSUtFX1ggLSAxNTcgKiBESVJUX0JJS0VfU0NBTEU7XG4gICAgY29uc3QgcmVhclkgPSBESVJUX0JJS0VfWSArIDAuNyAqIERJUlRfQklLRV9TQ0FMRTtcbiAgICBjb25zdCBzdGFuZFggPSBESVJUX0JJS0VfWCAtIDQyICogRElSVF9CSUtFX1NDQUxFO1xuICAgIGNvbnN0IHN0YW5kWSA9IERJUlRfQklLRV9ZIC0gNTcuMyAqIERJUlRfQklLRV9TQ0FMRTtcbiAgICBjb25zdCBmcm9udFggPSBESVJUX0JJS0VfWCArIDE2OSAqIERJUlRfQklLRV9TQ0FMRTtcbiAgICBjb25zdCBmcm9udFkgPSBESVJUX0JJS0VfWSAtIDY0LjMgKiBESVJUX0JJS0VfU0NBTEU7XG5cbiAgICBjb25zdCBtaWRYID0gKHJlYXJYICsgZnJvbnRYKSAqIDAuNTtcbiAgICBjb25zdCBtaWRZID0gKHJlYXJZICsgZnJvbnRZKSAqIDAuNSAtIDI7XG4gICAgY29uc3Qgcm9hZEFuZ2xlID0gTWF0aC5hdGFuMihmcm9udFkgLSByZWFyWSwgZnJvbnRYIC0gcmVhclgpO1xuXG4gICAgY29uc3QgZmlsbFJvdGF0ZWRFbGxpcHNlID0gKFxuICAgICAgY3g6IG51bWJlcixcbiAgICAgIGN5OiBudW1iZXIsXG4gICAgICByeDogbnVtYmVyLFxuICAgICAgcnk6IG51bWJlcixcbiAgICAgIGFuZ2xlOiBudW1iZXIsXG4gICAgICBzZWdtZW50cyA9IDI0LFxuICAgICk6IHZvaWQgPT4ge1xuICAgICAgY29uc3QgY29zQSA9IE1hdGguY29zKGFuZ2xlKTtcbiAgICAgIGNvbnN0IHNpbkEgPSBNYXRoLnNpbihhbmdsZSk7XG4gICAgICBjb25zdCBwdHM6IFBoYXNlci5NYXRoLlZlY3RvcjJbXSA9IFtdO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzZWdtZW50czsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHQgPSAoaSAvIHNlZ21lbnRzKSAqIE1hdGguUEkgKiAyO1xuICAgICAgICBjb25zdCBseCA9IE1hdGguY29zKHQpICogcng7XG4gICAgICAgIGNvbnN0IGx5ID0gTWF0aC5zaW4odCkgKiByeTtcbiAgICAgICAgcHRzLnB1c2goXG4gICAgICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIoXG4gICAgICAgICAgICBjeCArIGx4ICogY29zQSAtIGx5ICogc2luQSxcbiAgICAgICAgICAgIGN5ICsgbHggKiBzaW5BICsgbHkgKiBjb3NBLFxuICAgICAgICAgICksXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgICB0aGlzLmRpcnRCaWtlU2hhZG93R2Z4LmZpbGxQb2ludHMocHRzLCB0cnVlKTtcbiAgICB9O1xuXG4gICAgLy8gU29mdCBvdXRlciBwZW51bWJyYSBhbmdsZWQgYWxvbmcgdGhlIGRpcnQgcm9hZFxuICAgIHRoaXMuZGlydEJpa2VTaGFkb3dHZnguZmlsbFN0eWxlKHNoYWRvd0NvbG9yLCBzb2Z0QWxwaGEpO1xuICAgIGZpbGxSb3RhdGVkRWxsaXBzZShtaWRYICsgMiwgbWlkWSArIDEsIDEwOCwgMjIsIHJvYWRBbmdsZSk7XG5cbiAgICAvLyBNYWluIHVuZGVyLWNoYXNzaXMgY2FzdCBzaGFkb3dcbiAgICB0aGlzLmRpcnRCaWtlU2hhZG93R2Z4LmZpbGxTdHlsZShzaGFkb3dDb2xvciwgbWlkQWxwaGEpO1xuICAgIGZpbGxSb3RhdGVkRWxsaXBzZShtaWRYLCBtaWRZLCA5MiwgMTUsIHJvYWRBbmdsZSk7XG5cbiAgICAvLyBUaWdodCB0aXJlICYga2lja3N0YW5kIGNvbnRhY3Qgc2hhZG93c1xuICAgIHRoaXMuZGlydEJpa2VTaGFkb3dHZnguZmlsbFN0eWxlKHNoYWRvd0NvbG9yLCBjb250YWN0QWxwaGEpO1xuICAgIGZpbGxSb3RhdGVkRWxsaXBzZShyZWFyWCArIDIsIHJlYXJZLCAyNywgOCwgcm9hZEFuZ2xlLCAxOCk7XG4gICAgZmlsbFJvdGF0ZWRFbGxpcHNlKGZyb250WCAtIDIsIGZyb250WSwgMjMsIDcsIHJvYWRBbmdsZSwgMTgpO1xuICAgIHRoaXMuZGlydEJpa2VTaGFkb3dHZnguZmlsbEVsbGlwc2Uoc3RhbmRYLCBzdGFuZFkgKyAxLCAxNiwgNik7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUNhbWVyYUxheW91dCgpOiB2b2lkIHtcbiAgICBjb25zdCB2dyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgdmggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBpZiAodncgPD0gMCB8fCB2aCA8PSAwKSByZXR1cm47XG5cbiAgICBjb25zdCBjYW0gPSB0aGlzLmNhbWVyYXMubWFpbjtcbiAgICBjb25zdCB0YXJnZXRXID0gV09STERfV0lEVEg7XG4gICAgY29uc3QgdGFyZ2V0SCA9IFdPUkxEX0hFSUdIVDtcbiAgICBjb25zdCB6b29tID0gTWF0aC5taW4odncgLyB0YXJnZXRXLCB2aCAvIHRhcmdldEgpO1xuICAgIGNhbS5zZXRab29tKHpvb20pO1xuICAgIGNvbnN0IGNlbnRlclggPSBXT1JMRF9XSURUSCAqIDAuNTtcbiAgICBjb25zdCBjZW50ZXJZID0gV09STERfSEVJR0hUICogMC41O1xuICAgIGNhbS5jZW50ZXJPbihjZW50ZXJYLCBjZW50ZXJZKTtcblxuICAgIC8vIENvdmVyIGVudGlyZSB2aXNpYmxlIHZpZXdwb3J0IHdpdGggYmFja2dyb3VuZCBzbyBubyBibGFjayBiYXJzIGFwcGVhclxuICAgIGNvbnN0IHZpc2libGVXID0gdncgLyB6b29tICsgNDA7XG4gICAgY29uc3QgdmlzaWJsZUggPSB2aCAvIHpvb20gKyA0MDtcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodmlzaWJsZVcgLyB0aGlzLmJnSW1hZ2Uud2lkdGgsIHZpc2libGVIIC8gdGhpcy5iZ0ltYWdlLmhlaWdodCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKGNlbnRlclgsIGNlbnRlclkpLnNldFNjYWxlKGJnU2NhbGUpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRQb2ludGVyV29ybGRQb2ludChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcik6IFBoYXNlci5NYXRoLlZlY3RvcjIge1xuICAgIGNvbnN0IHsgeCwgeSB9ID0gbWFwUG9pbnRlclRvQ2FudmFzKFxuICAgICAgcG9pbnRlcixcbiAgICAgIHRoaXMuZ2FtZS5jYW52YXMsXG4gICAgICB0aGlzLnNjYWxlLndpZHRoLFxuICAgICAgdGhpcy5zY2FsZS5oZWlnaHQsXG4gICAgKTtcbiAgICByZXR1cm4gdGhpcy5jYW1lcmFzLm1haW4uZ2V0V29ybGRQb2ludCh4LCB5KTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZElucHV0KCk6IHZvaWQge1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgICB1bmxvY2tBbmRTdGFydEJnbSgpO1xuXG4gICAgICAvLyBNaWQtYWlyIGRldG9uYXRpb24gZm9yIGV4cGxvc2l2ZSBzdG9uZVxuICAgICAgaWYgKHRoaXMuYWN0aXZlU3RvbmUgJiYgdGhpcy5hY3RpdmVTdG9uZS5hY3RpdmUgJiYgdGhpcy5hY3RpdmVTdG9uZS5leHBsb3NpdmUgJiYgIXRoaXMuYWN0aXZlU3RvbmUuZXhwbG9kZWQpIHtcbiAgICAgICAgdGhpcy5kZXRvbmF0ZVN0b25lKHRoaXMuYWN0aXZlU3RvbmUpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIE9ubHkgc3RhcnQgYWltaW5nIGlmIHJlYWR5IHRvIGZpcmVcbiAgICAgIGlmICh0aGlzLmFjdGl2ZVN0b25lIHx8IHRoaXMuc3RvbmVzUmVtYWluaW5nIDw9IDApIHJldHVybjtcblxuICAgICAgY29uc3Qgd29ybGRQdCA9IHRoaXMuZ2V0UG9pbnRlcldvcmxkUG9pbnQocG9pbnRlcik7XG4gICAgICB0aGlzLmlzRHJhZ2dpbmcgPSB0cnVlO1xuICAgICAgdGhpcy5kcmFnU3RhcnRYID0gd29ybGRQdC54O1xuICAgICAgdGhpcy5kcmFnU3RhcnRZID0gd29ybGRQdC55O1xuICAgICAgdGhpcy5wdWxsWCA9IDA7XG4gICAgICB0aGlzLnB1bGxZID0gMDtcbiAgICAgIHRoaXMuc2V0UGxheWVyUG9zZSgnYWltaW5nJyk7XG4gICAgICB0aGlzLnJlZnJlc2hMb2FkZWRTdG9uZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5pc0RyYWdnaW5nIHx8IHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgICAgY29uc3Qgd29ybGRQdCA9IHRoaXMuZ2V0UG9pbnRlcldvcmxkUG9pbnQocG9pbnRlcik7XG4gICAgICBsZXQgZHggPSB3b3JsZFB0LnggLSB0aGlzLmRyYWdTdGFydFg7XG4gICAgICBsZXQgZHkgPSB3b3JsZFB0LnkgLSB0aGlzLmRyYWdTdGFydFk7XG5cbiAgICAgIC8vIENsYW1wIHB1bGwgdmVjdG9yXG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgaWYgKGRpc3QgPiBNQVhfUFVMTCkge1xuICAgICAgICBkeCA9IChkeCAvIGRpc3QpICogTUFYX1BVTEw7XG4gICAgICAgIGR5ID0gKGR5IC8gZGlzdCkgKiBNQVhfUFVMTDtcbiAgICAgIH1cblxuICAgICAgLy8gQmlhcyB0b3dhcmQgcHVsbGluZyBiYWNrIChsZWZ0KSBzbyBmaXJpbmcgYWx3YXlzIGdvZXMgZm9yd2FyZC1yaWdodFxuICAgICAgaWYgKGR4ID4gLTEwICYmIGRpc3QgPiAxOCkge1xuICAgICAgICBkeCA9IE1hdGgubWluKGR4LCAtMTApO1xuICAgICAgfVxuXG4gICAgICB0aGlzLnB1bGxYID0gZHg7XG4gICAgICB0aGlzLnB1bGxZID0gZHk7XG4gICAgfSk7XG5cbiAgICBjb25zdCByZWxlYXNlUG9pbnRlciA9ICgpID0+IHtcbiAgICAgIGlmICghdGhpcy5pc0RyYWdnaW5nKSByZXR1cm47XG4gICAgICB0aGlzLmlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KHRoaXMucHVsbFgsIHRoaXMucHVsbFkpO1xuICAgICAgaWYgKGRpc3QgPj0gMjQgJiYgdGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLmFjdGl2ZVN0b25lICYmIHRoaXMuc3RvbmVzUmVtYWluaW5nID4gMCkge1xuICAgICAgICBjb25zdCB2eCA9IC10aGlzLnB1bGxYICogTEFVTkNIX1BPV0VSO1xuICAgICAgICBjb25zdCB2eSA9IC10aGlzLnB1bGxZICogTEFVTkNIX1BPV0VSO1xuICAgICAgICB0aGlzLmZpcmVTaG90KHZ4LCB2eSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNldFBsYXllclBvc2UoJ2lkbGUnKTtcbiAgICAgICAgdGhpcy5yZWZyZXNoTG9hZGVkU3RvbmUoKTtcbiAgICAgIH1cbiAgICAgIHRoaXMucHVsbFggPSAwO1xuICAgICAgdGhpcy5wdWxsWSA9IDA7XG4gICAgfTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsIHJlbGVhc2VQb2ludGVyKTtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXBvdXRzaWRlJywgcmVsZWFzZVBvaW50ZXIpO1xuXG4gICAgY29uc3QgaXNUeXBpbmdJbklucHV0ID0gKCk6IGJvb2xlYW4gPT4ge1xuICAgICAgY29uc3QgdGFnID0gKGRvY3VtZW50LmFjdGl2ZUVsZW1lbnQgYXMgSFRNTEVsZW1lbnQgfCBudWxsKT8udGFnTmFtZTtcbiAgICAgIHJldHVybiB0YWcgPT09ICdJTlBVVCcgfHwgdGFnID09PSAnVEVYVEFSRUEnO1xuICAgIH07XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgKE1PQkEgUSwgVywgRSwgUiBmb3IgYWJpbGl0aWVzKVxuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLVEnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BsYXlpbmcnICYmICFpc1R5cGluZ0luSW5wdXQoKSkgdGhpcy51c2VQb3dlclVwKCdleHBsb3NpdmUnKTtcbiAgICB9KTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1XJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdwbGF5aW5nJyAmJiAhaXNUeXBpbmdJbklucHV0KCkpIHRoaXMudXNlUG93ZXJVcCgnd2luZCcpO1xuICAgIH0pO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLUUnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BsYXlpbmcnICYmICFpc1R5cGluZ0luSW5wdXQoKSkgdGhpcy51c2VQb3dlclVwKCdzbW9rZScpO1xuICAgIH0pO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLVInLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BsYXlpbmcnICYmICFpc1R5cGluZ0luSW5wdXQoKSkgdGhpcy51c2VQb3dlclVwKCd1bHRpbWF0ZScpO1xuICAgIH0pO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLVNQQUNFJywgKCkgPT4ge1xuICAgICAgaWYgKFxuICAgICAgICB0aGlzLnNjcmVlblN0YXRlID09PSAncGxheWluZycgJiZcbiAgICAgICAgIWlzVHlwaW5nSW5JbnB1dCgpICYmXG4gICAgICAgIHRoaXMuYWN0aXZlU3RvbmUgJiZcbiAgICAgICAgdGhpcy5hY3RpdmVTdG9uZS5hY3RpdmUgJiZcbiAgICAgICAgdGhpcy5hY3RpdmVTdG9uZS5leHBsb3NpdmUgJiZcbiAgICAgICAgIXRoaXMuYWN0aXZlU3RvbmUuZXhwbG9kZWRcbiAgICAgICkge1xuICAgICAgICB0aGlzLmRldG9uYXRlU3RvbmUodGhpcy5hY3RpdmVTdG9uZSk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgbG9hZExldmVsKFxuICAgIGxldmVsSWQ6IG51bWJlcixcbiAgICBtb2RlOiBTY3JlZW5TdGF0ZSA9ICdwbGF5aW5nJyxcbiAgICByZXVzZUxheW91dCA9IGZhbHNlLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBzYWZlSWQgPSBNYXRoLm1heCgxLCBNYXRoLmZsb29yKGxldmVsSWQpKTtcbiAgICBpZiAoIXJldXNlTGF5b3V0IHx8IHRoaXMuY3VycmVudExldmVsLmlkICE9PSBzYWZlSWQpIHtcbiAgICAgIHRoaXMuY3VycmVudExldmVsID0gZ2VuZXJhdGVMZXZlbChzYWZlSWQsIHRoaXMubGl2ZXMpO1xuICAgIH0gZWxzZSBpZiAoXG4gICAgICBzYWZlSWQgPj0gMTAgJiZcbiAgICAgIHRoaXMubGl2ZXMgPCBNQVhfTElWRVMgJiZcbiAgICAgIHRoaXMuY3VycmVudExldmVsLm1hbmdvZXMubGVuZ3RoID4gMCAmJlxuICAgICAgIXRoaXMuY3VycmVudExldmVsLm1hbmdvZXMuc29tZSgobSkgPT4gbS5oZWFsaW5nKVxuICAgICkge1xuICAgICAgLy8gRW5zdXJlIHJldHJ5aW5nIHdoaWxlIGluanVyZWQgb2ZmZXJzIGEgaGVhbGluZyBtYW5nbyAoc3RhcnRpbmcgYXQgbGV2ZWwgMTApXG4gICAgICBjb25zdCBub25TcGVjaWFsID0gdGhpcy5jdXJyZW50TGV2ZWwubWFuZ29lcy5maWx0ZXIoKG0pID0+ICFtLmdvbGRlbiAmJiAhbS5pcm9uKTtcbiAgICAgIGNvbnN0IHBvb2wgPVxuICAgICAgICBub25TcGVjaWFsLmxlbmd0aCA+IDBcbiAgICAgICAgICA/IG5vblNwZWNpYWxcbiAgICAgICAgICA6IHRoaXMuY3VycmVudExldmVsLm1hbmdvZXMuZmlsdGVyKChtKSA9PiAhbS5pcm9uKTtcbiAgICAgIGlmIChwb29sLmxlbmd0aCA+IDApIHtcbiAgICAgICAgY29uc3QgY2hvc2VuID0gcG9vbFtNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBwb29sLmxlbmd0aCldO1xuICAgICAgICBjaG9zZW4uaGVhbGluZyA9IHRydWU7XG4gICAgICAgIGNob3Nlbi5nb2xkZW4gPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5zY3JlZW5TdGF0ZSA9IG1vZGU7XG4gICAgaWYgKCF0aGlzLnNjZW5lUmVhZHkpIHtcbiAgICAgIHRoaXMucGVuZGluZ0xldmVsID0geyBpZDogc2FmZUlkLCBtb2RlLCByZXVzZUxheW91dDogdHJ1ZSB9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIENsZWFyIG9sZCBlbnRpdGllc1xuICAgIGZvciAoY29uc3QgdCBvZiB0aGlzLnRyZWVzKSB0LnNwcml0ZS5kZXN0cm95KCk7XG4gICAgdGhpcy50cmVlcyA9IFtdO1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1hbmdvZXMpIHtcbiAgICAgIG0uc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgIG0uaGVhcnRCYWRnZT8uZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLm1hbmdvZXMgPSBbXTtcbiAgICBmb3IgKGNvbnN0IG4gb2YgdGhpcy5uZXN0cykgbi5zcHJpdGUuZGVzdHJveSgpO1xuICAgIHRoaXMubmVzdHMgPSBbXTtcbiAgICBmb3IgKGNvbnN0IHcgb2YgdGhpcy53YXNwcykgdy5zcHJpdGUuZGVzdHJveSgpO1xuICAgIHRoaXMud2FzcHMgPSBbXTtcbiAgICBpZiAodGhpcy5hY3RpdmVTdG9uZSkge1xuICAgICAgdGhpcy5hY3RpdmVTdG9uZS5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgdGhpcy5hY3RpdmVTdG9uZSA9IG51bGw7XG4gICAgfVxuICAgIHRoaXMucGFydGljbGVzID0gW107XG4gICAgdGhpcy5zdG9ybUJvbHRzID0gW107XG5cbiAgICAvLyBSZXNldCBzdGF0ZVxuICAgIHRoaXMuc3RvbmVzUmVtYWluaW5nID0gdGhpcy5jdXJyZW50TGV2ZWwuc3RvbmVzO1xuICAgIHRoaXMucG93ZXJVcHMgPSB7IC4uLnRoaXMuY3VycmVudExldmVsLnBvd2VyVXBzIH07XG4gICAgdGhpcy5leHBsb3NpdmVBcm1lZCA9IGZhbHNlO1xuICAgIHRoaXMuc21va2VUaW1lciA9IDA7XG4gICAgdGhpcy53aW5kR3VzdFRpbWVyID0gMDtcbiAgICB0aGlzLnVsdGltYXRlVGltZXIgPSAwO1xuICAgIHRoaXMuc2hvdENvbWJvID0gMDtcbiAgICB0aGlzLnNldHRsZVRpbWVyID0gMDtcbiAgICB0aGlzLnBsYXllckh1cnRUaW1lciA9IDA7XG4gICAgdGhpcy5wbGF5ZXJQYW5pY1RpbWVyID0gMDtcbiAgICB0aGlzLnRocm93QXJjVGltZXIgPSAwO1xuICAgIHRoaXMuc3R1bmdTd2FybXMuY2xlYXIoKTtcbiAgICB0aGlzLnR3ZWVucy5raWxsVHdlZW5zT2YodGhpcy5wbGF5ZXJTcHJpdGUpO1xuICAgIHRoaXMucGxheWVyU3ByaXRlLmNsZWFyVGludCgpO1xuICAgIHRoaXMucGxheWVyU3ByaXRlLnNldFJvdGF0aW9uKDApO1xuICAgIHRoaXMuaXNEcmFnZ2luZyA9IGZhbHNlO1xuICAgIHRoaXMucHVsbFggPSAwO1xuICAgIHRoaXMucHVsbFkgPSAwO1xuICAgIHRoaXMuc2V0UGxheWVyUG9zZSgnaWRsZScpO1xuXG4gICAgLy8gQmFja2dyb3VuZCAmIHdlYXRoZXIgdGludFxuICAgIGNvbnN0IGJnS2V5ID0gdGhpcy5jdXJyZW50TGV2ZWwud2VhdGhlciA9PT0gJ3JhaW55JyA/ICdiZ19yYWlueScgOiAnYmdfc3VubnknO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRUZXh0dXJlKGJnS2V5KTtcbiAgICBpZiAodGhpcy5jdXJyZW50TGV2ZWwuZ29sZGVuV2F2ZSkge1xuICAgICAgdGhpcy5iZ0ltYWdlLnNldFRpbnQoMHhmZmU2YjApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmJnSW1hZ2UuY2xlYXJUaW50KCk7XG4gICAgfVxuICAgIHRoaXMudXBkYXRlRGlydEJpa2VWaXN1YWxzKCk7XG4gICAgdGhpcy51cGRhdGVDYW1lcmFMYXlvdXQoKTtcblxuICAgIC8vIFNwYXduIHRyZWVzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmN1cnJlbnRMZXZlbC50cmVlcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3Qgc3BlYyA9IHRoaXMuY3VycmVudExldmVsLnRyZWVzW2ldO1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKHNwZWMueCwgR1JPVU5EX1kgKyAxMCwgJ21hbmdvX3RyZWUnKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC45NilcbiAgICAgICAgLnNldFNjYWxlKHNwZWMuc2NhbGUpXG4gICAgICAgIC5zZXREZXB0aCg2KTtcbiAgICAgIGlmICh0aGlzLmN1cnJlbnRMZXZlbC53ZWF0aGVyID09PSAncmFpbnknKSB7XG4gICAgICAgIHNwcml0ZS5zZXRUaW50KDB4ZDhlZWY1KTtcbiAgICAgIH1cbiAgICAgIHRoaXMudHJlZXMucHVzaCh7XG4gICAgICAgIHNwcml0ZSxcbiAgICAgICAgeDogc3BlYy54LFxuICAgICAgICBzY2FsZTogc3BlYy5zY2FsZSxcbiAgICAgICAgcGhhc2U6IGkgKiAxLjQ1ICsgTWF0aC5yYW5kb20oKSAqIDEuMixcbiAgICAgICAgc3dheUFuZ2xlOiAwLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgY29uc3QgZmluZE5lYXJlc3RUcmVlSW5kZXggPSAoeDogbnVtYmVyKTogbnVtYmVyID0+IHtcbiAgICAgIGlmICh0aGlzLnRyZWVzLmxlbmd0aCA9PT0gMCkgcmV0dXJuIC0xO1xuICAgICAgbGV0IGJlc3RJZHggPSAwO1xuICAgICAgbGV0IGJlc3REaXN0ID0gTWF0aC5hYnMoeCAtIHRoaXMudHJlZXNbMF0ueCk7XG4gICAgICBmb3IgKGxldCBpID0gMTsgaSA8IHRoaXMudHJlZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgY29uc3QgZCA9IE1hdGguYWJzKHggLSB0aGlzLnRyZWVzW2ldLngpO1xuICAgICAgICBpZiAoZCA8IGJlc3REaXN0KSB7XG4gICAgICAgICAgYmVzdERpc3QgPSBkO1xuICAgICAgICAgIGJlc3RJZHggPSBpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICByZXR1cm4gYmVzdElkeDtcbiAgICB9O1xuXG4gICAgLy8gU3Bhd24gbWFuZ29lc1xuICAgIGZvciAoY29uc3Qgc3BlYyBvZiB0aGlzLmN1cnJlbnRMZXZlbC5tYW5nb2VzKSB7XG4gICAgICBjb25zdCBpc0lyb24gPSBCb29sZWFuKHNwZWMuaXJvbik7XG4gICAgICBjb25zdCBpc0hlYWxpbmcgPSAhaXNJcm9uICYmIEJvb2xlYW4oc3BlYy5oZWFsaW5nKTtcbiAgICAgIGNvbnN0IGlzR29sZGVuID0gIWlzSXJvbiAmJiAhaXNIZWFsaW5nICYmIEJvb2xlYW4oc3BlYy5nb2xkZW4pO1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKHNwZWMueCwgc3BlYy55LCBpc0lyb24gPyAnbWFuZ29faXJvbicgOiAnbWFuZ28nKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC4xNilcbiAgICAgICAgLnNldFNjYWxlKGlzSXJvbiA/IDAuMjQ1IDogaXNIZWFsaW5nID8gMC4yNSA6IGlzR29sZGVuID8gMC4yNTUgOiAwLjIzKVxuICAgICAgICAuc2V0RGVwdGgoMTApO1xuICAgICAgaWYgKGlzSGVhbGluZykge1xuICAgICAgICBzcHJpdGUuc2V0VGludCgweGZmOWVjNCk7XG4gICAgICB9IGVsc2UgaWYgKGlzR29sZGVuKSB7XG4gICAgICAgIHNwcml0ZS5zZXRUaW50KDB4ZmZmMDhhKTtcbiAgICAgIH1cbiAgICAgIGxldCBoZWFydEJhZGdlOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dCB8IHVuZGVmaW5lZDtcbiAgICAgIGlmIChpc0hlYWxpbmcpIHtcbiAgICAgICAgaGVhcnRCYWRnZSA9IHRoaXMuYWRkXG4gICAgICAgICAgLnRleHQoc3BlYy54ICsgMTksIHNwZWMueSAtIDIsICdcdTI2NjUnLCB7XG4gICAgICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICAgIGZvbnRTaXplOiAnMjRweCcsXG4gICAgICAgICAgICBjb2xvcjogJyNmZjNiNzcnLFxuICAgICAgICAgICAgc3Ryb2tlOiAnI2ZmZjZkZicsXG4gICAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgICAgICAgICByZXNvbHV0aW9uOiBnZXRWaWV3cG9ydE1ldHJpY3MoKS5kcHIsXG4gICAgICAgICAgfSlcbiAgICAgICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgICAgICAuc2V0RGVwdGgoMTIpO1xuICAgICAgfVxuICAgICAgdGhpcy5tYW5nb2VzLnB1c2goe1xuICAgICAgICBzcHJpdGUsXG4gICAgICAgIGhlYXJ0QmFkZ2UsXG4gICAgICAgIHRyZWVJbmRleDogZmluZE5lYXJlc3RUcmVlSW5kZXgoc3BlYy54KSxcbiAgICAgICAgYW5jaG9yWDogc3BlYy54LFxuICAgICAgICBhbmNob3JZOiBzcGVjLnksXG4gICAgICAgIHg6IHNwZWMueCxcbiAgICAgICAgeTogc3BlYy55LFxuICAgICAgICB2eDogMCxcbiAgICAgICAgdnk6IDAsXG4gICAgICAgIHJvdFNwZWVkOiAwLFxuICAgICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICBzdGF0ZTogJ2hhbmdpbmcnLFxuICAgICAgICBnb2xkZW46IGlzR29sZGVuLFxuICAgICAgICBoZWFsaW5nOiBpc0hlYWxpbmcsXG4gICAgICAgIGlyb246IGlzSXJvbixcbiAgICAgICAgYm91bmNlczogMCxcbiAgICAgICAgbm9DaGFpbjogZmFsc2UsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBTcGF3biB3YXNwIG5lc3RzXG4gICAgZm9yIChjb25zdCBzcGVjIG9mIHRoaXMuY3VycmVudExldmVsLm5lc3RzKSB7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAuc3ByaXRlKHNwZWMueCwgc3BlYy55LCAnd2FzcF9uZXN0JywgMClcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNzgpXG4gICAgICAgIC5zZXRTY2FsZSgwLjM0KVxuICAgICAgICAuc2V0RGVwdGgoMTEpO1xuICAgICAgdGhpcy5uZXN0cy5wdXNoKHtcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICB0cmVlSW5kZXg6IGZpbmROZWFyZXN0VHJlZUluZGV4KHNwZWMueCksXG4gICAgICAgIGFuY2hvclg6IHNwZWMueCxcbiAgICAgICAgYW5jaG9yWTogc3BlYy55LFxuICAgICAgICB4OiBzcGVjLngsXG4gICAgICAgIHk6IHNwZWMueSxcbiAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgZGlzdHVyYmVkOiBmYWxzZSxcbiAgICAgICAgZGVzdHJveWVkOiBmYWxzZSxcbiAgICAgICAgc2hpZWxkZWQ6IEJvb2xlYW4oc3BlYy5zaGllbGRlZCB8fCB0aGlzLmN1cnJlbnRMZXZlbC5pZCA+PSAyMCksXG4gICAgICAgIHNoaWVsZFBvcFRpbWVyOiAwLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5yZWZyZXNoTG9hZGVkU3RvbmUoKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0R2FtZUZyb21UaXRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzYXZlID0gZ2V0U2F2ZSgpO1xuICAgIHRoaXMubGl2ZXMgPSBzYXZlLmN1cnJlbnRSdW5MaXZlcztcbiAgICB0aGlzLnJ1bk1hbmdvZXNLbm9ja2VkID0gc2F2ZS5jdXJyZW50UnVuTWFuZ29lcztcbiAgICB0aGlzLnJ1bk5lc3RzRGVzdHJveWVkID0gc2F2ZS5jdXJyZW50UnVuTmVzdHM7XG4gICAgY29uc3QgcmV1c2UgPSB0aGlzLmN1cnJlbnRMZXZlbC5pZCA9PT0gc2F2ZS5jdXJyZW50UnVuTGV2ZWw7XG4gICAgdGhpcy5sb2FkTGV2ZWwoc2F2ZS5jdXJyZW50UnVuTGV2ZWwsICdwbGF5aW5nJywgcmV1c2UpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0TmV3UnVuKCk6IHZvaWQge1xuICAgIHRoaXMubGl2ZXMgPSBNQVhfTElWRVM7XG4gICAgdGhpcy5ydW5NYW5nb2VzS25vY2tlZCA9IDA7XG4gICAgdGhpcy5ydW5OZXN0c0Rlc3Ryb3llZCA9IDA7XG4gICAgdm9pZCBzZXRDdXJyZW50UnVuUHJvZ3Jlc3MoMSwgTUFYX0xJVkVTLCAwLCAwKTtcbiAgICB0aGlzLmxvYWRMZXZlbCgxLCAncGxheWluZycsIGZhbHNlKTtcbiAgfVxuXG4gIHB1YmxpYyByZXRyeUN1cnJlbnRMZXZlbCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5saXZlcyA8PSAwKSB7XG4gICAgICB0aGlzLnN0YXJ0TmV3UnVuKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMubG9hZExldmVsKHRoaXMuY3VycmVudExldmVsLmlkLCAncGxheWluZycsIHRydWUpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0TmV4dExldmVsKCk6IHZvaWQge1xuICAgIGNvbnN0IG5leHRJZCA9IHRoaXMuY3VycmVudExldmVsLmlkICsgMTtcbiAgICB2b2lkIHNldEN1cnJlbnRSdW5Qcm9ncmVzcyhuZXh0SWQsIHRoaXMubGl2ZXMsIHRoaXMucnVuTWFuZ29lc0tub2NrZWQsIHRoaXMucnVuTmVzdHNEZXN0cm95ZWQpO1xuICAgIHRoaXMubG9hZExldmVsKG5leHRJZCwgJ3BsYXlpbmcnLCBmYWxzZSk7XG4gIH1cblxuICBwdWJsaWMgcmV0dXJuVG9UaXRsZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgICB0aGlzLmlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnB1bGxYID0gMDtcbiAgICB0aGlzLnB1bGxZID0gMDtcbiAgICB0aGlzLnBsYXllclBhbmljVGltZXIgPSAwO1xuICAgIHRoaXMucGxheWVySHVydFRpbWVyID0gMDtcbiAgICB0aGlzLnRocm93QXJjVGltZXIgPSAwO1xuICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZih0aGlzLnBsYXllclNwcml0ZSk7XG4gICAgdGhpcy5wbGF5ZXJTcHJpdGUuY2xlYXJUaW50KCk7XG4gICAgdGhpcy5wbGF5ZXJTcHJpdGUuc2V0Um90YXRpb24oMCk7XG4gICAgdGhpcy5zZXRQbGF5ZXJQb3NlKCdpZGxlJyk7XG4gICAgdGhpcy5sb2FkZWRTdG9uZVNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRQb3J0cmFpdFN0YXRlKCk6IFBvcnRyYWl0U3RhdGUge1xuICAgIGlmICh0aGlzLnBsYXllclN0YXRlID09PSAndmljdG9yeScpIHJldHVybiAndmljdG9yeSc7XG4gICAgaWYgKHRoaXMucGxheWVyU3RhdGUgPT09ICdwYW5pYycgfHwgdGhpcy5wbGF5ZXJIdXJ0VGltZXIgPiAwKSByZXR1cm4gJ3N0dW5nJztcbiAgICByZXR1cm4gJ25vcm1hbCc7XG4gIH1cblxuICBwcml2YXRlIHNldFBsYXllclBvc2UocG9zZTogJ2lkbGUnIHwgJ2FpbWluZycgfCAncmVsZWFzZScgfCAndmljdG9yeScgfCAncGFuaWMnKTogdm9pZCB7XG4gICAgY29uc3QgcHJldlBvcnRyYWl0ID0gdGhpcy5nZXRQb3J0cmFpdFN0YXRlKCk7XG4gICAgY29uc3Qgd2FzUGFuaWMgPSB0aGlzLnBsYXllclN0YXRlID09PSAncGFuaWMnO1xuICAgIHRoaXMucGxheWVyU3RhdGUgPSBwb3NlO1xuXG4gICAgaWYgKHBvc2UgPT09ICdwYW5pYycpIHtcbiAgICAgIHRoaXMucGxheWVyU3ByaXRlLnNldE9yaWdpbih0aGlzLnBsYXllclBhbmljT3JpZ2luWzBdLCB0aGlzLnBsYXllclBhbmljT3JpZ2luWzFdKTtcbiAgICAgIHRoaXMucGxheWVyU3ByaXRlLnNldFNjYWxlKDEpO1xuICAgICAgdGhpcy5wbGF5ZXJTcHJpdGUuc2V0Um90YXRpb24oMCk7XG4gICAgICBpZiAoIXdhc1BhbmljKSB7XG4gICAgICAgIHRoaXMucGxheWVyU3ByaXRlLnNldFBvc2l0aW9uKFBMQVlFUl9YLCBHUk9VTkRfWSArIDgpO1xuICAgICAgfVxuICAgICAgdGhpcy5wbGF5ZXJTcHJpdGUuYW5pbXMudGltZVNjYWxlID0gMS4yNTtcbiAgICAgIGlmICh0aGlzLmFuaW1zLmV4aXN0cygncGxheWVyX3dhc3BfcGFuaWMnKSkge1xuICAgICAgICB0aGlzLnBsYXllclNwcml0ZS5wbGF5KCdwbGF5ZXJfd2FzcF9wYW5pYycsIHRydWUpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NlbmVSZWFkeSAmJiB0aGlzLmdldFBvcnRyYWl0U3RhdGUoKSAhPT0gcHJldlBvcnRyYWl0KSB7XG4gICAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHBvc2UgPT09ICdpZGxlJyAmJiB0aGlzLmFuaW1zLmV4aXN0cygncGxheWVyX2lkbGUnKSkge1xuICAgICAgdGhpcy5wbGF5ZXJTcHJpdGUuc2V0T3JpZ2luKHRoaXMucGxheWVySWRsZU9yaWdpblswXSwgdGhpcy5wbGF5ZXJJZGxlT3JpZ2luWzFdKTtcbiAgICAgIHRoaXMucGxheWVyU3ByaXRlLnNldFNjYWxlKDEpO1xuICAgICAgdGhpcy5wbGF5ZXJTcHJpdGUuc2V0Um90YXRpb24oMCk7XG4gICAgICB0aGlzLnBsYXllclNwcml0ZS5zZXRQb3NpdGlvbihQTEFZRVJfWCwgR1JPVU5EX1kgKyA2KTtcbiAgICAgIHRoaXMucGxheWVyU3ByaXRlLmFuaW1zLnRpbWVTY2FsZSA9IDE7XG4gICAgICB0aGlzLnBsYXllclNwcml0ZS5wbGF5KCdwbGF5ZXJfaWRsZScsIHRydWUpO1xuICAgICAgaWYgKHRoaXMuc2NlbmVSZWFkeSAmJiB0aGlzLmdldFBvcnRyYWl0U3RhdGUoKSAhPT0gcHJldlBvcnRyYWl0KSB7XG4gICAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHdhc1BhbmljIHx8IHRoaXMucGxheWVyU3ByaXRlLmFuaW1zLmlzUGxheWluZykge1xuICAgICAgdGhpcy5wbGF5ZXJTcHJpdGUuc3RvcCgpO1xuICAgIH1cbiAgICB0aGlzLnBsYXllclNwcml0ZS5hbmltcy50aW1lU2NhbGUgPSAxO1xuICAgIGNvbnN0IGZyYW1lTWFwID0geyBpZGxlOiAwLCBhaW1pbmc6IDEsIHJlbGVhc2U6IDIsIHZpY3Rvcnk6IDMgfTtcbiAgICB0aGlzLnBsYXllclNwcml0ZS5zZXRUZXh0dXJlKCdwbGF5ZXInLCBmcmFtZU1hcFtwb3NlXSk7XG4gICAgdGhpcy5wbGF5ZXJTcHJpdGUuc2V0T3JpZ2luKDAuNSwgMC45Nik7XG4gICAgdGhpcy5wbGF5ZXJTcHJpdGUuc2V0U2NhbGUoMC43Mik7XG4gICAgdGhpcy5wbGF5ZXJTcHJpdGUuc2V0Um90YXRpb24oMCk7XG4gICAgdGhpcy5wbGF5ZXJTcHJpdGUuc2V0UG9zaXRpb24oUExBWUVSX1gsIEdST1VORF9ZICsgNCk7XG4gICAgaWYgKHBvc2UgPT09ICdyZWxlYXNlJykge1xuICAgICAgdGhpcy5wbGF5ZXJQb3NlVGltZXIgPSAwLjQyO1xuICAgICAgdGhpcy50d2VlbnMua2lsbFR3ZWVuc09mKHRoaXMucGxheWVyU3ByaXRlKTtcbiAgICAgIHRoaXMucGxheWVyU3ByaXRlLnNldFBvc2l0aW9uKFBMQVlFUl9YICsgMTIsIEdST1VORF9ZICsgNCk7XG4gICAgICB0aGlzLnBsYXllclNwcml0ZS5zZXRSb3RhdGlvbigwLjA2NSk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiB0aGlzLnBsYXllclNwcml0ZSxcbiAgICAgICAgeDogUExBWUVSX1gsXG4gICAgICAgIHJvdGF0aW9uOiAwLFxuICAgICAgICBkdXJhdGlvbjogMjQwLFxuICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgIH0pO1xuICAgIH1cbiAgICBpZiAodGhpcy5zY2VuZVJlYWR5ICYmIHRoaXMuZ2V0UG9ydHJhaXRTdGF0ZSgpICE9PSBwcmV2UG9ydHJhaXQpIHtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRIZWxkU3RvbmVQb3NpdGlvbigpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIGlmICh0aGlzLmlzRHJhZ2dpbmcpIHtcbiAgICAgIGNvbnN0IHB1bGxSYXRpbyA9IE1hdGgubWluKDEsIE1hdGguaHlwb3QodGhpcy5wdWxsWCwgdGhpcy5wdWxsWSkgLyBNQVhfUFVMTCk7XG4gICAgICAvLyBDdXBwZWQgcmlnaHQgdGhyb3dpbmcgaGFuZCBpbiBGcmFtZSAxIChhaW1pbmcgd2luZC11cClcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHg6IFBMQVlFUl9YIC0gNjYgKyB0aGlzLnB1bGxYICogMC4xNCAtIHB1bGxSYXRpbyAqIDYsXG4gICAgICAgIHk6IEdST1VORF9ZIC0gMTEwICsgdGhpcy5wdWxsWSAqIDAuMTQsXG4gICAgICB9O1xuICAgIH1cbiAgICAvLyBSZWxheGVkIHJpZ2h0IGhhbmQgaW4gaWRsZSB3aGVuIGFuIGV4cGxvc2l2ZSBzdG9uZSBpcyBhcm1lZCAodHJhY2tzIGdlbnRsZSBpZGxlIGJyZWF0aClcbiAgICBjb25zdCBpZGxlQm9iID0gTWF0aC5zaW4odGhpcy53b3JsZFRpbWUgKiAzLjEpICogMS44O1xuICAgIGNvbnN0IGlkbGVTd2F5WCA9IE1hdGguc2luKHRoaXMud29ybGRUaW1lICogMS41NSkgKiAxLjI7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IFBMQVlFUl9YIC0gMzAgKyBpZGxlU3dheVgsXG4gICAgICB5OiBHUk9VTkRfWSAtIDU2ICsgaWRsZUJvYixcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoTG9hZGVkU3RvbmUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2hvdyA9XG4gICAgICB0aGlzLnNjcmVlblN0YXRlID09PSAncGxheWluZycgJiZcbiAgICAgICF0aGlzLmFjdGl2ZVN0b25lICYmXG4gICAgICB0aGlzLnN0b25lc1JlbWFpbmluZyA+IDAgJiZcbiAgICAgICh0aGlzLmlzRHJhZ2dpbmcgfHwgdGhpcy5leHBsb3NpdmVBcm1lZCk7XG4gICAgdGhpcy5sb2FkZWRTdG9uZVNwcml0ZS5zZXRWaXNpYmxlKHNob3cpO1xuICAgIHRoaXMubG9hZGVkU3RvbmVTcHJpdGUuc2V0RnJhbWUodGhpcy5leHBsb3NpdmVBcm1lZCA/IDEgOiAwKTtcbiAgICB0aGlzLmxvYWRlZFN0b25lU3ByaXRlLnNldFNjYWxlKHRoaXMuZXhwbG9zaXZlQXJtZWQgPyAwLjEzIDogMC4xMSk7XG4gICAgY29uc3QgcG9zID0gdGhpcy5nZXRIZWxkU3RvbmVQb3NpdGlvbigpO1xuICAgIHRoaXMubG9hZGVkU3RvbmVTcHJpdGUuc2V0UG9zaXRpb24ocG9zLngsIHBvcy55KTtcbiAgfVxuXG4gIHB1YmxpYyBmaXJlU2hvdCh2eDogbnVtYmVyLCB2eTogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLmFjdGl2ZVN0b25lIHx8IHRoaXMuc3RvbmVzUmVtYWluaW5nIDw9IDApIHtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICB0aGlzLnN0b25lc1JlbWFpbmluZyAtPSAxO1xuICAgIGNvbnN0IGlzRXhwbG9zaXZlID0gdGhpcy5leHBsb3NpdmVBcm1lZDtcbiAgICB0aGlzLmV4cGxvc2l2ZUFybWVkID0gZmFsc2U7XG4gICAgdGhpcy5zaG90Q29tYm8gPSAwO1xuICAgIHRoaXMuc2V0dGxlVGltZXIgPSAwO1xuXG4gICAgY29uc3Qgc3RvbmVTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLnNwcml0ZShUSFJPV19PUklHSU5fWCwgVEhST1dfT1JJR0lOX1ksICdzdG9uZXMnLCBpc0V4cGxvc2l2ZSA/IDEgOiAwKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNzQpXG4gICAgICAuc2V0U2NhbGUoaXNFeHBsb3NpdmUgPyAwLjE0IDogMC4xMilcbiAgICAgIC5zZXREZXB0aCgxOSk7XG5cbiAgICB0aGlzLmFjdGl2ZVN0b25lID0ge1xuICAgICAgc3ByaXRlOiBzdG9uZVNwcml0ZSxcbiAgICAgIHg6IFRIUk9XX09SSUdJTl9YLFxuICAgICAgeTogVEhST1dfT1JJR0lOX1ksXG4gICAgICB2eCxcbiAgICAgIHZ5LFxuICAgICAgZXhwbG9zaXZlOiBpc0V4cGxvc2l2ZSxcbiAgICAgIGFjdGl2ZTogdHJ1ZSxcbiAgICAgIGV4cGxvZGVkOiBmYWxzZSxcbiAgICAgIGFnZTogMCxcbiAgICAgIGhpdENvdW50OiAwLFxuICAgICAgYm91bmNlZE5lc3RzOiBuZXcgU2V0KCksXG4gICAgfTtcblxuICAgIHRoaXMudGhyb3dBcmNUaW1lciA9IDAuMjI7XG4gICAgdGhpcy5zZXRQbGF5ZXJQb3NlKCdyZWxlYXNlJyk7XG4gICAgdGhpcy5sb2FkZWRTdG9uZVNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICBwbGF5U2Z4KCdsYXVuY2gnLCB7IHZvbHVtZTogMC43NSwgaml0dGVyOiAwLjA4IH0pO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgdXNlUG93ZXJVcCh0eXBlOiBQb3dlclVwVHlwZSk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlblN0YXRlICE9PSAncGxheWluZycpIHJldHVybiBmYWxzZTtcblxuICAgIGlmICh0eXBlID09PSAnZXhwbG9zaXZlJykge1xuICAgICAgaWYgKHRoaXMuZXhwbG9zaXZlQXJtZWQpIHtcbiAgICAgICAgLy8gQ2FuY2VsIGFybWluZyBhbmQgcmVmdW5kXG4gICAgICAgIHRoaXMuZXhwbG9zaXZlQXJtZWQgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5wb3dlclVwcy5leHBsb3NpdmUgKz0gMTtcbiAgICAgICAgcGxheVNmeCgnY2xpY2snKTtcbiAgICAgICAgdGhpcy5yZWZyZXNoTG9hZGVkU3RvbmUoKTtcbiAgICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5wb3dlclVwcy5leHBsb3NpdmUgPD0gMCB8fCB0aGlzLnN0b25lc1JlbWFpbmluZyA8PSAwKSByZXR1cm4gZmFsc2U7XG4gICAgICB0aGlzLnBvd2VyVXBzLmV4cGxvc2l2ZSAtPSAxO1xuICAgICAgdGhpcy5leHBsb3NpdmVBcm1lZCA9IHRydWU7XG4gICAgICBwbGF5U2Z4KCdjbGljaycsIHsgcmF0ZTogMS4yNSB9KTtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoVEhST1dfT1JJR0lOX1ggKyAyMCwgVEhST1dfT1JJR0lOX1kgLSA1OCwgJ1x1MDBBMUVYUExPU0lWQSBMSVNUQSEnLCAnI2ZmN2IxYScpO1xuICAgICAgdGhpcy5yZWZyZXNoTG9hZGVkU3RvbmUoKTtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG5cbiAgICBpZiAodHlwZSA9PT0gJ3dpbmQnKSB7XG4gICAgICBpZiAodGhpcy5wb3dlclVwcy53aW5kIDw9IDApIHJldHVybiBmYWxzZTtcbiAgICAgIHRoaXMucG93ZXJVcHMud2luZCAtPSAxO1xuICAgICAgdGhpcy53aW5kR3VzdFRpbWVyID0gMS45O1xuICAgICAgcGxheVNmeCgnd2luZCcsIHsgdm9sdW1lOiAwLjggfSk7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KDY5MCwgMjIwLCAnXHUwMEExUlx1MDBDMUZBR0EgREUgVklFTlRPIScsICcjNWNlMWZmJyk7XG5cbiAgICAgIC8vIEJsb3cgYXdheSBhY3RpdmUgd2FzcHNcbiAgICAgIGZvciAoY29uc3QgdyBvZiB0aGlzLndhc3BzKSB7XG4gICAgICAgIHcuYmxvd25Bd2F5ID0gdHJ1ZTtcbiAgICAgICAgdy52eCA9IDcyMDtcbiAgICAgICAgdy52eSA9IC0xODAgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxNjA7XG4gICAgICB9XG4gICAgICB0aGlzLnBsYXllclBhbmljVGltZXIgPSBNYXRoLm1pbih0aGlzLnBsYXllclBhbmljVGltZXIsIDAuMzUpO1xuXG4gICAgICAvLyBQdXNoIGFjdGl2ZSBzdG9uZVxuICAgICAgaWYgKHRoaXMuYWN0aXZlU3RvbmUgJiYgdGhpcy5hY3RpdmVTdG9uZS5hY3RpdmUpIHtcbiAgICAgICAgdGhpcy5hY3RpdmVTdG9uZS52eCArPSAyNDA7XG4gICAgICAgIHRoaXMuYWN0aXZlU3RvbmUudnkgLT0gODU7XG4gICAgICB9XG5cbiAgICAgIC8vIFNoYWtlIGxvb3NlIHJpcGUvc2xpcHBlcnkgbWFuZ29lcyAoaXJvbiBtYW5nb2VzIGFyZSBpbW11bmUgdG8gd2luZClcbiAgICAgIGNvbnN0IGhhbmdpbmcgPSB0aGlzLm1hbmdvZXMuZmlsdGVyKChtKSA9PiBtLnN0YXRlID09PSAnaGFuZ2luZycgJiYgIW0uaXJvbik7XG4gICAgICBjb25zdCBrbm9ja0NvdW50ID0gdGhpcy5jdXJyZW50TGV2ZWwud2VhdGhlciA9PT0gJ3JhaW55JyA/IDIgOiAxO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBNYXRoLm1pbihrbm9ja0NvdW50LCBoYW5naW5nLmxlbmd0aCk7IGkrKykge1xuICAgICAgICBjb25zdCBtID0gaGFuZ2luZ1tpXTtcbiAgICAgICAgdGhpcy5rbm9ja01hbmdvKG0sIDIzMCArIE1hdGgucmFuZG9tKCkgKiAxMTAsIC0xMTAsIGZhbHNlKTtcbiAgICAgIH1cbiAgICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1hbmdvZXMpIHtcbiAgICAgICAgaWYgKG0uc3RhdGUgPT09ICdoYW5naW5nJyAmJiBtLmlyb24pIHtcbiAgICAgICAgICB0aGlzLnNob3dJcm9uSW1tdW5pdHlGZWVkYmFjayhtKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuXG4gICAgaWYgKHR5cGUgPT09ICdzbW9rZScpIHtcbiAgICAgIGlmICh0aGlzLnBvd2VyVXBzLnNtb2tlIDw9IDAgfHwgdGhpcy5zbW9rZVRpbWVyID4gMCkgcmV0dXJuIGZhbHNlO1xuICAgICAgdGhpcy5wb3dlclVwcy5zbW9rZSAtPSAxO1xuICAgICAgdGhpcy5zbW9rZVRpbWVyID0gMTIuMDtcbiAgICAgIHBsYXlTZngoJ3Ntb2tlJywgeyB2b2x1bWU6IDAuOCB9KTtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoUExBWUVSX1ggKyA0MCwgR1JPVU5EX1kgLSAxOTAsICdcdTAwQTFIVU1PIFBST1RFQ1RPUiEnLCAnI2U5ZTFmZicpO1xuXG4gICAgICAvLyBDYWxtIGFueSBjdXJyZW50bHkgYnV6emluZyB3YXNwc1xuICAgICAgZm9yIChjb25zdCB3IG9mIHRoaXMud2FzcHMpIHtcbiAgICAgICAgaWYgKCF3LmNhbG1lZCkge1xuICAgICAgICAgIHcuY2FsbWVkID0gdHJ1ZTtcbiAgICAgICAgICB3LnZ4ID0gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNjA7XG4gICAgICAgICAgdy52eSA9IC0xMjA7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHRoaXMucGxheWVyUGFuaWNUaW1lciA9IE1hdGgubWluKHRoaXMucGxheWVyUGFuaWNUaW1lciwgMC4zNSk7XG5cbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG5cbiAgICBpZiAodHlwZSA9PT0gJ3VsdGltYXRlJykge1xuICAgICAgaWYgKHRoaXMucG93ZXJVcHMudWx0aW1hdGUgPD0gMCB8fCB0aGlzLnVsdGltYXRlVGltZXIgPiAwKSByZXR1cm4gZmFsc2U7XG4gICAgICB0aGlzLnBvd2VyVXBzLnVsdGltYXRlIC09IDE7XG4gICAgICB0aGlzLnVsdGltYXRlVGltZXIgPSAxLjQ1O1xuICAgICAgdGhpcy5zaG90Q29tYm8gPSAwO1xuXG4gICAgICBwbGF5U2Z4KCd3aW5kJywgeyB2b2x1bWU6IDAuOSwgcmF0ZTogMC45IH0pO1xuICAgICAgcGxheVNmeCgnZXhwbG9zaW9uJywgeyB2b2x1bWU6IDAuODUsIHJhdGU6IDEuMDUgfSk7XG4gICAgICBwbGF5U2Z4KCdzdGFyJywgeyB2b2x1bWU6IDAuNzUsIHJhdGU6IDEuMSB9KTtcbiAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDMyMCwgMC4wMTUpO1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4uZmxhc2goMjgwLCAyNTUsIDIyNCwgMTAyLCBmYWxzZSk7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KDc2MCwgMTc1LCAnXHUwMEExVE9STUVOVEEgVFJPUElDQUwhJywgJyNmZmU4NTQnKTtcblxuICAgICAgLy8gQmxvdyBhd2F5IGFsbCBhY3RpdmUgd2FzcHMgc2FmZWx5XG4gICAgICBmb3IgKGNvbnN0IHcgb2YgdGhpcy53YXNwcykge1xuICAgICAgICB3LmJsb3duQXdheSA9IHRydWU7XG4gICAgICAgIHcudnggPSA3ODA7XG4gICAgICAgIHcudnkgPSAtMjIwICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTgwO1xuICAgICAgfVxuICAgICAgdGhpcy5wbGF5ZXJQYW5pY1RpbWVyID0gMDtcbiAgICAgIGlmICh0aGlzLnBsYXllclN0YXRlID09PSAncGFuaWMnKSB7XG4gICAgICAgIHRoaXMuc2V0UGxheWVyUG9zZSgnaWRsZScpO1xuICAgICAgfVxuXG4gICAgICAvLyBTZWxlY3QgdXAgdG8gNiB2YWxpZCB0YXJnZXRzICh1bmZhbGxlbiBub24taXJvbiBtYW5nb2VzIGFuZC9vciBhY3RpdmUgd2FzcCBuZXN0cylcbiAgICAgIHR5cGUgU3Rvcm1DYW5kaWRhdGUgPVxuICAgICAgICB8IHsga2luZDogJ21hbmdvJzsgbWFuZ286IE1hbmdvRW50aXR5OyB4OiBudW1iZXI7IHk6IG51bWJlciB9XG4gICAgICAgIHwgeyBraW5kOiAnbmVzdCc7IG5lc3Q6IE5lc3RFbnRpdHk7IHg6IG51bWJlcjsgeTogbnVtYmVyIH07XG5cbiAgICAgIGNvbnN0IGNhbmRpZGF0ZXM6IFN0b3JtQ2FuZGlkYXRlW10gPSBbXTtcbiAgICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1hbmdvZXMpIHtcbiAgICAgICAgaWYgKG0uc3RhdGUgPT09ICdoYW5naW5nJykge1xuICAgICAgICAgIGlmIChtLmlyb24pIHtcbiAgICAgICAgICAgIHRoaXMuc2hvd0lyb25JbW11bml0eUZlZWRiYWNrKG0pO1xuICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgfVxuICAgICAgICAgIGNhbmRpZGF0ZXMucHVzaCh7IGtpbmQ6ICdtYW5nbycsIG1hbmdvOiBtLCB4OiBtLngsIHk6IG0ueSB9KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgZm9yIChjb25zdCBuIG9mIHRoaXMubmVzdHMpIHtcbiAgICAgICAgaWYgKCFuLmRlc3Ryb3llZCkge1xuICAgICAgICAgIGNhbmRpZGF0ZXMucHVzaCh7IGtpbmQ6ICduZXN0JywgbmVzdDogbiwgeDogbi54LCB5OiBuLnkgLSAxMCB9KTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBGaXNoZXItWWF0ZXMgc2h1ZmZsZSBzbyBtYW5nb2VzIGFuZCBuZXN0cyBhcmUgbWl4ZWQgZmFpcmx5LCB0aGVuIGNhcCBhdCBNQVhfVUxUSU1BVEVfVEFSR0VUUyAoNilcbiAgICAgIGZvciAobGV0IGkgPSBjYW5kaWRhdGVzLmxlbmd0aCAtIDE7IGkgPiAwOyBpLS0pIHtcbiAgICAgICAgY29uc3QgaiA9IE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIChpICsgMSkpO1xuICAgICAgICBjb25zdCB0bXAgPSBjYW5kaWRhdGVzW2ldO1xuICAgICAgICBjYW5kaWRhdGVzW2ldID0gY2FuZGlkYXRlc1tqXTtcbiAgICAgICAgY2FuZGlkYXRlc1tqXSA9IHRtcDtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGNob3NlbiA9IGNhbmRpZGF0ZXNcbiAgICAgICAgLnNsaWNlKDAsIE1BWF9VTFRJTUFURV9UQVJHRVRTKVxuICAgICAgICAuc29ydCgoYSwgYikgPT4gYS54IC0gYi54KTtcblxuICAgICAgY2hvc2VuLmZvckVhY2goKHRhcmdldCwgaWR4KSA9PiB7XG4gICAgICAgIGNvbnN0IHN0YXJ0WCA9IHRhcmdldC54IC0gMjEwO1xuICAgICAgICBjb25zdCBzdGFydFkgPSAtNjAgLSBpZHggKiAyNDtcbiAgICAgICAgY29uc3QgZHkgPSBNYXRoLm1heCgxMjAsIHRhcmdldC55IC0gc3RhcnRZKTtcbiAgICAgICAgY29uc3QgdHJhdmVsVGltZSA9IDAuMzQ7XG4gICAgICAgIHRoaXMuc3Rvcm1Cb2x0cy5wdXNoKHtcbiAgICAgICAgICBkZWxheTogaWR4ICogMC4xMSxcbiAgICAgICAgICB4OiBzdGFydFgsXG4gICAgICAgICAgeTogc3RhcnRZLFxuICAgICAgICAgIHZ4OiAodGFyZ2V0LnggLSBzdGFydFgpIC8gdHJhdmVsVGltZSxcbiAgICAgICAgICB2eTogZHkgLyB0cmF2ZWxUaW1lLFxuICAgICAgICAgIHRhcmdldFg6IHRhcmdldC54LFxuICAgICAgICAgIHRhcmdldFk6IHRhcmdldC55LFxuICAgICAgICAgIHRhcmdldE1hbmdvOiB0YXJnZXQua2luZCA9PT0gJ21hbmdvJyA/IHRhcmdldC5tYW5nbyA6IG51bGwsXG4gICAgICAgICAgdGFyZ2V0TmVzdDogdGFyZ2V0LmtpbmQgPT09ICduZXN0JyA/IHRhcmdldC5uZXN0IDogbnVsbCxcbiAgICAgICAgICBpbXBhY3RlZDogZmFsc2UsXG4gICAgICAgIH0pO1xuICAgICAgfSk7XG5cbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG5cbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVN0b3JtQm9sdHMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0b3JtQm9sdHMubGVuZ3RoID09PSAwKSByZXR1cm47XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5zdG9ybUJvbHRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBiID0gdGhpcy5zdG9ybUJvbHRzW2ldO1xuICAgICAgaWYgKGIuZGVsYXkgPiAwKSB7XG4gICAgICAgIGIuZGVsYXkgLT0gZHQ7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICBiLnggKz0gYi52eCAqIGR0O1xuICAgICAgYi55ICs9IGIudnkgKiBkdDtcblxuICAgICAgLy8gR29sZGVuIG1ldGVvciB0cmFpbCBwYXJ0aWNsZXNcbiAgICAgIGlmIChNYXRoLnJhbmRvbSgpIDwgZHQgKiA0NSkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgICB4OiBiLnggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxMCxcbiAgICAgICAgICB5OiBiLnkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxMCxcbiAgICAgICAgICB2eDogLWIudnggKiAwLjEyICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNjAsXG4gICAgICAgICAgdnk6IC1iLnZ5ICogMC4xMiAtIDIwLFxuICAgICAgICAgIHNpemU6IDUgKyBNYXRoLnJhbmRvbSgpICogNSxcbiAgICAgICAgICBjb2xvcjogTWF0aC5yYW5kb20oKSA+IDAuMzUgPyAweGZmZTA0NyA6IDB4ZmY3YjFhLFxuICAgICAgICAgIGFscGhhOiAwLjk1LFxuICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgbWF4TGlmZTogMC4zMixcbiAgICAgICAgICBncmF2aXR5OiAtMjAsXG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICBpZiAoYi55ID49IGIudGFyZ2V0WSkge1xuICAgICAgICBiLmltcGFjdGVkID0gdHJ1ZTtcbiAgICAgICAgcGxheVNmeCgnZXhwbG9zaW9uJywgeyB2b2x1bWU6IDAuNTUsIHJhdGU6IDEuMTUgKyBNYXRoLnJhbmRvbSgpICogMC4yIH0pO1xuICAgICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxMjAsIDAuMDA3KTtcblxuICAgICAgICBpZiAoYi50YXJnZXRNYW5nbykge1xuICAgICAgICAgIHRoaXMuc3Bhd25TcGxhc2goYi50YXJnZXRYLCBiLnRhcmdldFksIDB4ZmZlMDQ3LCAxNik7XG4gICAgICAgICAgdGhpcy5zcGF3blNwbGFzaChiLnRhcmdldFgsIGIudGFyZ2V0WSwgMHhmZjdiMWEsIDEwKTtcbiAgICAgICAgICBpZiAoYi50YXJnZXRNYW5nby5zdGF0ZSA9PT0gJ2hhbmdpbmcnICYmICFiLnRhcmdldE1hbmdvLmlyb24pIHtcbiAgICAgICAgICAgIHRoaXMua25vY2tNYW5nbyhiLnRhcmdldE1hbmdvLCAxNjAgKyBNYXRoLnJhbmRvbSgpICogMTQwLCAtMTQwLCBmYWxzZSwgdHJ1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2UgaWYgKGIudGFyZ2V0TmVzdCAmJiAhYi50YXJnZXROZXN0LmRlc3Ryb3llZCkge1xuICAgICAgICAgIGlmIChiLnRhcmdldE5lc3Quc2hpZWxkZWQpIHtcbiAgICAgICAgICAgIHRoaXMuc3Bhd25TcGxhc2goYi50YXJnZXRYLCBiLnRhcmdldFksIDB4ZmZlMDQ3LCA4KTtcbiAgICAgICAgICAgIHRoaXMuZGVmbGVjdEV4cGxvc2lvbk9uTmVzdChiLnRhcmdldE5lc3QpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICB0aGlzLnNwYXduU3BsYXNoKGIudGFyZ2V0WCwgYi50YXJnZXRZLCAweGZmZTA0NywgMTQpO1xuICAgICAgICAgICAgdGhpcy5zcGF3blNwbGFzaChiLnRhcmdldFgsIGIudGFyZ2V0WSwgMHhmZjdiMWEsIDgpO1xuICAgICAgICAgICAgdGhpcy5kZXN0cm95V2FzcE5lc3QoYi50YXJnZXROZXN0KTtcbiAgICAgICAgICB9XG4gICAgICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnNwYXduU3BsYXNoKGIudGFyZ2V0WCwgYi50YXJnZXRZLCAweGZmZTA0NywgMTIpO1xuICAgICAgICB9XG5cbiAgICAgICAgdGhpcy5zdG9ybUJvbHRzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5zdG9ybUJvbHRzLmxlbmd0aCA9PT0gMCAmJiB0aGlzLnVsdGltYXRlVGltZXIgPD0gMCkge1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhTXM6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGFNcyAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLndvcmxkVGltZSArPSBkdDtcblxuICAgIGlmICh0aGlzLnBsYXllclBvc2VUaW1lciA+IDApIHtcbiAgICAgIHRoaXMucGxheWVyUG9zZVRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMucGxheWVyUG9zZVRpbWVyIDw9IDAgJiYgdGhpcy5wbGF5ZXJTdGF0ZSA9PT0gJ3JlbGVhc2UnKSB7XG4gICAgICAgIHRoaXMuc2V0UGxheWVyUG9zZSgnaWRsZScpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLnBsYXllclN0YXRlID09PSAncGFuaWMnKSB7XG4gICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMucGxheWVyUGFuaWNUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMucGxheWVyUGFuaWNUaW1lciAtIGR0KTtcbiAgICAgICAgaWYgKHRoaXMucGxheWVyUGFuaWNUaW1lciA8PSAwKSB7XG4gICAgICAgICAgdGhpcy5zZXRQbGF5ZXJQb3NlKCdpZGxlJyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnBsYXllclN0YXRlID09PSAncGFuaWMnICYmICF0aGlzLnR3ZWVucy5pc1R3ZWVuaW5nKHRoaXMucGxheWVyU3ByaXRlKSkge1xuICAgICAgICBjb25zdCBqaXR0ZXJYID0gTWF0aC5zaW4odGhpcy53b3JsZFRpbWUgKiAzNCkgKiAzLjU7XG4gICAgICAgIGNvbnN0IGhvcFkgPSBNYXRoLmFicyhNYXRoLnNpbih0aGlzLndvcmxkVGltZSAqIDE2KSkgKiA2O1xuICAgICAgICB0aGlzLnBsYXllclNwcml0ZS5zZXRQb3NpdGlvbihQTEFZRVJfWCArIGppdHRlclgsIEdST1VORF9ZICsgOCAtIGhvcFkpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLnBsYXllckh1cnRUaW1lciA+IDApIHtcbiAgICAgIGNvbnN0IHByZXZQb3J0cmFpdCA9IHRoaXMuZ2V0UG9ydHJhaXRTdGF0ZSgpO1xuICAgICAgdGhpcy5wbGF5ZXJIdXJ0VGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLnBsYXllckh1cnRUaW1lciAtIGR0KTtcbiAgICAgIGlmICh0aGlzLnBsYXllckh1cnRUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMucGxheWVyU3ByaXRlLmNsZWFyVGludCgpO1xuICAgICAgICBpZiAodGhpcy5nZXRQb3J0cmFpdFN0YXRlKCkgIT09IHByZXZQb3J0cmFpdCkge1xuICAgICAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IGJsaW5rUmVkID0gTWF0aC5mbG9vcih0aGlzLnBsYXllckh1cnRUaW1lciAqIDE4KSAlIDIgPT09IDA7XG4gICAgICAgIGlmIChibGlua1JlZCkge1xuICAgICAgICAgIHRoaXMucGxheWVyU3ByaXRlLnNldFRpbnQoMHhmZjRkNGQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMucGxheWVyU3ByaXRlLmNsZWFyVGludCgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc21va2VUaW1lciA+IDApIHtcbiAgICAgIGNvbnN0IHByZXZTZWMgPSBNYXRoLmNlaWwodGhpcy5zbW9rZVRpbWVyKTtcbiAgICAgIHRoaXMuc21va2VUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuc21va2VUaW1lciAtIGR0KTtcbiAgICAgIGlmIChNYXRoLnJhbmRvbSgpIDwgZHQgKiAxMCkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgICB4OiBQTEFZRVJfWCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE0MCxcbiAgICAgICAgICB5OiBHUk9VTkRfWSAtIDMwIC0gTWF0aC5yYW5kb20oKSAqIDEzMCxcbiAgICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMzUsXG4gICAgICAgICAgdnk6IC0zOCAtIE1hdGgucmFuZG9tKCkgKiAzNSxcbiAgICAgICAgICBzaXplOiAxNiArIE1hdGgucmFuZG9tKCkgKiAxOCxcbiAgICAgICAgICBjb2xvcjogMHhlYWU0ZmYsXG4gICAgICAgICAgYWxwaGE6IDAuNDUsXG4gICAgICAgICAgbGlmZTogMCxcbiAgICAgICAgICBtYXhMaWZlOiAxLjQsXG4gICAgICAgICAgZ3Jhdml0eTogLTE1LFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IG5leHRTZWMgPSBNYXRoLmNlaWwodGhpcy5zbW9rZVRpbWVyKTtcbiAgICAgIGlmIChuZXh0U2VjICE9PSBwcmV2U2VjIHx8IHRoaXMuc21va2VUaW1lciA9PT0gMCkge1xuICAgICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLndpbmRHdXN0VGltZXIgPiAwKSB7XG4gICAgICB0aGlzLndpbmRHdXN0VGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLndpbmRHdXN0VGltZXIgLSBkdCk7XG4gICAgICBpZiAodGhpcy53aW5kR3VzdFRpbWVyID09PSAwKSB7XG4gICAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMudWx0aW1hdGVUaW1lciA+IDApIHtcbiAgICAgIHRoaXMudWx0aW1hdGVUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMudWx0aW1hdGVUaW1lciAtIGR0KTtcbiAgICAgIGlmICh0aGlzLnVsdGltYXRlVGltZXIgPT09IDAgJiYgdGhpcy5zdG9ybUJvbHRzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLnVwZGF0ZVN0b3JtQm9sdHMoZHQpO1xuXG4gICAgaWYgKHRoaXMudGhyb3dBcmNUaW1lciA+IDApIHtcbiAgICAgIHRoaXMudGhyb3dBcmNUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMudGhyb3dBcmNUaW1lciAtIGR0KTtcbiAgICB9XG5cbiAgICBjb25zdCBhbWJpZW50V2luZCA9IHRoaXMuY3VycmVudExldmVsLndlYXRoZXIgPT09ICdzdW5ueScgPyAwIDogdGhpcy5jdXJyZW50TGV2ZWwud2luZEFjY2VsO1xuICAgIGNvbnN0IGVmZmVjdGl2ZVdpbmQgPSBhbWJpZW50V2luZCArICh0aGlzLndpbmRHdXN0VGltZXIgPiAwID8gMjIwIDogMCk7XG4gICAgY29uc3QgYWJzV2luZCA9IE1hdGguYWJzKGVmZmVjdGl2ZVdpbmQpO1xuICAgIGNvbnN0IGlzQ2FsbSA9IGFic1dpbmQgPCAwLjU7XG5cbiAgICAvLyBTdWJ0bGUgcHJvY2VkdXJhbCBpZGxlIHBvbGlzaCAoa2VlcHMgcGxheWVyX2lkbGUgYW5pbWF0aW9uIGdyb3VuZGVkIGFuZCBhZGRzIGZhbGxiYWNrIGJyZWF0aGluZylcbiAgICBpZiAodGhpcy5wbGF5ZXJTdGF0ZSA9PT0gJ2lkbGUnICYmICF0aGlzLnR3ZWVucy5pc1R3ZWVuaW5nKHRoaXMucGxheWVyU3ByaXRlKSkge1xuICAgICAgaWYgKHRoaXMuYW5pbXMuZXhpc3RzKCdwbGF5ZXJfaWRsZScpKSB7XG4gICAgICAgIGNvbnN0IHdpbmRMZWFuID0gaXNDYWxtID8gMCA6IFBoYXNlci5NYXRoLkNsYW1wKGVmZmVjdGl2ZVdpbmQgKiAwLjAwMDEyLCAtMC4wMTIsIDAuMDEyKTtcbiAgICAgICAgY29uc3QgYnJlZXplUHVsc2UgPSBpc0NhbG0gPyAwIDogTWF0aC5zaW4odGhpcy53b3JsZFRpbWUgKiAyLjQpICogMC4wMDQ7XG4gICAgICAgIHRoaXMucGxheWVyU3ByaXRlLnNldFJvdGF0aW9uKHdpbmRMZWFuICsgYnJlZXplUHVsc2UpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgYnJlYXRoID0gTWF0aC5zaW4odGhpcy53b3JsZFRpbWUgKiAzLjEpO1xuICAgICAgICB0aGlzLnBsYXllclNwcml0ZS5zZXRTY2FsZSgwLjcyICogKDEgLSBicmVhdGggKiAwLjAxMiksIDAuNzIgKiAoMSArIGJyZWF0aCAqIDAuMDE4KSk7XG4gICAgICAgIHRoaXMucGxheWVyU3ByaXRlLnNldFJvdGF0aW9uKE1hdGguc2luKHRoaXMud29ybGRUaW1lICogMS41NSkgKiAwLjAxOCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3dheSB0cmVlcyBnZW50bHkgaW4gcmVzcG9uc2UgdG8gd2luZCBkaXJlY3Rpb24gYW5kIHN0cmVuZ3RoXG4gICAgdGhpcy51cGRhdGVUcmVlcyhlZmZlY3RpdmVXaW5kKTtcblxuICAgIC8vIFVwZGF0ZSBoYW5naW5nICYgZmFsbGluZyBtYW5nb2VzIChzeW5jZWQgdG8gc3dheWluZyB0cmVlIGNhbm9waWVzKVxuICAgIHRoaXMudXBkYXRlTWFuZ29lcyhkdCwgZWZmZWN0aXZlV2luZCk7XG5cbiAgICAvLyBVcGRhdGUgbmVzdHMgZ2VudGxlIHN3YXkgKHN5bmNlZCB0byBzd2F5aW5nIHRyZWUgY2Fub3BpZXMpICYgc2hpZWxkIHBvcCB0aW1lclxuICAgIGNvbnN0IHdpbmROb3JtID0gaXNDYWxtID8gMCA6IFBoYXNlci5NYXRoLkNsYW1wKGFic1dpbmQgLyA1NSwgMC4xNCwgMS44KTtcbiAgICBjb25zdCBuZXN0V2luZFRpbHQgPSBpc0NhbG0gPyAwIDogUGhhc2VyLk1hdGguQ2xhbXAoZWZmZWN0aXZlV2luZCAqIDAuMDAxMSwgLTAuMTEsIDAuMTQpO1xuICAgIGZvciAoY29uc3QgbiBvZiB0aGlzLm5lc3RzKSB7XG4gICAgICBpZiAobi5kZXN0cm95ZWQpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgdHJlZSA9IG4udHJlZUluZGV4ID49IDAgPyB0aGlzLnRyZWVzW24udHJlZUluZGV4XSA6IHVuZGVmaW5lZDtcbiAgICAgIGNvbnN0IGhlaWdodEFib3ZlUm9vdCA9IEdST1VORF9ZICsgMTAgLSBuLmFuY2hvclk7XG4gICAgICBjb25zdCBjYW5vcHlEeCA9IHRyZWUgPyBNYXRoLnNpbih0cmVlLnN3YXlBbmdsZSkgKiBoZWlnaHRBYm92ZVJvb3QgOiAwO1xuICAgICAgY29uc3QgY2Fub3B5RHkgPSB0cmVlID8gKDEgLSBNYXRoLmNvcyh0cmVlLnN3YXlBbmdsZSkpICogaGVpZ2h0QWJvdmVSb290IDogMDtcbiAgICAgIG4ueCA9IG4uYW5jaG9yWCArIGNhbm9weUR4O1xuICAgICAgbi55ID0gbi5hbmNob3JZICsgY2Fub3B5RHk7XG4gICAgICBuLnNwcml0ZS5zZXRQb3NpdGlvbihuLngsIG4ueSk7XG5cbiAgICAgIGNvbnN0IHN3YXlBbXAgPSBpc0NhbG1cbiAgICAgICAgPyAwLjAxXG4gICAgICAgIDogMC4wNDUgKyB3aW5kTm9ybSAqIDAuMDU1ICsgKHRoaXMud2luZEd1c3RUaW1lciA+IDAgPyAwLjE0IDogMCk7XG4gICAgICBjb25zdCBzd2F5RnJlcSA9IGlzQ2FsbSA/IDEuMTUgOiAyLjEgKyB3aW5kTm9ybSAqIDAuOTtcbiAgICAgIGNvbnN0IHN3YXkgPSBNYXRoLnNpbih0aGlzLndvcmxkVGltZSAqIHN3YXlGcmVxICsgbi5waGFzZSkgKiBzd2F5QW1wICsgbmVzdFdpbmRUaWx0O1xuICAgICAgbi5zcHJpdGUuc2V0Um90YXRpb24oc3dheSk7XG4gICAgICBpZiAobi5zaGllbGRQb3BUaW1lciA+IDApIHtcbiAgICAgICAgbi5zaGllbGRQb3BUaW1lciA9IE1hdGgubWF4KDAsIG4uc2hpZWxkUG9wVGltZXIgLSBkdCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGFjdGl2ZSBzdG9uZVxuICAgIHRoaXMudXBkYXRlU3RvbmUoZHQsIGVmZmVjdGl2ZVdpbmQpO1xuXG4gICAgLy8gVXBkYXRlIHdhc3Agc3dhcm1zXG4gICAgdGhpcy51cGRhdGVXYXNwcyhkdCk7XG5cbiAgICAvLyBVcGRhdGUgcGFydGljbGVzLCB3aW5kIGF0bW9zcGhlcmUgJiByYWluXG4gICAgdGhpcy51cGRhdGVQYXJ0aWNsZXMoZHQpO1xuICAgIHRoaXMudXBkYXRlV2luZEF0bW9zcGhlcmUoZHQsIGVmZmVjdGl2ZVdpbmQpO1xuICAgIGlmICh0aGlzLmN1cnJlbnRMZXZlbC53ZWF0aGVyID09PSAncmFpbnknKSB7XG4gICAgICB0aGlzLnVwZGF0ZVJhaW4oZHQsIGVmZmVjdGl2ZVdpbmQpO1xuICAgIH1cblxuICAgIC8vIENoZWNrIHNob3Qgc2V0dGxlbWVudCAvIGxldmVsIHJlc29sdXRpb25cbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLmNoZWNrUm91bmRSZXNvbHV0aW9uKGR0KTtcbiAgICB9XG5cbiAgICAvLyBSZWRyYXcgZHluYW1pYyBncmFwaGljc1xuICAgIHRoaXMuZHJhd1JpdmVyRWZmZWN0cygpO1xuICAgIHRoaXMuZHJhd1dpbmRBdG1vc3BoZXJlKGVmZmVjdGl2ZVdpbmQpO1xuICAgIHRoaXMuZHJhd0dyYXNzVHVmdHMoZWZmZWN0aXZlV2luZCk7XG4gICAgdGhpcy5kcmF3QWltQW5kVHJhamVjdG9yeShlZmZlY3RpdmVXaW5kKTtcbiAgICB0aGlzLmRyYXdGeCgpO1xuICAgIHRoaXMuZHJhd1dlYXRoZXIoZWZmZWN0aXZlV2luZCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVRyZWVzKGVmZmVjdGl2ZVdpbmQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGlzUmFpbnkgPSB0aGlzLmN1cnJlbnRMZXZlbC53ZWF0aGVyID09PSAncmFpbnknO1xuICAgIGNvbnN0IGFic1dpbmQgPSBNYXRoLmFicyhlZmZlY3RpdmVXaW5kKTtcbiAgICBpZiAoYWJzV2luZCA8IDAuNSkge1xuICAgICAgZm9yIChjb25zdCB0IG9mIHRoaXMudHJlZXMpIHtcbiAgICAgICAgdC5zd2F5QW5nbGUgPSAwO1xuICAgICAgICB0LnNwcml0ZS5zZXRSb3RhdGlvbigwKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgd2luZE5vcm0gPSBQaGFzZXIuTWF0aC5DbGFtcChhYnNXaW5kIC8gNTUsIDAuMTQsIDEuOCk7XG4gICAgLy8gUG9zaXRpdmUgd2luZEFjY2VsIGJsb3dzIHJpZ2h0ICgrWCksIGNsb2Nrd2lzZSByb3RhdGlvbiBsZWFucyB0b3Agb2YgdHJlZSByaWdodFxuICAgIGNvbnN0IHdpbmRCaWFzID0gUGhhc2VyLk1hdGguQ2xhbXAoZWZmZWN0aXZlV2luZCAqIDAuMDAwNTIsIC0wLjA0LCAwLjA1Mik7XG4gICAgY29uc3Qgc3dheUFtcCA9ICgwLjAwNyArIHdpbmROb3JtICogMC4wMTMpICogKGlzUmFpbnkgPyAxLjIgOiAxKTtcbiAgICBjb25zdCBzd2F5RnJlcSA9IDEuNTUgKyB3aW5kTm9ybSAqIDEuMTtcblxuICAgIGZvciAoY29uc3QgdCBvZiB0aGlzLnRyZWVzKSB7XG4gICAgICBjb25zdCBwcmltYXJ5ID0gTWF0aC5zaW4odGhpcy53b3JsZFRpbWUgKiBzd2F5RnJlcSArIHQucGhhc2UpICogc3dheUFtcDtcbiAgICAgIGNvbnN0IHNlY29uZGFyeSA9IE1hdGguc2luKHRoaXMud29ybGRUaW1lICogc3dheUZyZXEgKiAyLjE1ICsgdC5waGFzZSAqIDEuNykgKiAoc3dheUFtcCAqIDAuMyk7XG4gICAgICB0LnN3YXlBbmdsZSA9IHdpbmRCaWFzICsgcHJpbWFyeSArIHNlY29uZGFyeTtcbiAgICAgIHQuc3ByaXRlLnNldFJvdGF0aW9uKHQuc3dheUFuZ2xlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU1hbmdvZXMoZHQ6IG51bWJlciwgZWZmZWN0aXZlV2luZDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgaXNSYWlueSA9IHRoaXMuY3VycmVudExldmVsLndlYXRoZXIgPT09ICdyYWlueSc7XG4gICAgY29uc3QgYWJzV2luZCA9IE1hdGguYWJzKGVmZmVjdGl2ZVdpbmQpO1xuICAgIGNvbnN0IGlzQ2FsbSA9IGFic1dpbmQgPCAwLjU7XG4gICAgY29uc3Qgd2luZE5vcm0gPSBpc0NhbG0gPyAwIDogUGhhc2VyLk1hdGguQ2xhbXAoYWJzV2luZCAvIDU1LCAwLjE0LCAxLjgpO1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1hbmdvZXMpIHtcbiAgICAgIGlmIChtLnN0YXRlID09PSAnaGFuZ2luZycpIHtcbiAgICAgICAgY29uc3QgdHJlZSA9IG0udHJlZUluZGV4ID49IDAgPyB0aGlzLnRyZWVzW20udHJlZUluZGV4XSA6IHVuZGVmaW5lZDtcbiAgICAgICAgY29uc3QgaGVpZ2h0QWJvdmVSb290ID0gR1JPVU5EX1kgKyAxMCAtIG0uYW5jaG9yWTtcbiAgICAgICAgY29uc3QgY2Fub3B5RHggPSB0cmVlID8gTWF0aC5zaW4odHJlZS5zd2F5QW5nbGUpICogaGVpZ2h0QWJvdmVSb290IDogMDtcbiAgICAgICAgY29uc3QgY2Fub3B5RHkgPSB0cmVlID8gKDEgLSBNYXRoLmNvcyh0cmVlLnN3YXlBbmdsZSkpICogaGVpZ2h0QWJvdmVSb290IDogMDtcbiAgICAgICAgY29uc3Qgc3RlbVggPSBtLmFuY2hvclggKyBjYW5vcHlEeDtcbiAgICAgICAgY29uc3Qgc3RlbVkgPSBtLmFuY2hvclkgKyBjYW5vcHlEeTtcbiAgICAgICAgbS5zcHJpdGUuc2V0UG9zaXRpb24oc3RlbVgsIHN0ZW1ZKTtcblxuICAgICAgICBjb25zdCBiYXNlU3dheSA9IGlzQ2FsbVxuICAgICAgICAgID8gKGlzUmFpbnkgPyAwLjAyMiA6IDAuMDEpXG4gICAgICAgICAgOiAoaXNSYWlueSA/IDAuMTIgOiAwLjA2NSkgKyB3aW5kTm9ybSAqIDAuMDY1ICsgKHRoaXMud2luZEd1c3RUaW1lciA+IDAgPyAwLjIyIDogMCk7XG4gICAgICAgIGNvbnN0IHN3YXlBbXAgPSBtLmlyb24gPyBiYXNlU3dheSAqIDAuMjUgOiBiYXNlU3dheTtcbiAgICAgICAgLy8gSGFuZ2luZyBvcmlnaW4gaXMgYXQgdG9wIHN0ZW0gKDAuNSwgMC4xNik7IG5lZ2F0aXZlIHJvdGF0aW9uIHB1c2hlcyBib3R0b20gb2YgbWFuZ28gcmlnaHQgKCtYKVxuICAgICAgICBjb25zdCB3aW5kVGlsdCA9IGlzQ2FsbSA/IDAgOiAtUGhhc2VyLk1hdGguQ2xhbXAoZWZmZWN0aXZlV2luZCAqIChtLmlyb24gPyAwLjAwMDMgOiAwLjAwMTgpLCAtMC4yMiwgMC4yOCk7XG4gICAgICAgIGNvbnN0IHN3YXlGcmVxID0gaXNDYWxtID8gMS4yNSA6IDIuNCArIHdpbmROb3JtICogMC45O1xuICAgICAgICBjb25zdCBhbmdsZSA9IE1hdGguc2luKHRoaXMud29ybGRUaW1lICogc3dheUZyZXEgKyBtLnBoYXNlKSAqIHN3YXlBbXAgKyB3aW5kVGlsdDtcbiAgICAgICAgbS5zcHJpdGUuc2V0Um90YXRpb24oYW5nbGUpO1xuICAgICAgICBtLnggPSBzdGVtWCAtIE1hdGguc2luKGFuZ2xlKSAqIDE0O1xuICAgICAgICBtLnkgPSBzdGVtWSArIDIyO1xuXG4gICAgICAgIGlmIChtLmhlYWxpbmcpIHtcbiAgICAgICAgICBpZiAobS5oZWFydEJhZGdlKSB7XG4gICAgICAgICAgICBjb25zdCBib2IgPSBNYXRoLnNpbih0aGlzLndvcmxkVGltZSAqIDQuNSArIG0ucGhhc2UpICogNDtcbiAgICAgICAgICAgIGNvbnN0IGhlYXJ0U2NhbGUgPSAxICsgTWF0aC5zaW4odGhpcy53b3JsZFRpbWUgKiA1ICsgbS5waGFzZSkgKiAwLjE7XG4gICAgICAgICAgICBtLmhlYXJ0QmFkZ2Uuc2V0UG9zaXRpb24obS54ICsgMjAsIG0ueSAtIDI0ICsgYm9iKTtcbiAgICAgICAgICAgIG0uaGVhcnRCYWRnZS5zZXRTY2FsZShoZWFydFNjYWxlKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgLy8gR2VudGxlIGFtYmllbnQgaGVhbGluZyBzcGFya2xlc1xuICAgICAgICAgIGlmIChNYXRoLnJhbmRvbSgpIDwgZHQgKiAyLjQpIHtcbiAgICAgICAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICAgICAgICB4OiBtLnggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAzNCxcbiAgICAgICAgICAgICAgeTogbS55ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjgsXG4gICAgICAgICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxOCxcbiAgICAgICAgICAgICAgdnk6IC0zMiAtIE1hdGgucmFuZG9tKCkgKiAyNCxcbiAgICAgICAgICAgICAgc2l6ZTogMyArIE1hdGgucmFuZG9tKCkgKiAyLjUsXG4gICAgICAgICAgICAgIGNvbG9yOiBNYXRoLnJhbmRvbSgpIDwgMC42NSA/IDB4ZmY3YWEyIDogMHhmZmUwODIsXG4gICAgICAgICAgICAgIGFscGhhOiAwLjksXG4gICAgICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgICAgIG1heExpZmU6IDAuNjUgKyBNYXRoLnJhbmRvbSgpICogMC4zLFxuICAgICAgICAgICAgICBncmF2aXR5OiAtMTIsXG4gICAgICAgICAgICB9KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAobS5zdGF0ZSA9PT0gJ2ZhbGxpbmcnKSB7XG4gICAgICAgIG0udnkgKz0gR1JBVklUWSAqIChtLmlyb24gPyAxLjI1IDogMSkgKiBkdDtcbiAgICAgICAgbS52eCArPSBlZmZlY3RpdmVXaW5kICogKG0uaXJvbiA/IDAuMSA6IDAuNCkgKiBkdDtcbiAgICAgICAgbS54ICs9IG0udnggKiBkdDtcbiAgICAgICAgbS55ICs9IG0udnkgKiBkdDtcbiAgICAgICAgbS5zcHJpdGUuc2V0UG9zaXRpb24obS54LCBtLnkpO1xuICAgICAgICBtLnNwcml0ZS5yb3RhdGlvbiArPSBtLnJvdFNwZWVkICogZHQ7XG5cbiAgICAgICAgLy8gQ2hhaW4gcmVhY3Rpb246IGZhbGxpbmcgbWFuZ28gY2FuIGtub2NrIG90aGVyIGhhbmdpbmcgbm9uLWlyb24gbWFuZ29lcyFcbiAgICAgICAgLy8gU2tpcCBmb3IgdWx0aW1hdGUta25vY2tlZCBtYW5nb2VzIHNvIHRoZSB1bHRpbWF0ZSBzdHJpY3RseSBhZmZlY3RzIGF0IG1vc3QgNiB0YXJnZXRzLlxuICAgICAgICBpZiAoIW0ubm9DaGFpbikge1xuICAgICAgICAgIGNvbnN0IGNoYWluUmFkaXVzID0gaXNSYWlueSA/IDU2IDogNDQ7XG4gICAgICAgICAgZm9yIChjb25zdCBvdGhlciBvZiB0aGlzLm1hbmdvZXMpIHtcbiAgICAgICAgICAgIGlmIChvdGhlci5zdGF0ZSA9PT0gJ2hhbmdpbmcnICYmICFvdGhlci5pcm9uKSB7XG4gICAgICAgICAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KG0ueCAtIG90aGVyLngsIG0ueSAtIG90aGVyLnkpO1xuICAgICAgICAgICAgICBpZiAoZCA8IGNoYWluUmFkaXVzKSB7XG4gICAgICAgICAgICAgICAgdGhpcy5rbm9ja01hbmdvKG90aGVyLCBtLnZ4ICogMC42NSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDkwLCAtODAsIHRydWUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gR3JvdW5kIGJvdW5jZVxuICAgICAgICBpZiAobS55ID49IEdST1VORF9ZIC0gMTQpIHtcbiAgICAgICAgICBtLnkgPSBHUk9VTkRfWSAtIDE0O1xuICAgICAgICAgIGlmIChtLmJvdW5jZXMgPCAobS5pcm9uID8gMSA6IGlzUmFpbnkgPyAyIDogMSkgJiYgTWF0aC5hYnMobS52eSkgPiAxMjApIHtcbiAgICAgICAgICAgIG0udnkgPSAtbS52eSAqIChtLmlyb24gPyAwLjI2IDogaXNSYWlueSA/IDAuNDggOiAwLjM0KTtcbiAgICAgICAgICAgIG0udnggKj0gbS5pcm9uID8gMC42MiA6IGlzUmFpbnkgPyAwLjkyIDogMC43MjtcbiAgICAgICAgICAgIG0uYm91bmNlcyArPSAxO1xuICAgICAgICAgICAgaWYgKG0uaXJvbikge1xuICAgICAgICAgICAgICBwbGF5U2Z4KCdpcm9uX2NsYW5nJywgeyB2b2x1bWU6IDAuNDgsIHJhdGU6IDAuNzgsIGppdHRlcjogMC4wOCB9KTtcbiAgICAgICAgICAgICAgdGhpcy5zcGF3blNwbGFzaChtLngsIEdST1VORF9ZIC0gNiwgMHhjYmQ1ZTEsIDYpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgcGxheVNmeCgndGh1ZCcsIHsgdm9sdW1lOiAwLjUsIGppdHRlcjogMC4xMiB9KTtcbiAgICAgICAgICAgICAgdGhpcy5zcGF3blNwbGFzaChtLngsIEdST1VORF9ZIC0gNiwgaXNSYWlueSA/IDB4OGJlMmZmIDogMHg3ZWM4NTAsIDUpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBtLnN0YXRlID0gJ2NvbGxlY3RlZCc7XG4gICAgICAgICAgICBtLnNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgICAgIHRoaXMuc3Bhd25TcGxhc2goXG4gICAgICAgICAgICAgIG0ueCxcbiAgICAgICAgICAgICAgR1JPVU5EX1kgLSAxMixcbiAgICAgICAgICAgICAgbS5pcm9uID8gMHhkYmVhZmUgOiBtLmhlYWxpbmcgPyAweGZmNmI5ZCA6IDB4ZmZiZTI2LFxuICAgICAgICAgICAgICA4LFxuICAgICAgICAgICAgKTtcbiAgICAgICAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzaG93SXJvbkltbXVuaXR5RmVlZGJhY2sobTogTWFuZ29FbnRpdHkpOiB2b2lkIHtcbiAgICBpZiAobS5zdGF0ZSAhPT0gJ2hhbmdpbmcnIHx8ICFtLmlyb24pIHJldHVybjtcbiAgICBwbGF5U2Z4KCdpcm9uX2NsYW5nJywgeyB2b2x1bWU6IDAuNTIsIHJhdGU6IDEuMzgsIGppdHRlcjogMC4wNiB9KTtcbiAgICB0aGlzLnNwYXduU3BsYXNoKG0ueCwgbS55LCAweGUyZWNmZiwgNyk7XG4gICAgdGhpcy5zcGF3blNwbGFzaChtLngsIG0ueSwgMHg5NGEzYjgsIDUpO1xuICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQobS54LCBtLnkgLSAyNiwgJ1x1MDBBMUlOTVVORSEnLCAnI2RiZWFmZScpO1xuXG4gICAgdGhpcy50d2VlbnMua2lsbFR3ZWVuc09mKG0uc3ByaXRlKTtcbiAgICBtLnNwcml0ZS5zZXRTY2FsZSgwLjI0NSk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IG0uc3ByaXRlLFxuICAgICAgc2NhbGVYOiAwLjI3NSxcbiAgICAgIHNjYWxlWTogMC4yMixcbiAgICAgIGR1cmF0aW9uOiA4NSxcbiAgICAgIHlveW86IHRydWUsXG4gICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUga25vY2tNYW5nbyhcbiAgICBtOiBNYW5nb0VudGl0eSxcbiAgICBpbXB1bHNlWDogbnVtYmVyLFxuICAgIGltcHVsc2VZOiBudW1iZXIsXG4gICAgaXNDaGFpbjogYm9vbGVhbixcbiAgICBub0NoYWluID0gZmFsc2UsXG4gICk6IHZvaWQge1xuICAgIGlmIChtLnN0YXRlICE9PSAnaGFuZ2luZycpIHJldHVybjtcbiAgICBtLnN0YXRlID0gJ2ZhbGxpbmcnO1xuICAgIG0ubm9DaGFpbiA9IG5vQ2hhaW47XG4gICAgbS5oZWFydEJhZGdlPy5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICBtLnNwcml0ZS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIG0uc3ByaXRlLnNldFBvc2l0aW9uKG0ueCwgbS55KTtcbiAgICBtLnZ4ID0gaW1wdWxzZVg7XG4gICAgbS52eSA9IGltcHVsc2VZO1xuICAgIG0ucm90U3BlZWQgPSAoTWF0aC5yYW5kb20oKSA+IDAuNSA/IDEgOiAtMSkgKiAobS5pcm9uID8gMy4yICsgTWF0aC5yYW5kb20oKSAqIDIuNSA6IDQuNSArIE1hdGgucmFuZG9tKCkgKiA0KTtcblxuICAgIHRoaXMuc2hvdENvbWJvICs9IDE7XG4gICAgdGhpcy5ydW5NYW5nb2VzS25vY2tlZCArPSAxO1xuXG4gICAgaWYgKG0uaGVhbGluZykge1xuICAgICAgY29uc3Qgd2FzSW5qdXJlZCA9IHRoaXMubGl2ZXMgPCBNQVhfTElWRVM7XG5cbiAgICAgIGlmICh3YXNJbmp1cmVkKSB7XG4gICAgICAgIHRoaXMubGl2ZXMgPSBNYXRoLm1pbihNQVhfTElWRVMsIHRoaXMubGl2ZXMgKyAxKTtcbiAgICAgICAgdm9pZCBzZXRDdXJyZW50UnVuUHJvZ3Jlc3MoXG4gICAgICAgICAgdGhpcy5jdXJyZW50TGV2ZWwuaWQsXG4gICAgICAgICAgdGhpcy5saXZlcyxcbiAgICAgICAgICB0aGlzLnJ1bk1hbmdvZXNLbm9ja2VkLFxuICAgICAgICAgIHRoaXMucnVuTmVzdHNEZXN0cm95ZWQsXG4gICAgICAgICk7XG4gICAgICAgIHBsYXlTZngoJ2hlYWwnLCB7IHZvbHVtZTogMC44OCB9KTtcbiAgICAgICAgdGhpcy5zcGF3bkhlYXJ0UGFydGljbGVzKG0ueCwgbS55LCA3KTtcbiAgICAgICAgdGhpcy5zcGF3blNwbGFzaChtLngsIG0ueSwgMHhmZjVjOGEsIDEyKTtcbiAgICAgICAgdGhpcy5zcGF3blNwbGFzaChtLngsIG0ueSAtIDgsIDB4ZmZlMDY2LCA2KTtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChtLngsIG0ueSAtIDI2LCAnKzEgVklEQSBcdTI2NjUnLCAnI2ZmNmI5ZCcpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcGxheVNmeCgnaGVhbCcsIHsgdm9sdW1lOiAwLjc4LCByYXRlOiAxLjEyIH0pO1xuICAgICAgICB0aGlzLnNwYXduSGVhcnRQYXJ0aWNsZXMobS54LCBtLnksIDUpO1xuICAgICAgICB0aGlzLnNwYXduU3BsYXNoKG0ueCwgbS55LCAweGZmODVhMSwgMTApO1xuICAgICAgICB0aGlzLnNwYXduU3BsYXNoKG0ueCwgbS55IC0gOCwgMHhmZmUwNjYsIDgpO1xuICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KG0ueCwgbS55IC0gMjYsICdcdTAwQTFWSURBIExMRU5BIScsICcjZmZlMDY2Jyk7XG4gICAgICB9XG4gICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChtLmlyb24pIHtcbiAgICAgIHBsYXlTZngoJ2lyb25fY2xhbmcnLCB7IHZvbHVtZTogMC45LCByYXRlOiAwLjk2ICsgTWF0aC5taW4odGhpcy5zaG90Q29tYm8sIDQpICogMC4wNSB9KTtcbiAgICAgIHRoaXMuc3Bhd25TcGxhc2gobS54LCBtLnksIDB4ZjhmYWZjLCAxMCk7XG4gICAgICB0aGlzLnNwYXduU3BsYXNoKG0ueCwgbS55LCAweGZmZDE2NiwgOCk7XG4gICAgICB0aGlzLnNwYXduU3BsYXNoKG0ueCwgbS55LCAweDk0YTNiOCwgNik7XG5cbiAgICAgIGNvbnN0IGxhYmVsID1cbiAgICAgICAgdGhpcy5zaG90Q29tYm8gPj0gMlxuICAgICAgICAgID8gYFx1MDBBMUNMQU5HISB4JHt0aGlzLnNob3RDb21ib31gXG4gICAgICAgICAgOiAnXHUwMEExQ0xBTkchJztcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQobS54LCBtLnkgLSAyNCwgbGFiZWwsICcjZGJlYWZlJyk7XG4gICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHBsYXlTZngoJ3Bsb2YnLCB7IHZvbHVtZTogMC44NSwgcmF0ZTogMC45NSArIE1hdGgubWluKHRoaXMuc2hvdENvbWJvLCA1KSAqIDAuMDggfSk7XG4gICAgdGhpcy5zcGF3blNwbGFzaChtLngsIG0ueSwgMHhmZmFlMTksIDEwKTtcbiAgICB0aGlzLnNwYXduU3BsYXNoKG0ueCwgbS55IC0gMTAsIDB4M2JjNDU0LCA0KTtcblxuICAgIGNvbnN0IGxhYmVsID1cbiAgICAgIHRoaXMuc2hvdENvbWJvID49IDJcbiAgICAgICAgPyBgXHUwMEExUExPRiEgeCR7dGhpcy5zaG90Q29tYm99YFxuICAgICAgICA6IGlzQ2hhaW5cbiAgICAgICAgICA/ICdcdTAwQTFDQURFTkEhJ1xuICAgICAgICAgIDogJ1x1MDBBMVBMT0YhJztcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KG0ueCwgbS55IC0gMjQsIGxhYmVsLCBtLmdvbGRlbiA/ICcjZmZlODU0JyA6ICcjZmZjZjMzJyk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlU3RvbmUoZHQ6IG51bWJlciwgZWZmZWN0aXZlV2luZDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc3RvbmUgPSB0aGlzLmFjdGl2ZVN0b25lO1xuICAgIGlmICghc3RvbmUgfHwgIXN0b25lLmFjdGl2ZSkgcmV0dXJuO1xuXG4gICAgc3RvbmUuYWdlICs9IGR0O1xuICAgIHN0b25lLnZ4ICs9IGVmZmVjdGl2ZVdpbmQgKiBkdDtcbiAgICBzdG9uZS52eSArPSBHUkFWSVRZICogZHQ7XG4gICAgc3RvbmUueCArPSBzdG9uZS52eCAqIGR0O1xuICAgIHN0b25lLnkgKz0gc3RvbmUudnkgKiBkdDtcbiAgICBzdG9uZS5zcHJpdGUuc2V0UG9zaXRpb24oc3RvbmUueCwgc3RvbmUueSk7XG4gICAgc3RvbmUuc3ByaXRlLnJvdGF0aW9uICs9IChzdG9uZS52eCAqIDAuMDE1KSAqIGR0O1xuXG4gICAgLy8gVHJhaWwgcGFydGljbGVzIGZvciBleHBsb3NpdmUgc3RvbmVcbiAgICBpZiAoc3RvbmUuZXhwbG9zaXZlICYmIE1hdGgucmFuZG9tKCkgPCBkdCAqIDMyKSB7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeDogc3RvbmUueCxcbiAgICAgICAgeTogc3RvbmUueSxcbiAgICAgICAgdng6IC1zdG9uZS52eCAqIDAuMSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDUwLFxuICAgICAgICB2eTogLXN0b25lLnZ5ICogMC4xIC0gMzAsXG4gICAgICAgIHNpemU6IDUgKyBNYXRoLnJhbmRvbSgpICogNSxcbiAgICAgICAgY29sb3I6IE1hdGgucmFuZG9tKCkgPiAwLjQgPyAweGZmN2IxYSA6IDB4ZmZlMDQ3LFxuICAgICAgICBhbHBoYTogMC45NSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC4zNSxcbiAgICAgICAgZ3Jhdml0eTogLTQwLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgY29uc3QgaXNSYWlueSA9IHRoaXMuY3VycmVudExldmVsLndlYXRoZXIgPT09ICdyYWlueSc7XG4gICAgY29uc3QgbWFuZ29IaXRSYWRpdXMgPSBpc1JhaW55ID8gNTAgOiA0MjtcblxuICAgIC8vIENoZWNrIG1hbmdvIGNvbGxpc2lvbnNcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tYW5nb2VzKSB7XG4gICAgICBpZiAobS5zdGF0ZSAhPT0gJ2hhbmdpbmcnKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KHN0b25lLnggLSBtLngsIHN0b25lLnkgLSBtLnkpO1xuICAgICAgaWYgKGRpc3QgPCBtYW5nb0hpdFJhZGl1cykge1xuICAgICAgICBpZiAoc3RvbmUuZXhwbG9zaXZlKSB7XG4gICAgICAgICAgLy8gQSBkaXJlY3QgcGh5c2ljYWwgaGl0IGZyb20gYW4gZXhwbG9zaXZlIHN0b25lIHN0aWxsIGtub2NrcyBkb3duIGFuIGlyb24gbWFuZ29cbiAgICAgICAgICAvLyBiZWZvcmUgdGhlIGV4cGxvc2lvbiBzaG9ja3dhdmUgZmlyZXMgKHdoaWNoIGlnbm9yZXMgb3RoZXIgaXJvbiBtYW5nb2VzKS5cbiAgICAgICAgICBpZiAobS5pcm9uKSB7XG4gICAgICAgICAgICB0aGlzLmtub2NrTWFuZ28obSwgc3RvbmUudnggKiAwLjQyLCBNYXRoLm1pbigtNjAsIHN0b25lLnZ5ICogMC4yNSAtIDcwKSwgZmFsc2UpO1xuICAgICAgICAgIH1cbiAgICAgICAgICB0aGlzLmRldG9uYXRlU3RvbmUoc3RvbmUpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmtub2NrTWFuZ28obSwgc3RvbmUudnggKiAwLjQyLCBNYXRoLm1pbigtNjAsIHN0b25lLnZ5ICogMC4yNSAtIDcwKSwgZmFsc2UpO1xuICAgICAgICBzdG9uZS5oaXRDb3VudCArPSAxO1xuICAgICAgICBzdG9uZS52eCAqPSBtLmlyb24gPyAwLjU4IDogMC43ODtcbiAgICAgICAgc3RvbmUudnkgKj0gbS5pcm9uID8gMC42IDogMC43NTtcblxuICAgICAgICAvLyBSYWlueSBzbGlwcGVyeSBzcGxhc2gtc2hha2U6IG5lYXJieSBub24taXJvbiBtYW5nb2VzIG9uIHNhbWUgYnJhbmNoIHNoYWtlIGxvb3NlIGVhc2lseVxuICAgICAgICBpZiAoaXNSYWlueSkge1xuICAgICAgICAgIGZvciAoY29uc3QgbmVhciBvZiB0aGlzLm1hbmdvZXMpIHtcbiAgICAgICAgICAgIGlmIChcbiAgICAgICAgICAgICAgbmVhci5zdGF0ZSA9PT0gJ2hhbmdpbmcnICYmXG4gICAgICAgICAgICAgICFuZWFyLmlyb24gJiZcbiAgICAgICAgICAgICAgTWF0aC5oeXBvdChuZWFyLnggLSBtLngsIG5lYXIueSAtIG0ueSkgPCAxMDVcbiAgICAgICAgICAgICkge1xuICAgICAgICAgICAgICB0aGlzLmtub2NrTWFuZ28obmVhciwgOTAgKyBNYXRoLnJhbmRvbSgpICogNzAsIC02NSwgdHJ1ZSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgd2FzcCBuZXN0IGNvbGxpc2lvbnNcbiAgICBmb3IgKGNvbnN0IG4gb2YgdGhpcy5uZXN0cykge1xuICAgICAgaWYgKG4uZGVzdHJveWVkKSBjb250aW51ZTtcbiAgICAgIGlmIChzdG9uZS5leHBsb3NpdmUpIHtcbiAgICAgICAgY29uc3QgYnViYmxlRGlzdCA9IE1hdGguaHlwb3Qoc3RvbmUueCAtIG4ueCwgc3RvbmUueSAtIChuLnNoaWVsZGVkID8gbi55IC0gNiA6IG4ueSkpO1xuICAgICAgICBpZiAoYnViYmxlRGlzdCA8IChuLnNoaWVsZGVkID8gNTQgOiA0NikpIHtcbiAgICAgICAgICB0aGlzLmRldG9uYXRlU3RvbmUoc3RvbmUpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgaWYgKG4uc2hpZWxkZWQpIHtcbiAgICAgICAgY29uc3QgYnViYmxlQ3ggPSBuLng7XG4gICAgICAgIGNvbnN0IGJ1YmJsZUN5ID0gbi55IC0gNjtcbiAgICAgICAgY29uc3QgYnViYmxlSGl0UmFkaXVzID0gNTY7XG4gICAgICAgIGNvbnN0IGR4ID0gc3RvbmUueCAtIGJ1YmJsZUN4O1xuICAgICAgICBjb25zdCBkeSA9IHN0b25lLnkgLSBidWJibGVDeTtcbiAgICAgICAgY29uc3QgYnViYmxlRGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgICAgaWYgKGJ1YmJsZURpc3QgPCBidWJibGVIaXRSYWRpdXMpIHtcbiAgICAgICAgICBsZXQgbng6IG51bWJlcjtcbiAgICAgICAgICBsZXQgbnk6IG51bWJlcjtcbiAgICAgICAgICBpZiAoYnViYmxlRGlzdCA+IDAuMDAxKSB7XG4gICAgICAgICAgICBueCA9IGR4IC8gYnViYmxlRGlzdDtcbiAgICAgICAgICAgIG55ID0gZHkgLyBidWJibGVEaXN0O1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBjb25zdCBzcGQgPSBNYXRoLmh5cG90KHN0b25lLnZ4LCBzdG9uZS52eSkgfHwgMTtcbiAgICAgICAgICAgIG54ID0gLXN0b25lLnZ4IC8gc3BkO1xuICAgICAgICAgICAgbnkgPSAtc3RvbmUudnkgLyBzcGQ7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gUHVzaCBzdG9uZSBvdXRzaWRlIGJ1YmJsZSBzdXJmYWNlIHNvIGl0IGNhbm5vdCBwZW5ldHJhdGUgdGhlIG5lc3RcbiAgICAgICAgICBzdG9uZS54ID0gYnViYmxlQ3ggKyBueCAqIChidWJibGVIaXRSYWRpdXMgKyA0KTtcbiAgICAgICAgICBzdG9uZS55ID0gYnViYmxlQ3kgKyBueSAqIChidWJibGVIaXRSYWRpdXMgKyA0KTtcblxuICAgICAgICAgIC8vIFJlZmxlY3QgdmVsb2NpdHkgcmVhbGlzdGljYWxseSBvZmYgdGhlIGJ1YmJsZSBzdXJmYWNlIG5vcm1hbFxuICAgICAgICAgIGNvbnN0IHZuID0gc3RvbmUudnggKiBueCArIHN0b25lLnZ5ICogbnk7XG4gICAgICAgICAgY29uc3QgcmVzdGl0dXRpb24gPSAwLjY1O1xuICAgICAgICAgIGlmICh2biA8IDApIHtcbiAgICAgICAgICAgIHN0b25lLnZ4ID0gKHN0b25lLnZ4IC0gKDEgKyByZXN0aXR1dGlvbikgKiB2biAqIG54KSAqIDAuOTI7XG4gICAgICAgICAgICBzdG9uZS52eSA9IChzdG9uZS52eSAtICgxICsgcmVzdGl0dXRpb24pICogdm4gKiBueSkgKiAwLjkyO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBzdG9uZS52eCArPSBueCAqIDE4MDtcbiAgICAgICAgICAgIHN0b25lLnZ5ICs9IG55ICogMTgwO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGNvbnN0IG91dFNwZWVkID0gc3RvbmUudnggKiBueCArIHN0b25lLnZ5ICogbnk7XG4gICAgICAgICAgaWYgKG91dFNwZWVkIDwgMTYwKSB7XG4gICAgICAgICAgICBjb25zdCBib29zdCA9IDE2MCAtIG91dFNwZWVkO1xuICAgICAgICAgICAgc3RvbmUudnggKz0gbnggKiBib29zdDtcbiAgICAgICAgICAgIHN0b25lLnZ5ICs9IG55ICogYm9vc3Q7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc3RvbmUuc3ByaXRlLnNldFBvc2l0aW9uKHN0b25lLngsIHN0b25lLnkpO1xuICAgICAgICAgIHN0b25lLmJvdW5jZWROZXN0cy5hZGQobik7XG4gICAgICAgICAgdGhpcy5zcGF3blNwbGFzaChzdG9uZS54LCBzdG9uZS55LCAweDllZjdmZiwgNik7XG4gICAgICAgICAgdGhpcy5kZWZsZWN0RXhwbG9zaW9uT25OZXN0KG4pO1xuICAgICAgICAgIHRoaXMudHJpZ2dlcldhc3BOZXN0KG4pO1xuICAgICAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIGlmIChzdG9uZS5ib3VuY2VkTmVzdHMuaGFzKG4pKSBjb250aW51ZTtcblxuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3Qoc3RvbmUueCAtIG4ueCwgc3RvbmUueSAtIG4ueSk7XG4gICAgICBpZiAoZGlzdCA8IDQ2KSB7XG4gICAgICAgIGlmIChuLmRpc3R1cmJlZCkgY29udGludWU7XG4gICAgICAgIHRoaXMudHJpZ2dlcldhc3BOZXN0KG4pO1xuICAgICAgICBzdG9uZS52eCAqPSAwLjU7XG4gICAgICAgIHN0b25lLnZ5ID0gLTEyMDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBHcm91bmQgb3Igb3V0LW9mLWJvdW5kc1xuICAgIGlmIChzdG9uZS55ID49IEdST1VORF9ZIC0gOCkge1xuICAgICAgaWYgKHN0b25lLmV4cGxvc2l2ZSkge1xuICAgICAgICB0aGlzLmRldG9uYXRlU3RvbmUoc3RvbmUpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBzdG9uZS55ID0gR1JPVU5EX1kgLSA4O1xuICAgICAgcGxheVNmeCgndGh1ZCcsIHsgdm9sdW1lOiAwLjU1IH0pO1xuICAgICAgdGhpcy5zcGF3blNwbGFzaChzdG9uZS54LCBHUk9VTkRfWSAtIDQsIDB4OGM2ZDQ2LCA3KTtcbiAgICAgIHRoaXMuZmluaXNoU3RvbmVGbGlnaHQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoc3RvbmUueCA+IFdPUkxEX1dJRFRIICsgMTIwIHx8IHN0b25lLnggPCAtMTIwIHx8IHN0b25lLmFnZSA+IDUuNSkge1xuICAgICAgdGhpcy5maW5pc2hTdG9uZUZsaWdodCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZGV0b25hdGVTdG9uZShzdG9uZTogQWN0aXZlU3RvbmUpOiB2b2lkIHtcbiAgICBpZiAoc3RvbmUuZXhwbG9kZWQpIHJldHVybjtcbiAgICBzdG9uZS5leHBsb2RlZCA9IHRydWU7XG4gICAgcGxheVNmeCgnZXhwbG9zaW9uJywgeyB2b2x1bWU6IDAuOSB9KTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgyMjAsIDAuMDExKTtcblxuICAgIGNvbnN0IGJsYXN0UmFkaXVzID0gMjA1O1xuICAgIHRoaXMuc3Bhd25TcGxhc2goc3RvbmUueCwgc3RvbmUueSwgMHhmZjZiMWEsIDI0KTtcbiAgICB0aGlzLnNwYXduU3BsYXNoKHN0b25lLngsIHN0b25lLnksIDB4ZmZlMDQ3LCAxNik7XG4gICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChzdG9uZS54LCBzdG9uZS55IC0gMzQsICdcdTAwQTFCT09NIScsICcjZmY2YjFhJyk7XG5cbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tYW5nb2VzKSB7XG4gICAgICBpZiAobS5zdGF0ZSA9PT0gJ2hhbmdpbmcnKSB7XG4gICAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KG0ueCAtIHN0b25lLngsIG0ueSAtIHN0b25lLnkpO1xuICAgICAgICBpZiAoZCA8PSBibGFzdFJhZGl1cykge1xuICAgICAgICAgIGlmIChtLmlyb24pIHtcbiAgICAgICAgICAgIHRoaXMuc2hvd0lyb25JbW11bml0eUZlZWRiYWNrKG0pO1xuICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgfVxuICAgICAgICAgIGNvbnN0IGFuZyA9IE1hdGguYXRhbjIobS55IC0gc3RvbmUueSwgbS54IC0gc3RvbmUueCk7XG4gICAgICAgICAgdGhpcy5rbm9ja01hbmdvKG0sIE1hdGguY29zKGFuZykgKiAyODAsIE1hdGguc2luKGFuZykgKiAyMjAgLSAxMjAsIGZhbHNlKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEJsYXN0IGRlc3Ryb3lzIHVuc2hpZWxkZWQgd2FzcCBuZXN0cyB3aXRoaW4gZXhwbG9zaW9uIHJhZGl1cztcbiAgICAvLyBzaGllbGRlZCBuZXN0cyAobGV2ZWwgMjArKSBhYnNvcmIgb25lIGV4cGxvc2lvbiwgcG9wcGluZyB0aGVpciBwcm90ZWN0aXZlIGJ1YmJsZVxuICAgIGZvciAoY29uc3QgbiBvZiB0aGlzLm5lc3RzKSB7XG4gICAgICBpZiAoIW4uZGVzdHJveWVkICYmIE1hdGguaHlwb3Qobi54IC0gc3RvbmUueCwgbi55IC0gc3RvbmUueSkgPD0gYmxhc3RSYWRpdXMpIHtcbiAgICAgICAgaWYgKG4uc2hpZWxkZWQpIHtcbiAgICAgICAgICB0aGlzLmRlZmxlY3RFeHBsb3Npb25Pbk5lc3Qobik7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5kZXN0cm95V2FzcE5lc3Qobik7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmZpbmlzaFN0b25lRmxpZ2h0KCk7XG4gIH1cblxuICBwcml2YXRlIGRlZmxlY3RFeHBsb3Npb25Pbk5lc3QobjogTmVzdEVudGl0eSk6IHZvaWQge1xuICAgIGlmIChuLmRlc3Ryb3llZCB8fCAhbi5zaGllbGRlZCkgcmV0dXJuO1xuICAgIG4uc2hpZWxkZWQgPSBmYWxzZTtcbiAgICBuLnNoaWVsZFBvcFRpbWVyID0gMC40MjtcblxuICAgIHBsYXlTZngoJ3Bsb2YnLCB7IHZvbHVtZTogMC42NSwgcmF0ZTogMS41NSB9KTtcbiAgICBwbGF5U2Z4KCdzdGFyJywgeyB2b2x1bWU6IDAuNDUsIHJhdGU6IDEuNDUgfSk7XG5cbiAgICAvLyBCdWJibGUtcmluZyBzaGF0dGVyIGRyb3BsZXRzIGJ1cnN0aW5nIG91dHdhcmQgZnJvbSB0aGUgYnViYmxlIHBlcmltZXRlclxuICAgIGNvbnN0IGN4ID0gbi54O1xuICAgIGNvbnN0IGN5ID0gbi55IC0gNjtcbiAgICBjb25zdCBidWJibGVSYWRpdXMgPSA1MjtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE2OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IChpIC8gMTYpICogTWF0aC5QSSAqIDIgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjI1O1xuICAgICAgY29uc3Qgc3BkID0gOTUgKyBNYXRoLnJhbmRvbSgpICogMTQ1O1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IGN4ICsgTWF0aC5jb3MoYW5nKSAqIGJ1YmJsZVJhZGl1cyAqICgwLjg1ICsgTWF0aC5yYW5kb20oKSAqIDAuMiksXG4gICAgICAgIHk6IGN5ICsgTWF0aC5zaW4oYW5nKSAqIGJ1YmJsZVJhZGl1cyAqICgwLjg1ICsgTWF0aC5yYW5kb20oKSAqIDAuMiksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmcpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nKSAqIHNwZCAtIDI1LFxuICAgICAgICBzaXplOiA0ICsgTWF0aC5yYW5kb20oKSAqIDQuNSxcbiAgICAgICAgY29sb3I6IGkgJSAzID09PSAwID8gMHhmZmZmZmYgOiBpICUgMiA9PT0gMCA/IDB4OWVmN2ZmIDogMHg0ZGU4ZmYsXG4gICAgICAgIGFscGhhOiAwLjk1LFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAwLjM4ICsgTWF0aC5yYW5kb20oKSAqIDAuMjIsXG4gICAgICAgIGdyYXZpdHk6IDE5MCxcbiAgICAgIH0pO1xuICAgIH1cbiAgICB0aGlzLnNwYXduU3BsYXNoKGN4LCBjeSwgMHg0ZGU4ZmYsIDEwKTtcbiAgICB0aGlzLnNwYXduU3BsYXNoKGN4LCBjeSwgMHhlMGZjZmYsIDYpO1xuICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQobi54LCBuLnkgLSA3MiwgJ1x1MDBBMUJVUkJVSkEgUk9UQSEnLCAnIzcwZjNmZicpO1xuXG4gICAgdGhpcy50d2VlbnMua2lsbFR3ZWVuc09mKG4uc3ByaXRlKTtcbiAgICBuLnNwcml0ZS5zZXRTY2FsZSgwLjM0KTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogbi5zcHJpdGUsXG4gICAgICBzY2FsZVg6IDAuMzcsXG4gICAgICBzY2FsZVk6IDAuMzEsXG4gICAgICBkdXJhdGlvbjogOTAsXG4gICAgICB5b3lvOiB0cnVlLFxuICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGRlc3Ryb3lXYXNwTmVzdChuOiBOZXN0RW50aXR5KTogdm9pZCB7XG4gICAgaWYgKG4uZGVzdHJveWVkKSByZXR1cm47XG4gICAgbi5kZXN0cm95ZWQgPSB0cnVlO1xuICAgIG4uZGlzdHVyYmVkID0gdHJ1ZTtcbiAgICB0aGlzLnJ1bk5lc3RzRGVzdHJveWVkICs9IDE7XG5cbiAgICB0aGlzLnNwYXduU3BsYXNoKG4ueCwgbi55IC0gMjIsIDB4ZDRhNzZhLCAxNik7XG4gICAgdGhpcy5zcGF3blNwbGFzaChuLngsIG4ueSAtIDIyLCAweDhhNWEzMiwgMTIpO1xuICAgIHRoaXMuc3Bhd25TcGxhc2gobi54LCBuLnkgLSAyMiwgMHhmZjhjMjQsIDEwKTtcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KG4ueCwgbi55IC0gNjQsICdcdTAwQTFOSURPIERFU1RSVUlETyEnLCAnIzdkZmY4YicpO1xuXG4gICAgbi5zcHJpdGUuc2V0RnJhbWUoMSk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IG4uc3ByaXRlLFxuICAgICAgc2NhbGVYOiBuLnNwcml0ZS5zY2FsZVggKiAxLjI1LFxuICAgICAgc2NhbGVZOiBuLnNwcml0ZS5zY2FsZVkgKiAwLjQ1LFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBhbmdsZTogKE1hdGgucmFuZG9tKCkgPiAwLjUgPyAxIDogLTEpICogMjgsXG4gICAgICBkdXJhdGlvbjogMjQwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICBpZiAobi5zcHJpdGUuYWN0aXZlKSB7XG4gICAgICAgICAgbi5zcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJXYXNwTmVzdChuOiBOZXN0RW50aXR5KTogdm9pZCB7XG4gICAgaWYgKG4uZGlzdHVyYmVkKSByZXR1cm47XG4gICAgbi5kaXN0dXJiZWQgPSB0cnVlO1xuICAgIG4uc3ByaXRlLnNldEZyYW1lKDEpO1xuICAgIHRoaXMuc3Bhd25TcGxhc2gobi54LCBuLnksIDB4ZDRhNzZhLCAxMCk7XG5cbiAgICBjb25zdCBwcm90ZWN0ZWRCeVNtb2tlID0gdGhpcy5zbW9rZVRpbWVyID4gMDtcbiAgICBpZiAocHJvdGVjdGVkQnlTbW9rZSkge1xuICAgICAgcGxheVNmeCgnc21va2UnLCB7IHZvbHVtZTogMC43IH0pO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChuLngsIG4ueSAtIDQwLCAnXHUwMEExQVZJU1BBUyBDQUxNQURBUyEnLCAnI2U1ZGNmZicpO1xuICAgIH0gZWxzZSB7XG4gICAgICBwbGF5U2Z4KCd3YXNwJywgeyB2b2x1bWU6IDAuOCB9KTtcbiAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDE4MCwgMC4wMDgpO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChuLngsIG4ueSAtIDQwLCAnXHUwMEExQVZJU1BBUyEnLCAnI2ZmNGQ0ZCcpO1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICB9XG5cbiAgICBjb25zdCBzd2FybUlkID0gdGhpcy5uZXh0U3dhcm1JZCsrO1xuXG4gICAgLy8gU3Bhd24gNSBhbmltYXRlZCB3YXNwc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNTsgaSsrKSB7XG4gICAgICBjb25zdCB3cyA9IHRoaXMuYWRkXG4gICAgICAgIC5zcHJpdGUobi54ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMzAsIG4ueSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDMwLCAnd2FzcCcsIDApXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjcpXG4gICAgICAgIC5zZXRTY2FsZSgwLjIyKVxuICAgICAgICAuc2V0RGVwdGgoMjIpO1xuICAgICAgd3MucGxheSgnd2FzcF9mbHknKTtcblxuICAgICAgdGhpcy53YXNwcy5wdXNoKHtcbiAgICAgICAgc3ByaXRlOiB3cyxcbiAgICAgICAgc3dhcm1JZCxcbiAgICAgICAgeDogd3MueCxcbiAgICAgICAgeTogd3MueSxcbiAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE4MCxcbiAgICAgICAgdnk6IC05MCAtIE1hdGgucmFuZG9tKCkgKiA4MCxcbiAgICAgICAgdGFyZ2V0WDogUExBWUVSX1ggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAzNCxcbiAgICAgICAgdGFyZ2V0WTogR1JPVU5EX1kgLSA5MiArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDQ0LFxuICAgICAgICBsaWZlOiBwcm90ZWN0ZWRCeVNtb2tlID8gMS41IDogMy4yLFxuICAgICAgICBjYWxtZWQ6IHByb3RlY3RlZEJ5U21va2UsXG4gICAgICAgIGJsb3duQXdheTogZmFsc2UsXG4gICAgICAgIG9yYml0UGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUGxheWVyU3R1bmdCeVdhc3AoeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICB0aGlzLmxpdmVzID0gTWF0aC5tYXgoMCwgdGhpcy5saXZlcyAtIDEpO1xuICAgIHRoaXMucGxheWVySHVydFRpbWVyID0gMC43O1xuICAgIHRoaXMucGxheWVyUGFuaWNUaW1lciA9IE1hdGgubWF4KHRoaXMucGxheWVyUGFuaWNUaW1lciwgMS44KTtcbiAgICB0aGlzLnNldFBsYXllclBvc2UoJ3BhbmljJyk7XG4gICAgdGhpcy5wbGF5ZXJTcHJpdGUuc2V0VGludCgweGZmNGQ0ZCk7XG5cbiAgICB0aGlzLnR3ZWVucy5raWxsVHdlZW5zT2YodGhpcy5wbGF5ZXJTcHJpdGUpO1xuICAgIHRoaXMucGxheWVyU3ByaXRlLnNldFBvc2l0aW9uKFBMQVlFUl9YLCBHUk9VTkRfWSArIDgpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLnBsYXllclNwcml0ZSxcbiAgICAgIHg6IFBMQVlFUl9YIC0gMTgsXG4gICAgICB5OiBHUk9VTkRfWSAtIDEwLFxuICAgICAgZHVyYXRpb246IDk1LFxuICAgICAgeW95bzogdHJ1ZSxcbiAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5wbGF5ZXJTcHJpdGUuYWN0aXZlKSB7XG4gICAgICAgICAgdGhpcy5wbGF5ZXJTcHJpdGUuc2V0UG9zaXRpb24oXG4gICAgICAgICAgICBQTEFZRVJfWCxcbiAgICAgICAgICAgIHRoaXMucGxheWVyU3RhdGUgPT09ICdwYW5pYycgPyBHUk9VTkRfWSArIDggOiBHUk9VTkRfWSArIDQsXG4gICAgICAgICAgKTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICB9KTtcblxuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDI2MCwgMC4wMTQpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLmZsYXNoKDIyMCwgMjU1LCA2NSwgNjUsIGZhbHNlKTtcbiAgICBwbGF5U2Z4KCd3YXNwJywgeyB2b2x1bWU6IDAuOTUsIHJhdGU6IDEuMTggfSk7XG4gICAgcGxheVNmeCgndGh1ZCcsIHsgdm9sdW1lOiAwLjc1LCByYXRlOiAwLjg1IH0pO1xuXG4gICAgdGhpcy5zcGF3blNwbGFzaCh4LCB5LCAweGZmM2IzYiwgMTQpO1xuICAgIHRoaXMuc3Bhd25TcGxhc2goUExBWUVSX1gsIEdST1VORF9ZIC0gOTAsIDB4ZmZlMDQ3LCA4KTtcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KFBMQVlFUl9YICsgMjIsIEdST1VORF9ZIC0gMTc1LCAnXHUwMEExUElDQURVUkEhIC0xIFx1MjY2NScsICcjZmY0NzU3Jyk7XG5cbiAgICBpZiAodGhpcy5saXZlcyA8PSAwKSB7XG4gICAgICB0aGlzLmlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgICAgIHRoaXMucHVsbFggPSAwO1xuICAgICAgdGhpcy5wdWxsWSA9IDA7XG4gICAgICB2b2lkIHRoaXMucmVzb2x2ZUxldmVsKGZhbHNlLCAnd2FzcF9zdGluZycpO1xuICAgIH0gZWxzZSB7XG4gICAgICB2b2lkIHNldEN1cnJlbnRSdW5Qcm9ncmVzcyhcbiAgICAgICAgdGhpcy5jdXJyZW50TGV2ZWwuaWQsXG4gICAgICAgIHRoaXMubGl2ZXMsXG4gICAgICAgIHRoaXMucnVuTWFuZ29lc0tub2NrZWQsXG4gICAgICAgIHRoaXMucnVuTmVzdHNEZXN0cm95ZWQsXG4gICAgICApO1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVdhc3BzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkYW1wID0gTWF0aC5leHAoLTMuNiAqIGR0KTtcbiAgICBmb3IgKGxldCBpID0gdGhpcy53YXNwcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgdyA9IHRoaXMud2FzcHNbaV07XG4gICAgICB3LmxpZmUgLT0gZHQ7XG4gICAgICB3Lm9yYml0UGhhc2UgKz0gZHQgKiA5O1xuXG4gICAgICBpZiAody5ibG93bkF3YXkpIHtcbiAgICAgICAgdy54ICs9IHcudnggKiBkdDtcbiAgICAgICAgdy55ICs9IHcudnkgKiBkdDtcbiAgICAgIH0gZWxzZSBpZiAody5jYWxtZWQpIHtcbiAgICAgICAgdy54ICs9IE1hdGguc2luKHcub3JiaXRQaGFzZSAqIDAuNCkgKiAzNSAqIGR0O1xuICAgICAgICB3LnkgLT0gOTUgKiBkdDtcbiAgICAgICAgdy5zcHJpdGUuc2V0QWxwaGEoTWF0aC5tYXgoMCwgdy5saWZlIC8gMS41KSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCB0eCA9IHcudGFyZ2V0WCArIE1hdGguY29zKHcub3JiaXRQaGFzZSkgKiAyODtcbiAgICAgICAgY29uc3QgdHkgPSB3LnRhcmdldFkgKyBNYXRoLnNpbih3Lm9yYml0UGhhc2UgKiAxLjMpICogMjA7XG4gICAgICAgIHcudnggKz0gKHR4IC0gdy54KSAqIDcuNSAqIGR0O1xuICAgICAgICB3LnZ5ICs9ICh0eSAtIHcueSkgKiA3LjUgKiBkdDtcbiAgICAgICAgdy52eCAqPSBkYW1wO1xuICAgICAgICB3LnZ5ICo9IGRhbXA7XG4gICAgICAgIHcueCArPSB3LnZ4ICogZHQ7XG4gICAgICAgIHcueSArPSB3LnZ5ICogZHQ7XG5cbiAgICAgICAgLy8gQ2hlY2sgc3dhcm0gcHJveGltaXR5IGFuZCBzdGluZyBjb250YWN0IHdpdGggcGxheWVyXG4gICAgICAgIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAncGxheWluZycpIHtcbiAgICAgICAgICBjb25zdCBkaXN0VG9QbGF5ZXIgPSBNYXRoLmh5cG90KHcueCAtIFBMQVlFUl9YLCB3LnkgLSAoR1JPVU5EX1kgLSA4OCkpO1xuICAgICAgICAgIGlmIChkaXN0VG9QbGF5ZXIgPCAxMzUgJiYgdGhpcy5zbW9rZVRpbWVyIDw9IDAgJiYgIXRoaXMuaXNEcmFnZ2luZykge1xuICAgICAgICAgICAgdGhpcy5wbGF5ZXJQYW5pY1RpbWVyID0gTWF0aC5tYXgodGhpcy5wbGF5ZXJQYW5pY1RpbWVyLCAwLjQ1KTtcbiAgICAgICAgICAgIGlmICh0aGlzLnBsYXllclN0YXRlICE9PSAncGFuaWMnKSB7XG4gICAgICAgICAgICAgIHRoaXMuc2V0UGxheWVyUG9zZSgncGFuaWMnKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgICAgaWYgKGRpc3RUb1BsYXllciA8IDY4KSB7XG4gICAgICAgICAgICBpZiAodGhpcy5zbW9rZVRpbWVyID4gMCkge1xuICAgICAgICAgICAgICB3LmNhbG1lZCA9IHRydWU7XG4gICAgICAgICAgICAgIHcudnkgPSAtMTIwO1xuICAgICAgICAgICAgfSBlbHNlIGlmICghdGhpcy5zdHVuZ1N3YXJtcy5oYXMody5zd2FybUlkKSkge1xuICAgICAgICAgICAgICB0aGlzLnN0dW5nU3dhcm1zLmFkZCh3LnN3YXJtSWQpO1xuICAgICAgICAgICAgICB0aGlzLmhhbmRsZVBsYXllclN0dW5nQnlXYXNwKHcueCwgdy55KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgdy5zcHJpdGUuc2V0UG9zaXRpb24ody54LCB3LnkpO1xuICAgICAgdy5zcHJpdGUuc2V0RmxpcFgody52eCA+IDIwKTtcblxuICAgICAgaWYgKHcubGlmZSA8PSAwIHx8IHcueCA+IFdPUkxEX1dJRFRIICsgMTYwKSB7XG4gICAgICAgIHcuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy53YXNwcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hTdG9uZUZsaWdodCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYWN0aXZlU3RvbmUpIHJldHVybjtcbiAgICB0aGlzLmFjdGl2ZVN0b25lLmFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuYWN0aXZlU3RvbmUuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICB0aGlzLmFjdGl2ZVN0b25lID0gbnVsbDtcbiAgICB0aGlzLnNldHRsZVRpbWVyID0gMC41NTtcbiAgICB0aGlzLnJlZnJlc2hMb2FkZWRTdG9uZSgpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGNoZWNrUm91bmRSZXNvbHV0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5hY3RpdmVTdG9uZSB8fCB0aGlzLnN0b3JtQm9sdHMubGVuZ3RoID4gMCkgcmV0dXJuO1xuXG4gICAgY29uc3QgaGFuZ2luZ0NvdW50ID0gdGhpcy5tYW5nb2VzLmZpbHRlcigobSkgPT4gbS5zdGF0ZSA9PT0gJ2hhbmdpbmcnKS5sZW5ndGg7XG4gICAgY29uc3QgZmFsbGluZ0NvdW50ID0gdGhpcy5tYW5nb2VzLmZpbHRlcigobSkgPT4gbS5zdGF0ZSA9PT0gJ2ZhbGxpbmcnKS5sZW5ndGg7XG5cbiAgICBpZiAoaGFuZ2luZ0NvdW50ID09PSAwICYmIGZhbGxpbmdDb3VudCA9PT0gMCkge1xuICAgICAgdm9pZCB0aGlzLnJlc29sdmVMZXZlbCh0cnVlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zdG9uZXNSZW1haW5pbmcgPD0gMCAmJiBmYWxsaW5nQ291bnQgPT09IDApIHtcbiAgICAgIGlmICh0aGlzLnNldHRsZVRpbWVyID4gMCkge1xuICAgICAgICB0aGlzLnNldHRsZVRpbWVyIC09IGR0O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICB2b2lkIHRoaXMucmVzb2x2ZUxldmVsKGZhbHNlLCAnb3V0X29mX3N0b25lcycpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgcmVzb2x2ZUxldmVsKHdvbjogYm9vbGVhbiwgbG9zc1JlYXNvbj86IExvc3NSZWFzb24pOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5zY3JlZW5TdGF0ZSA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5pc0RyYWdnaW5nID0gZmFsc2U7XG4gICAgdGhpcy5wdWxsWCA9IDA7XG4gICAgdGhpcy5wdWxsWSA9IDA7XG4gICAgdGhpcy5sb2FkZWRTdG9uZVNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIGlmICghd29uICYmIGxvc3NSZWFzb24gPT09ICdvdXRfb2Zfc3RvbmVzJykge1xuICAgICAgdGhpcy5saXZlcyA9IE1hdGgubWF4KDAsIHRoaXMubGl2ZXMgLSAxKTtcbiAgICB9XG5cbiAgICBjb25zdCBpc0dhbWVPdmVyID0gIXdvbiAmJiB0aGlzLmxpdmVzIDw9IDA7XG4gICAgY29uc3QgbWFuZ29lc1RvdGFsID0gdGhpcy5tYW5nb2VzLmxlbmd0aDtcbiAgICBjb25zdCBtYW5nb2VzS25vY2tlZCA9IHRoaXMubWFuZ29lcy5maWx0ZXIoKG0pID0+IG0uc3RhdGUgIT09ICdoYW5naW5nJykubGVuZ3RoO1xuICAgIGNvbnN0IG1hbmdvZXNSZW1haW5pbmcgPSBNYXRoLm1heCgwLCBtYW5nb2VzVG90YWwgLSBtYW5nb2VzS25vY2tlZCk7XG4gICAgY29uc3QgbmVzdHNUb3RhbCA9IHRoaXMubmVzdHMubGVuZ3RoO1xuICAgIGNvbnN0IG5lc3RzRGVzdHJveWVkID0gdGhpcy5uZXN0cy5maWx0ZXIoKG4pID0+IG4uZGVzdHJveWVkKS5sZW5ndGg7XG5cbiAgICBsZXQgc3RhcnMgPSAwO1xuICAgIGlmICh3b24pIHtcbiAgICAgIHRoaXMuc2V0UGxheWVyUG9zZSgndmljdG9yeScpO1xuICAgICAgc3RhcnMgPVxuICAgICAgICB0aGlzLnN0b25lc1JlbWFpbmluZyA+PSAyIHx8ICh0aGlzLnN0b25lc1JlbWFpbmluZyA+PSAxICYmIHRoaXMuc3R1bmdTd2FybXMuc2l6ZSA9PT0gMClcbiAgICAgICAgICA/IDNcbiAgICAgICAgICA6IHRoaXMuc3RvbmVzUmVtYWluaW5nID49IDEgfHwgdGhpcy5zdHVuZ1N3YXJtcy5zaXplID09PSAwXG4gICAgICAgICAgICA/IDJcbiAgICAgICAgICAgIDogMTtcbiAgICAgIHBsYXlTZngoJ3ZpY3RvcnknLCB7IHZvbHVtZTogMC44NSB9KTtcbiAgICAgIGlmIChzdGFycyA+PSAyKSB7XG4gICAgICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCgyNjAsICgpID0+IHBsYXlTZngoJ3N0YXInLCB7IHZvbHVtZTogMC43IH0pKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgcGxheVNmeCgnZGVmZWF0JywgeyB2b2x1bWU6IDAuODUgfSk7XG4gICAgfVxuXG4gICAgY29uc3QgdG90YWxSdW5NYW5nb2VzID0gdGhpcy5ydW5NYW5nb2VzS25vY2tlZDtcbiAgICBjb25zdCB0b3RhbFJ1bk5lc3RzID0gdGhpcy5ydW5OZXN0c0Rlc3Ryb3llZDtcblxuICAgIGxldCBpc05ld1JlY29yZCA9IGZhbHNlO1xuICAgIGxldCBtYXhMZXZlbFJlYWNoZWQgPSBnZXRTYXZlKCkubWF4TGV2ZWxSZWFjaGVkO1xuICAgIGlmICh3b24pIHtcbiAgICAgIGNvbnN0IHJlYyA9IGF3YWl0IHJlY29yZExldmVsVmljdG9yeShcbiAgICAgICAgdGhpcy5jdXJyZW50TGV2ZWwuaWQsXG4gICAgICAgIHN0YXJzLFxuICAgICAgICB0aGlzLmxpdmVzLFxuICAgICAgICB0b3RhbFJ1bk1hbmdvZXMsXG4gICAgICAgIHRvdGFsUnVuTmVzdHMsXG4gICAgICApO1xuICAgICAgaXNOZXdSZWNvcmQgPSByZWMuaXNOZXdSZWNvcmQ7XG4gICAgICBtYXhMZXZlbFJlYWNoZWQgPSByZWMubWF4TGV2ZWxSZWFjaGVkO1xuICAgIH0gZWxzZSBpZiAoaXNHYW1lT3Zlcikge1xuICAgICAgLy8gUmVzZXQgc2F2ZWQgYWN0aXZlIHJ1biB3aGlsZSBwcmVzZXJ2aW5nIGhpZ2hlc3QgbGV2ZWwgcmVjb3JkXG4gICAgICBhd2FpdCBzZXRDdXJyZW50UnVuUHJvZ3Jlc3MoMSwgTUFYX0xJVkVTLCAwLCAwKTtcbiAgICAgIG1heExldmVsUmVhY2hlZCA9IGdldFNhdmUoKS5tYXhMZXZlbFJlYWNoZWQ7XG4gICAgfSBlbHNlIHtcbiAgICAgIGF3YWl0IHNldEN1cnJlbnRSdW5Qcm9ncmVzcyhcbiAgICAgICAgdGhpcy5jdXJyZW50TGV2ZWwuaWQsXG4gICAgICAgIHRoaXMubGl2ZXMsXG4gICAgICAgIHRvdGFsUnVuTWFuZ29lcyxcbiAgICAgICAgdG90YWxSdW5OZXN0cyxcbiAgICAgICk7XG4gICAgICBtYXhMZXZlbFJlYWNoZWQgPSBnZXRTYXZlKCkubWF4TGV2ZWxSZWFjaGVkO1xuICAgIH1cblxuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgdGhpcy5jYWxsYmFja3M/Lm9uTGV2ZWxFbmQoe1xuICAgICAgd29uLFxuICAgICAgbG9zc1JlYXNvbixcbiAgICAgIGlzR2FtZU92ZXIsXG4gICAgICBsaXZlc1JlbWFpbmluZzogdGhpcy5saXZlcyxcbiAgICAgIG1heExpdmVzOiBNQVhfTElWRVMsXG4gICAgICBsZXZlbElkOiB0aGlzLmN1cnJlbnRMZXZlbC5pZCxcbiAgICAgIGxldmVsTmFtZTogdGhpcy5jdXJyZW50TGV2ZWwubmFtZSxcbiAgICAgIHN0YXJzLFxuICAgICAgbWFuZ29lc0tub2NrZWQsXG4gICAgICBtYW5nb2VzVG90YWwsXG4gICAgICBtYW5nb2VzUmVtYWluaW5nLFxuICAgICAgbmVzdHNEZXN0cm95ZWQsXG4gICAgICBuZXN0c1RvdGFsLFxuICAgICAgdG90YWxSdW5NYW5nb2VzLFxuICAgICAgdG90YWxSdW5OZXN0cyxcbiAgICAgIHN0b25lc1JlbWFpbmluZzogdGhpcy5zdG9uZXNSZW1haW5pbmcsXG4gICAgICBtYXhMZXZlbFJlYWNoZWQsXG4gICAgICBpc05ld1JlY29yZCxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TcGxhc2goeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yOiBudW1iZXIsIGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHNwZCA9IDcwICsgTWF0aC5yYW5kb20oKSAqIDIxMDtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZykgKiBzcGQgLSA2MCxcbiAgICAgICAgc2l6ZTogNCArIE1hdGgucmFuZG9tKCkgKiA1LFxuICAgICAgICBjb2xvcixcbiAgICAgICAgYWxwaGE6IDEsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuNDUgKyBNYXRoLnJhbmRvbSgpICogMC4zLFxuICAgICAgICBncmF2aXR5OiA0NjAsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduRmxvYXRpbmdUZXh0KHg6IG51bWJlciwgeTogbnVtYmVyLCBtZXNzYWdlOiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoeCwgeSwgbWVzc2FnZSwge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICczMHB4JyxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHN0cm9rZTogJyM0YTI2MTInLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDYsXG4gICAgICAgIHJlc29sdXRpb246IGdldFZpZXdwb3J0TWV0cmljcygpLmRwcixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgzMCk7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdHh0LFxuICAgICAgeTogeSAtIDU4LFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBzY2FsZTogMS4xNSxcbiAgICAgIGR1cmF0aW9uOiA5NTAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB0eHQuZGVzdHJveSgpLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkhlYXJ0UGFydGljbGVzKHg6IG51bWJlciwgeTogbnVtYmVyLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY29sb3JzID0gWycjZmY0NzdlJywgJyNmZjg1YTEnLCAnI2ZmYjNjNicsICcjZmZlMDY2J107XG4gICAgY29uc3QgZHByID0gZ2V0Vmlld3BvcnRNZXRyaWNzKCkuZHByO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gLU1hdGguUEkgKiAwLjUgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiBNYXRoLlBJICogMS4xNTtcbiAgICAgIGNvbnN0IGRpc3QgPSA0MiArIE1hdGgucmFuZG9tKCkgKiA1ODtcbiAgICAgIGNvbnN0IGNvbG9yID0gY29sb3JzW2kgJSBjb2xvcnMubGVuZ3RoXTtcbiAgICAgIGNvbnN0IGhlYXJ0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoeCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE4LCB5ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTQsICdcdTI2NjUnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGAkezE4ICsgTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogMTApfXB4YCxcbiAgICAgICAgICBjb2xvcixcbiAgICAgICAgICBzdHJva2U6ICcjNTkwZDIyJyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICAgICAgcmVzb2x1dGlvbjogZHByLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgICAgLnNldERlcHRoKDI5KTtcblxuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogaGVhcnQsXG4gICAgICAgIHg6IGhlYXJ0LnggKyBNYXRoLmNvcyhhbmcpICogZGlzdCxcbiAgICAgICAgeTogaGVhcnQueSArIE1hdGguc2luKGFuZykgKiBkaXN0IC0gMjQsXG4gICAgICAgIGFscGhhOiAwLFxuICAgICAgICBzY2FsZTogMS4zLFxuICAgICAgICBkdXJhdGlvbjogNzIwICsgTWF0aC5yYW5kb20oKSAqIDI0MCxcbiAgICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiBoZWFydC5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBhcnRpY2xlcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBwLmxpZmUgKz0gZHQ7XG4gICAgICBpZiAocC5saWZlID49IHAubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcC52eSArPSBwLmdyYXZpdHkgKiBkdDtcbiAgICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGR0O1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlV2luZEF0bW9zcGhlcmUoZHQ6IG51bWJlciwgZWZmZWN0aXZlV2luZDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgYWJzV2luZCA9IE1hdGguYWJzKGVmZmVjdGl2ZVdpbmQpO1xuICAgIGlmIChhYnNXaW5kIDwgMC41KSByZXR1cm47XG4gICAgY29uc3Qgd2luZERpciA9IGVmZmVjdGl2ZVdpbmQgPCAtMC41ID8gLTEgOiAxO1xuICAgIGNvbnN0IHdpbmROb3JtID0gUGhhc2VyLk1hdGguQ2xhbXAoYWJzV2luZCAvIDU1LCAwLjE0LCAxLjgpO1xuICAgIGNvbnN0IGJhc2VTdHJlYWtTcGVlZCA9IDEzNSArIGFic1dpbmQgKiA3LjI7XG4gICAgY29uc3QgYmFzZUxlYWZTcGVlZCA9IDcyICsgYWJzV2luZCAqIDQuODtcblxuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLndpbmRTdHJlYWtzKSB7XG4gICAgICBzLmxpZmUgKz0gZHQ7XG4gICAgICBzLnggKz0gd2luZERpciAqIGJhc2VTdHJlYWtTcGVlZCAqIHMuc3BlZWRNdWwgKiBkdDtcbiAgICAgIGNvbnN0IG91dFJpZ2h0ID0gd2luZERpciA+IDAgJiYgcy54IC0gcy5sZW5ndGggPiBXT1JMRF9XSURUSCArIDE2MDtcbiAgICAgIGNvbnN0IG91dExlZnQgPSB3aW5kRGlyIDwgMCAmJiBzLnggKyBzLmxlbmd0aCA8IC0xNjA7XG4gICAgICBpZiAocy5saWZlID49IHMubWF4TGlmZSB8fCBvdXRSaWdodCB8fCBvdXRMZWZ0KSB7XG4gICAgICAgIHMubGlmZSA9IDA7XG4gICAgICAgIHMubWF4TGlmZSA9IDEuOSArIE1hdGgucmFuZG9tKCkgKiAxLjk7XG4gICAgICAgIHMucGhhc2UgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICAgIGlmIChzLmxheWVyID09PSAnYmFjaycpIHtcbiAgICAgICAgICBzLnkgPSA2NSArIE1hdGgucmFuZG9tKCkgKiAyOTA7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcy55ID0gMTE1ICsgTWF0aC5yYW5kb20oKSAqIChHUk9VTkRfWSAtIDIxMCk7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU3Bhd24gYWNyb3NzIGVudHJ5IGVkZ2Ugb3IgbWlkLXNjcmVlbiBzbyBzdHJlYWtzIGNvbnRpbnVvdXNseSBmbG93IGFjcm9zcyB0aGUgd2hvbGUgc2NlbmVcbiAgICAgICAgaWYgKE1hdGgucmFuZG9tKCkgPCAwLjU1KSB7XG4gICAgICAgICAgcy54ID0gd2luZERpciA+IDAgPyAtNDAgLSBNYXRoLnJhbmRvbSgpICogMTQwIDogV09STERfV0lEVEggKyA0MCArIE1hdGgucmFuZG9tKCkgKiAxNDA7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcy54ID0gTWF0aC5yYW5kb20oKSAqIFdPUkxEX1dJRFRIO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBsZiBvZiB0aGlzLndpbmRMZWF2ZXMpIHtcbiAgICAgIGxmLmZsdXR0ZXJQaGFzZSArPSBsZi5mbHV0dGVyU3BlZWQgKiAoMC44NSArIHdpbmROb3JtICogMC41KSAqIGR0O1xuICAgICAgbGYuYW5nbGUgKz0gbGYuc3BpblNwZWVkICogKDAuNzUgKyB3aW5kTm9ybSAqIDAuNTUpICogZHQgKiB3aW5kRGlyO1xuICAgICAgY29uc3QgZ3VzdEJvb3N0ID0gMSArIE1hdGguc2luKHRoaXMud29ybGRUaW1lICogMi4xICsgbGYuZmx1dHRlclBoYXNlICogMC41KSAqIDAuMjI7XG4gICAgICBsZi54ICs9IHdpbmREaXIgKiBiYXNlTGVhZlNwZWVkICogbGYuc3BlZWRNdWwgKiBndXN0Qm9vc3QgKiBkdDtcbiAgICAgIGNvbnN0IGZsdXR0ZXJZID1cbiAgICAgICAgbGYua2luZCA9PT0gJ2xlYWYnXG4gICAgICAgICAgPyBNYXRoLnNpbihsZi5mbHV0dGVyUGhhc2UpICogKDI0ICsgd2luZE5vcm0gKiAxOClcbiAgICAgICAgICA6IE1hdGguc2luKGxmLmZsdXR0ZXJQaGFzZSAqIDAuNykgKiAxNDtcbiAgICAgIGxmLnkgKz0gKGxmLnZ5QmFzZSArIGZsdXR0ZXJZKSAqIGR0O1xuXG4gICAgICBjb25zdCB3cmFwcGVkWCA9ICh3aW5kRGlyID4gMCAmJiBsZi54ID4gV09STERfV0lEVEggKyA3NSkgfHwgKHdpbmREaXIgPCAwICYmIGxmLnggPCAtNzUpO1xuICAgICAgY29uc3QgaGl0R3JvdW5kID0gbGYueSA+IEdST1VORF9ZIC0gOCB8fCBsZi55IDwgMzA7XG4gICAgICBpZiAod3JhcHBlZFggfHwgaGl0R3JvdW5kKSB7XG4gICAgICAgIC8vIE9jY2FzaW9uYWxseSBzaGVkIGxlYXZlcyBkaXJlY3RseSBmcm9tIHRoZSBtYW5nbyB0cmVlcyBmb3IgbmF0dXJhbCBmb3Jlc3QgZmVlbFxuICAgICAgICBpZiAobGYua2luZCA9PT0gJ2xlYWYnICYmIHRoaXMudHJlZXMubGVuZ3RoID4gMCAmJiBNYXRoLnJhbmRvbSgpIDwgMC40Mikge1xuICAgICAgICAgIGNvbnN0IHRyZWUgPSB0aGlzLnRyZWVzW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIHRoaXMudHJlZXMubGVuZ3RoKV07XG4gICAgICAgICAgbGYueCA9IHRyZWUueCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDIzMCAqIHRyZWUuc2NhbGU7XG4gICAgICAgICAgbGYueSA9IDE0MCArIE1hdGgucmFuZG9tKCkgKiAyMTA7XG4gICAgICAgIH0gZWxzZSBpZiAod3JhcHBlZFgpIHtcbiAgICAgICAgICBsZi54ID0gd2luZERpciA+IDAgPyAtMzUgLSBNYXRoLnJhbmRvbSgpICogNjUgOiBXT1JMRF9XSURUSCArIDM1ICsgTWF0aC5yYW5kb20oKSAqIDY1O1xuICAgICAgICAgIGxmLnkgPSA3NSArIE1hdGgucmFuZG9tKCkgKiAoR1JPVU5EX1kgLSAxMzUpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGxmLnggPSBNYXRoLnJhbmRvbSgpICogV09STERfV0lEVEg7XG4gICAgICAgICAgbGYueSA9IDY1ICsgTWF0aC5yYW5kb20oKSAqIDE0MDtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1dpbmRBdG1vc3BoZXJlKGVmZmVjdGl2ZVdpbmQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMud2luZEJhY2tHZnguY2xlYXIoKTtcbiAgICB0aGlzLndpbmRGcm9udEdmeC5jbGVhcigpO1xuXG4gICAgY29uc3QgYWJzV2luZCA9IE1hdGguYWJzKGVmZmVjdGl2ZVdpbmQpO1xuICAgIGlmIChhYnNXaW5kIDwgMC41KSByZXR1cm47XG4gICAgY29uc3Qgd2luZERpciA9IGVmZmVjdGl2ZVdpbmQgPCAtMC41ID8gLTEgOiAxO1xuICAgIGNvbnN0IHdpbmROb3JtID0gUGhhc2VyLk1hdGguQ2xhbXAoYWJzV2luZCAvIDU1LCAwLjE0LCAxLjgpO1xuICAgIGNvbnN0IGlzUmFpbnkgPSB0aGlzLmN1cnJlbnRMZXZlbC53ZWF0aGVyID09PSAncmFpbnknO1xuICAgIGNvbnN0IGlzR29sZGVuID0gQm9vbGVhbih0aGlzLmN1cnJlbnRMZXZlbC5nb2xkZW5XYXZlKTtcblxuICAgIGNvbnN0IHN0cmVha0NvbG9yID0gaXNSYWlueSA/IDB4ZDlmMmZmIDogaXNHb2xkZW4gPyAweGZmZjhkYyA6IDB4ZmZmZmZmO1xuICAgIGNvbnN0IHN0cmVha0hhbG9Db2xvciA9IGlzUmFpbnkgPyAweDRmN2Y5OSA6IGlzR29sZGVuID8gMHhjNzkyM2EgOiAweDVlYThjYztcbiAgICBjb25zdCBzdHJlbmd0aEFscGhhID0gMC43OCArIE1hdGgubWluKDAuNDUsIHdpbmROb3JtICogMC40Mik7XG5cbiAgICAvLyBEcmF3IGZsb3dpbmcgY3VydmVkIHdpbmQgcmliYm9uc1xuICAgIGNvbnN0IHNlZ21lbnRzID0gMTA7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMud2luZFN0cmVha3MpIHtcbiAgICAgIGNvbnN0IGdmeCA9IHMubGF5ZXIgPT09ICdiYWNrJyA/IHRoaXMud2luZEJhY2tHZnggOiB0aGlzLndpbmRGcm9udEdmeDtcbiAgICAgIGNvbnN0IGxpZmVOb3JtID0gUGhhc2VyLk1hdGguQ2xhbXAocy5saWZlIC8gcy5tYXhMaWZlLCAwLCAxKTtcbiAgICAgIGNvbnN0IGVudiA9IE1hdGguc2luKGxpZmVOb3JtICogTWF0aC5QSSk7XG4gICAgICBjb25zdCBiYXNlQWxwaGEgPSBNYXRoLm1pbigwLjc2LCBzLmFscGhhICogc3RyZW5ndGhBbHBoYSAqIGVudik7XG4gICAgICBpZiAoYmFzZUFscGhhIDw9IDAuMDE1KSBjb250aW51ZTtcblxuICAgICAgY29uc3QgY3VyTGVuID0gcy5sZW5ndGggKiAoMC44MiArIHdpbmROb3JtICogMC4zNik7XG4gICAgICBjb25zdCBhbXAgPSBzLmFtcCAqICgwLjgyICsgTWF0aC5taW4oMC41LCB3aW5kTm9ybSAqIDAuMjUpKTtcbiAgICAgIGNvbnN0IHB0czogQXJyYXk8eyB4OiBudW1iZXI7IHk6IG51bWJlciB9PiA9IFtdO1xuXG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzZWdtZW50czsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHQgPSBpIC8gc2VnbWVudHM7IC8vIDAgPSB0cmFpbGluZyB0YWlsLCAxID0gbGVhZGluZyBoZWFkXG4gICAgICAgIGNvbnN0IHB4ID0gcy54IC0gd2luZERpciAqICgxIC0gdCkgKiBjdXJMZW47XG4gICAgICAgIGNvbnN0IGVudmVsb3BlID0gMC4zNSArIDAuNjUgKiBNYXRoLnNpbih0ICogTWF0aC5QSSk7XG4gICAgICAgIGNvbnN0IHdhdmUgPSBNYXRoLnNpbih0ICogTWF0aC5QSSAqIDIgKiBzLndhdmVzICsgcy5waGFzZSArIHRoaXMud29ybGRUaW1lICogKDIuNiArIHdpbmROb3JtKSkgKiBhbXA7XG4gICAgICAgIHB0cy5wdXNoKHsgeDogcHgsIHk6IHMueSArIHdhdmUgKiBlbnZlbG9wZSB9KTtcbiAgICAgIH1cblxuICAgICAgLy8gU29mdCB0aW50ZWQgdW5kZXItc3Ryb2tlIHNvIHdoaXRlIHJpYmJvbnMgcmVtYWluIGNyaXNwIG92ZXIgYnJpZ2h0IHN1bm55IGNsb3Vkc1xuICAgICAgZ2Z4LmxpbmVTdHlsZShzLnRoaWNrbmVzcyArIDIuMiwgc3RyZWFrSGFsb0NvbG9yLCBiYXNlQWxwaGEgKiAwLjIyKTtcbiAgICAgIGdmeC5iZWdpblBhdGgoKTtcbiAgICAgIGdmeC5tb3ZlVG8ocHRzWzBdLngsIHB0c1swXS55ICsgMSk7XG4gICAgICBmb3IgKGxldCBpID0gMTsgaSA8PSBzZWdtZW50czsgaSsrKSB7XG4gICAgICAgIGdmeC5saW5lVG8ocHRzW2ldLngsIHB0c1tpXS55ICsgMSk7XG4gICAgICB9XG4gICAgICBnZnguc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAvLyBUYXBlcmVkIHRyYW5zbHVjZW50IHJpYmJvbjogZHJhdyBzZWdtZW50IGJ5IHNlZ21lbnQgc28gZW5kcyBmZWF0aGVyIG91dCBzb2Z0bHlcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc2VnbWVudHM7IGkrKykge1xuICAgICAgICBjb25zdCBtaWRUID0gKGkgKyAwLjUpIC8gc2VnbWVudHM7XG4gICAgICAgIGNvbnN0IHRhcGVyID0gTWF0aC5zaW4obWlkVCAqIE1hdGguUEkpO1xuICAgICAgICBjb25zdCBzZWdXID0gTWF0aC5tYXgoMS4wLCBzLnRoaWNrbmVzcyAqICgwLjM1ICsgMC42NSAqIHRhcGVyKSk7XG4gICAgICAgIGNvbnN0IHNlZ0EgPSBiYXNlQWxwaGEgKiAoMC4zMiArIDAuNjggKiB0YXBlcik7XG4gICAgICAgIGdmeC5saW5lU3R5bGUoc2VnVywgc3RyZWFrQ29sb3IsIHNlZ0EpO1xuICAgICAgICBnZnguYmVnaW5QYXRoKCk7XG4gICAgICAgIGdmeC5tb3ZlVG8ocHRzW2ldLngsIHB0c1tpXS55KTtcbiAgICAgICAgZ2Z4LmxpbmVUbyhwdHNbaSArIDFdLngsIHB0c1tpICsgMV0ueSk7XG4gICAgICAgIGdmeC5zdHJva2VQYXRoKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIE9wdGlvbmFsIHN1YnRsZSBjYXJ0b29uIHN3aXJsIGN1cmwgYXQgdGhlIHRyYWlsaW5nIHRhaWxcbiAgICAgIGlmIChzLmN1cmwgJiYgZW52ID4gMC4yKSB7XG4gICAgICAgIGNvbnN0IHRhaWwgPSBwdHNbMF07XG4gICAgICAgIGNvbnN0IGN1cmxSID0gNyArIHdpbmROb3JtICogMy44O1xuICAgICAgICBjb25zdCBjdXJsQ3ggPSB0YWlsLng7XG4gICAgICAgIGNvbnN0IGN1cmxDeSA9IHRhaWwueSAtIGN1cmxSO1xuICAgICAgICBnZngubGluZVN0eWxlKE1hdGgubWF4KDEuMiwgcy50aGlja25lc3MgKiAwLjY4KSwgc3RyZWFrQ29sb3IsIGJhc2VBbHBoYSAqIDAuNjgpO1xuICAgICAgICBnZnguYmVnaW5QYXRoKCk7XG4gICAgICAgIGlmICh3aW5kRGlyID4gMCkge1xuICAgICAgICAgIGdmeC5hcmMoY3VybEN4LCBjdXJsQ3ksIGN1cmxSLCBNYXRoLlBJICogMC41LCBNYXRoLlBJICogMS44NSwgZmFsc2UpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGdmeC5hcmMoY3VybEN4LCBjdXJsQ3ksIGN1cmxSLCBNYXRoLlBJICogMC41LCAtTWF0aC5QSSAqIDAuODUsIHRydWUpO1xuICAgICAgICB9XG4gICAgICAgIGdmeC5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRHJhdyBkcmlmdGluZyBsZWF2ZXMgJiBzdW5saXQgZm9yZXN0IHBvbGxlblxuICAgIGNvbnN0IHBvbGxlbkNvbG9yID0gaXNSYWlueSA/IDB4ZDlmMmZmIDogaXNHb2xkZW4gPyAweGZmZTg4YyA6IDB4ZmZmOGQ2O1xuICAgIGZvciAoY29uc3QgbGYgb2YgdGhpcy53aW5kTGVhdmVzKSB7XG4gICAgICBjb25zdCBnZnggPSBsZi5sYXllciA9PT0gJ2JhY2snID8gdGhpcy53aW5kQmFja0dmeCA6IHRoaXMud2luZEZyb250R2Z4O1xuICAgICAgaWYgKGxmLmtpbmQgPT09ICdwb2xsZW4nKSB7XG4gICAgICAgIGNvbnN0IHR3aW5rbGUgPSAwLjY1ICsgMC4zNSAqIE1hdGguc2luKGxmLmZsdXR0ZXJQaGFzZSAqIDEuNCk7XG4gICAgICAgIGdmeC5maWxsU3R5bGUocG9sbGVuQ29sb3IsIGxmLmFscGhhICogdHdpbmtsZSAqIChpc1JhaW55ID8gMC41NSA6IDAuOTIpKTtcbiAgICAgICAgZ2Z4LmZpbGxDaXJjbGUobGYueCwgbGYueSwgbGYuc2l6ZSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICAvLyBMZWFmIHNpbGhvdWV0dGUgd2l0aCAzRCBmbHV0dGVyIGZvcmVzaG9ydGVuaW5nXG4gICAgICBjb25zdCBjb3NBID0gTWF0aC5jb3MobGYuYW5nbGUpO1xuICAgICAgY29uc3Qgc2luQSA9IE1hdGguc2luKGxmLmFuZ2xlKTtcbiAgICAgIGNvbnN0IHJ4ID0gbGYuc2l6ZSAqIDEuMzU7XG4gICAgICBjb25zdCByeSA9IE1hdGgubWF4KDIuMCwgbGYuc2l6ZSAqIDAuNjIgKiAoMC40NSArIDAuNTUgKiBNYXRoLmFicyhNYXRoLmNvcyhsZi5mbHV0dGVyUGhhc2UpKSkpO1xuICAgICAgY29uc3QgbGVhZkNvbG9yID0gaXNSYWlueSA/IDB4NDU4ZTRhIDogbGYuY29sb3I7XG5cbiAgICAgIGNvbnN0IGxvY2FsUHRzID0gW1xuICAgICAgICB7IHg6IC1yeCwgeTogMCB9LFxuICAgICAgICB7IHg6IC1yeCAqIDAuMzUsIHk6IC1yeSB9LFxuICAgICAgICB7IHg6IHJ4ICogMC40LCB5OiAtcnkgKiAwLjc4IH0sXG4gICAgICAgIHsgeDogcngsIHk6IDAgfSxcbiAgICAgICAgeyB4OiByeCAqIDAuNCwgeTogcnkgKiAwLjc4IH0sXG4gICAgICAgIHsgeDogLXJ4ICogMC4zNSwgeTogcnkgfSxcbiAgICAgIF07XG4gICAgICBjb25zdCB3b3JsZFB0cyA9IGxvY2FsUHRzLm1hcChcbiAgICAgICAgKHApID0+XG4gICAgICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIoXG4gICAgICAgICAgICBsZi54ICsgcC54ICogY29zQSAtIHAueSAqIHNpbkEsXG4gICAgICAgICAgICBsZi55ICsgcC54ICogc2luQSArIHAueSAqIGNvc0EsXG4gICAgICAgICAgKSxcbiAgICAgICk7XG4gICAgICBnZnguZmlsbFN0eWxlKGxlYWZDb2xvciwgbGYuYWxwaGEpO1xuICAgICAgZ2Z4LmZpbGxQb2ludHMod29ybGRQdHMsIHRydWUpO1xuICAgICAgZ2Z4LmxpbmVTdHlsZSgxLjIsIDB4MWU0YTE2LCBsZi5hbHBoYSAqIDAuNjUpO1xuICAgICAgZ2Z4LnN0cm9rZVBvaW50cyh3b3JsZFB0cywgdHJ1ZSwgdHJ1ZSk7XG5cbiAgICAgIC8vIFN1YnRsZSBicmlnaHQgbGVhZiBtaWRyaWIgaGlnaGxpZ2h0XG4gICAgICBnZngubGluZVN0eWxlKDEuMSwgbGYuaGlnaGxpZ2h0LCBsZi5hbHBoYSAqIDAuNyk7XG4gICAgICBnZnguYmVnaW5QYXRoKCk7XG4gICAgICBnZngubW92ZVRvKGxmLnggLSByeCAqIDAuNyAqIGNvc0EsIGxmLnkgLSByeCAqIDAuNyAqIHNpbkEpO1xuICAgICAgZ2Z4LmxpbmVUbyhsZi54ICsgcnggKiAwLjc1ICogY29zQSwgbGYueSArIHJ4ICogMC43NSAqIHNpbkEpO1xuICAgICAgZ2Z4LnN0cm9rZVBhdGgoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdHcmFzc1R1ZnRzKGVmZmVjdGl2ZVdpbmQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZm9saWFnZUdmeC5jbGVhcigpO1xuICAgIGNvbnN0IGFic1dpbmQgPSBNYXRoLmFicyhlZmZlY3RpdmVXaW5kKTtcbiAgICBjb25zdCBpc0NhbG0gPSBhYnNXaW5kIDwgMC41O1xuICAgIGNvbnN0IHdpbmREaXIgPSBlZmZlY3RpdmVXaW5kIDwgLTAuNSA/IC0xIDogMTtcbiAgICBjb25zdCB3aW5kTm9ybSA9IGlzQ2FsbSA/IDAgOiBQaGFzZXIuTWF0aC5DbGFtcChhYnNXaW5kIC8gNTUsIDAuMTQsIDEuOCk7XG4gICAgY29uc3QgaXNSYWlueSA9IHRoaXMuY3VycmVudExldmVsLndlYXRoZXIgPT09ICdyYWlueSc7XG4gICAgY29uc3QgYmFzZUJlbmQgPSBpc0NhbG0gPyAwIDogUGhhc2VyLk1hdGguQ2xhbXAoZWZmZWN0aXZlV2luZCAqIDAuMjIsIC0xNiwgMjIpO1xuICAgIGNvbnN0IHdhdmVGcmVxID0gaXNDYWxtID8gMS4xIDogMi42ICsgd2luZE5vcm0gKiAyLjI7XG5cbiAgICBmb3IgKGNvbnN0IHR1ZnQgb2YgdGhpcy5ncmFzc1R1ZnRzKSB7XG4gICAgICBjb25zdCB3YXZlUGhhc2UgPSBpc0NhbG1cbiAgICAgICAgPyB0aGlzLndvcmxkVGltZSAqIHdhdmVGcmVxICsgdHVmdC5waGFzZVxuICAgICAgICA6IHRoaXMud29ybGRUaW1lICogd2F2ZUZyZXEgLSB0dWZ0LnggKiAwLjAwODUgKiB3aW5kRGlyICsgdHVmdC5waGFzZTtcbiAgICAgIGNvbnN0IGd1c3RPc2MgPSBNYXRoLnNpbih3YXZlUGhhc2UpICogKGlzQ2FsbSA/IDAuNSA6IDMuNSArIHdpbmROb3JtICogNS41KTtcbiAgICAgIGNvbnN0IGJsYWRlQ29sb3IgPSBpc1JhaW55ID8gMHgzODZlM2MgOiB0dWZ0LnRpbnQ7XG5cbiAgICAgIGZvciAobGV0IGIgPSAwOyBiIDwgdHVmdC5ibGFkZXM7IGIrKykge1xuICAgICAgICBjb25zdCBvZmZzZXRSYXRpbyA9IHR1ZnQuYmxhZGVzID4gMSA/IGIgLyAodHVmdC5ibGFkZXMgLSAxKSAtIDAuNSA6IDA7XG4gICAgICAgIGNvbnN0IGJ4ID0gdHVmdC54ICsgb2Zmc2V0UmF0aW8gKiAxMCAqIHR1ZnQuc2NhbGU7XG4gICAgICAgIGNvbnN0IGJ5ID0gdHVmdC55O1xuICAgICAgICBjb25zdCBibGFkZUggPSAoMTMgKyAoYiAlIDIpICogNSkgKiB0dWZ0LnNjYWxlO1xuICAgICAgICBjb25zdCBsZWFuID0gKG9mZnNldFJhdGlvICogNiArIGJhc2VCZW5kICsgZ3VzdE9zYykgKiB0dWZ0LnNjYWxlO1xuICAgICAgICBjb25zdCBtaWRYID0gYnggKyBsZWFuICogMC40MjtcbiAgICAgICAgY29uc3QgbWlkWSA9IGJ5IC0gYmxhZGVIICogMC41NjtcbiAgICAgICAgY29uc3QgdGlwWCA9IGJ4ICsgbGVhbjtcbiAgICAgICAgY29uc3QgdGlwWSA9IGJ5IC0gYmxhZGVIICogKDEgLSBNYXRoLm1pbigwLjI4LCBNYXRoLmFicyhsZWFuKSAqIDAuMDA4KSk7XG5cbiAgICAgICAgdGhpcy5mb2xpYWdlR2Z4LmxpbmVTdHlsZSgyLjEgKiB0dWZ0LnNjYWxlLCBibGFkZUNvbG9yLCAwLjcyKTtcbiAgICAgICAgdGhpcy5mb2xpYWdlR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgICB0aGlzLmZvbGlhZ2VHZngubW92ZVRvKGJ4LCBieSk7XG4gICAgICAgIHRoaXMuZm9saWFnZUdmeC5saW5lVG8obWlkWCwgbWlkWSk7XG4gICAgICAgIHRoaXMuZm9saWFnZUdmeC5saW5lVG8odGlwWCwgdGlwWSk7XG4gICAgICAgIHRoaXMuZm9saWFnZUdmeC5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVSYWluKGR0OiBudW1iZXIsIGVmZmVjdGl2ZVdpbmQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHdpbmRWeCA9IGVmZmVjdGl2ZVdpbmQgKiA0LjU7XG4gICAgZm9yIChjb25zdCByIG9mIHRoaXMucmFpbkRyb3BzKSB7XG4gICAgICByLnggKz0gd2luZFZ4ICogZHQ7XG4gICAgICByLnkgKz0gci5zcGVlZCAqIGR0O1xuICAgICAgaWYgKHIueSA+IEdST1VORF9ZICsgMjApIHtcbiAgICAgICAgci55ID0gLTIwIC0gTWF0aC5yYW5kb20oKSAqIDgwO1xuICAgICAgICByLnggPSBNYXRoLnJhbmRvbSgpICogKFdPUkxEX1dJRFRIICsgMzAwKSAtIDEwMDtcbiAgICAgIH1cbiAgICAgIGlmIChyLnggPCAtMTYwKSByLnggKz0gV09STERfV0lEVEggKyAzMDA7XG4gICAgICBpZiAoci54ID4gV09STERfV0lEVEggKyAxNjApIHIueCAtPSBXT1JMRF9XSURUSCArIDMwMDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdBaW1BbmRUcmFqZWN0b3J5KGVmZmVjdGl2ZVdpbmQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudHJhamVjdG9yeUdmeC5jbGVhcigpO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgLy8gQnJpZWYgb3ZlcmhhbmQgdGhyb3cgbW90aW9uIHdob29zaCBhcmMgb24gcmVsZWFzZVxuICAgIGlmICh0aGlzLnRocm93QXJjVGltZXIgPiAwKSB7XG4gICAgICBjb25zdCBhID0gTWF0aC5taW4oMSwgdGhpcy50aHJvd0FyY1RpbWVyIC8gMC4yMik7XG4gICAgICBjb25zdCBjeCA9IFBMQVlFUl9YIC0gNDtcbiAgICAgIGNvbnN0IGN5ID0gR1JPVU5EX1kgLSAxMDI7XG4gICAgICB0aGlzLnRyYWplY3RvcnlHZngubGluZVN0eWxlKDUgKiBhLCAweGZmZjhkYywgMC43MiAqIGEpO1xuICAgICAgdGhpcy50cmFqZWN0b3J5R2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgdGhpcy50cmFqZWN0b3J5R2Z4LmFyYyhjeCwgY3ksIDc0LCAtMi41NSwgLTAuNTUsIGZhbHNlKTtcbiAgICAgIHRoaXMudHJhamVjdG9yeUdmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAgIHRoaXMudHJhamVjdG9yeUdmeC5saW5lU3R5bGUoMyAqIGEsIDB4ZmZkMjVhLCAwLjU1ICogYSk7XG4gICAgICB0aGlzLnRyYWplY3RvcnlHZnguYmVnaW5QYXRoKCk7XG4gICAgICB0aGlzLnRyYWplY3RvcnlHZnguYXJjKGN4LCBjeSwgNjIsIC0yLjM1LCAtMC43LCBmYWxzZSk7XG4gICAgICB0aGlzLnRyYWplY3RvcnlHZnguc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIGlmICghdGhpcy5hY3RpdmVTdG9uZSAmJiB0aGlzLnN0b25lc1JlbWFpbmluZyA+IDApIHtcbiAgICAgIGNvbnN0IGhhbmRQb3MgPSB0aGlzLmdldEhlbGRTdG9uZVBvc2l0aW9uKCk7XG4gICAgICB0aGlzLmxvYWRlZFN0b25lU3ByaXRlLnNldFBvc2l0aW9uKGhhbmRQb3MueCwgaGFuZFBvcy55KTtcblxuICAgICAgaWYgKHRoaXMuaXNEcmFnZ2luZyAmJiB0aGlzLnBsYXllclN0YXRlID09PSAnYWltaW5nJykge1xuICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdCh0aGlzLnB1bGxYLCB0aGlzLnB1bGxZKTtcbiAgICAgICAgY29uc3QgcHVsbFJhdGlvID0gTWF0aC5taW4oMSwgZGlzdCAvIE1BWF9QVUxMKTtcbiAgICAgICAgdGhpcy5wbGF5ZXJTcHJpdGUuc2V0Um90YXRpb24oLXB1bGxSYXRpbyAqIDAuMDg1KTtcbiAgICAgICAgdGhpcy5wbGF5ZXJTcHJpdGUuc2V0UG9zaXRpb24oUExBWUVSX1ggLSBwdWxsUmF0aW8gKiA3LCBHUk9VTkRfWSArIDQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICghdGhpcy5pc0RyYWdnaW5nKSByZXR1cm47XG5cbiAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdCh0aGlzLnB1bGxYLCB0aGlzLnB1bGxZKTtcbiAgICBpZiAoZGlzdCA8IDE0KSByZXR1cm47XG5cbiAgICBjb25zdCBwdWxsUmF0aW8gPSBNYXRoLm1pbigxLCBkaXN0IC8gTUFYX1BVTEwpO1xuICAgIGNvbnN0IGhhbmRQb3MgPSB0aGlzLmdldEhlbGRTdG9uZVBvc2l0aW9uKCk7XG5cbiAgICAvLyBTdWJ0bGUgd2luZC11cCBwb3dlciByaW5nIGFyb3VuZCB0aGUgc3RvbmUgaW4gdGhlIHRocm93aW5nIGhhbmQgKG5vIHNsaW5nc2hvdCBiYW5kcylcbiAgICBjb25zdCByaW5nUmFkaXVzID0gMTkgKyBwdWxsUmF0aW8gKiAxMDtcbiAgICBjb25zdCByaW5nQ29sb3IgPSB0aGlzLmV4cGxvc2l2ZUFybWVkXG4gICAgICA/IDB4ZmY3YjFhXG4gICAgICA6IHB1bGxSYXRpbyA+IDAuNzVcbiAgICAgICAgPyAweGZmYjcwM1xuICAgICAgICA6IDB4ZmZmN2Q2O1xuICAgIHRoaXMudHJhamVjdG9yeUdmeC5saW5lU3R5bGUoMywgMHg0YTI2MTIsIDAuNTUpO1xuICAgIHRoaXMudHJhamVjdG9yeUdmeC5zdHJva2VDaXJjbGUoaGFuZFBvcy54LCBoYW5kUG9zLnksIHJpbmdSYWRpdXMgKyAxLjUpO1xuICAgIHRoaXMudHJhamVjdG9yeUdmeC5saW5lU3R5bGUoMywgcmluZ0NvbG9yLCAwLjkpO1xuICAgIHRoaXMudHJhamVjdG9yeUdmeC5iZWdpblBhdGgoKTtcbiAgICB0aGlzLnRyYWplY3RvcnlHZnguYXJjKFxuICAgICAgaGFuZFBvcy54LFxuICAgICAgaGFuZFBvcy55LFxuICAgICAgcmluZ1JhZGl1cyxcbiAgICAgIC1NYXRoLlBJICogMC41LFxuICAgICAgLU1hdGguUEkgKiAwLjUgKyBNYXRoLlBJICogMiAqIHB1bGxSYXRpbyxcbiAgICAgIGZhbHNlLFxuICAgICk7XG4gICAgdGhpcy50cmFqZWN0b3J5R2Z4LnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIERvdHRlZCBwYXJhYm9saWMgdHJhamVjdG9yeSBwcmV2aWV3IHN0YXJ0aW5nIGZyb20gdGhlIGhhbmQgcmVsZWFzZSBwb2ludFxuICAgIGNvbnN0IHZ4MCA9IC10aGlzLnB1bGxYICogTEFVTkNIX1BPV0VSO1xuICAgIGNvbnN0IHZ5MCA9IC10aGlzLnB1bGxZICogTEFVTkNIX1BPV0VSO1xuICAgIGNvbnN0IGRvdENvdW50ID0gdGhpcy5jdXJyZW50TGV2ZWwud2VhdGhlciA9PT0gJ3JhaW55JyA/IDEwIDogMTU7XG4gICAgY29uc3Qgc3RlcFQgPSAwLjA3NTtcblxuICAgIGZvciAobGV0IGkgPSAxOyBpIDw9IGRvdENvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSBpICogc3RlcFQ7XG4gICAgICBjb25zdCBweCA9IFRIUk9XX09SSUdJTl9YICsgdngwICogdCArIDAuNSAqIGVmZmVjdGl2ZVdpbmQgKiB0ICogdDtcbiAgICAgIGNvbnN0IHB5ID0gVEhST1dfT1JJR0lOX1kgKyB2eTAgKiB0ICsgMC41ICogR1JBVklUWSAqIHQgKiB0O1xuICAgICAgaWYgKHB5ID4gR1JPVU5EX1kpIGJyZWFrO1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1heCgwLjE4LCAxIC0gaSAvIChkb3RDb3VudCArIDIpKTtcbiAgICAgIGNvbnN0IHJhZGl1cyA9IE1hdGgubWF4KDMuNSwgNy41IC0gaSAqIDAuMjUpO1xuXG4gICAgICB0aGlzLnRyYWplY3RvcnlHZnguZmlsbFN0eWxlKDB4NGEyNjEyLCBhbHBoYSAqIDAuNzUpO1xuICAgICAgdGhpcy50cmFqZWN0b3J5R2Z4LmZpbGxDaXJjbGUocHgsIHB5LCByYWRpdXMgKyAyKTtcbiAgICAgIHRoaXMudHJhamVjdG9yeUdmeC5maWxsU3R5bGUodGhpcy5leHBsb3NpdmVBcm1lZCA/IDB4ZmY5ZjFjIDogMHhmZmY3ZDYsIGFscGhhKTtcbiAgICAgIHRoaXMudHJhamVjdG9yeUdmeC5maWxsQ2lyY2xlKHB4LCBweSwgcmFkaXVzKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdGeCgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmdvR2xvd0dmeC5jbGVhcigpO1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1hbmdvZXMpIHtcbiAgICAgIGlmIChtLnN0YXRlICE9PSAnaGFuZ2luZycpIGNvbnRpbnVlO1xuICAgICAgaWYgKG0uaGVhbGluZykge1xuICAgICAgICBjb25zdCBwdWxzZSA9IDEgKyBNYXRoLnNpbih0aGlzLndvcmxkVGltZSAqIDQuMiArIG0ucGhhc2UpICogMC4xNDtcbiAgICAgICAgY29uc3QgZ3kgPSBtLnkgKyA0O1xuICAgICAgICB0aGlzLm1hbmdvR2xvd0dmeC5maWxsU3R5bGUoMHhmZjRkODgsIDAuMjIpO1xuICAgICAgICB0aGlzLm1hbmdvR2xvd0dmeC5maWxsQ2lyY2xlKG0ueCwgZ3ksIDQ0ICogcHVsc2UpO1xuICAgICAgICB0aGlzLm1hbmdvR2xvd0dmeC5maWxsU3R5bGUoMHhmZjk5YmIsIDAuMzQpO1xuICAgICAgICB0aGlzLm1hbmdvR2xvd0dmeC5maWxsQ2lyY2xlKG0ueCwgZ3ksIDMxICogcHVsc2UpO1xuICAgICAgICB0aGlzLm1hbmdvR2xvd0dmeC5maWxsU3R5bGUoMHhmZmUwYjIsIDAuNCk7XG4gICAgICAgIHRoaXMubWFuZ29HbG93R2Z4LmZpbGxDaXJjbGUobS54LCBneSwgMjAgKiBwdWxzZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5uZXN0U2hpZWxkR2Z4LmNsZWFyKCk7XG4gICAgZm9yIChjb25zdCBuIG9mIHRoaXMubmVzdHMpIHtcbiAgICAgIGlmIChuLmRlc3Ryb3llZCkgY29udGludWU7XG4gICAgICBjb25zdCBjeCA9IG4ueDtcbiAgICAgIGNvbnN0IGN5ID0gbi55IC0gNjtcblxuICAgICAgaWYgKG4uc2hpZWxkZWQpIHtcbiAgICAgICAgY29uc3QgcHVsc2UgPSAxICsgTWF0aC5zaW4odGhpcy53b3JsZFRpbWUgKiAzLjQgKyBuLnBoYXNlKSAqIDAuMDQ7XG4gICAgICAgIGNvbnN0IHIgPSA1MiAqIHB1bHNlO1xuXG4gICAgICAgIC8vIE91dGVyIHNvZnQgZW5lcmd5IGF1cmFcbiAgICAgICAgdGhpcy5uZXN0U2hpZWxkR2Z4LmZpbGxTdHlsZSgweDM4ZDlmZiwgMC4xMyk7XG4gICAgICAgIHRoaXMubmVzdFNoaWVsZEdmeC5maWxsQ2lyY2xlKGN4LCBjeSwgciArIDUpO1xuXG4gICAgICAgIC8vIFRyYW5zbHVjZW50IGN5YW4vYmx1ZSBidWJibGUgYm9keVxuICAgICAgICB0aGlzLm5lc3RTaGllbGRHZnguZmlsbFN0eWxlKDB4NGRlOGZmLCAwLjE2KTtcbiAgICAgICAgdGhpcy5uZXN0U2hpZWxkR2Z4LmZpbGxDaXJjbGUoY3gsIGN5LCByKTtcblxuICAgICAgICAvLyBTaGltbWVyaW5nIG91dGVyIHJpbVxuICAgICAgICB0aGlzLm5lc3RTaGllbGRHZngubGluZVN0eWxlKDIuNSwgMHg2ZWYyZmYsIDAuNzQpO1xuICAgICAgICB0aGlzLm5lc3RTaGllbGRHZnguc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgcik7XG5cbiAgICAgICAgLy8gU3VidGxlIGlubmVyIGVuZXJneSByaW5nXG4gICAgICAgIGNvbnN0IHNoaW1tZXJBbHBoYSA9IDAuMjggKyAwLjE2ICogTWF0aC5zaW4odGhpcy53b3JsZFRpbWUgKiA0LjggKyBuLnBoYXNlKTtcbiAgICAgICAgdGhpcy5uZXN0U2hpZWxkR2Z4LmxpbmVTdHlsZSgxLjQsIDB4YmVmOGZmLCBzaGltbWVyQWxwaGEpO1xuICAgICAgICB0aGlzLm5lc3RTaGllbGRHZnguc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgciAtIDQuNSk7XG5cbiAgICAgICAgLy8gR2xvc3N5IHNwZWN1bGFyIGhpZ2hsaWdodCBhcmMgKHRvcC1sZWZ0KVxuICAgICAgICB0aGlzLm5lc3RTaGllbGRHZngubGluZVN0eWxlKDMuNCwgMHhmZmZmZmYsIDAuNTIpO1xuICAgICAgICB0aGlzLm5lc3RTaGllbGRHZnguYmVnaW5QYXRoKCk7XG4gICAgICAgIHRoaXMubmVzdFNoaWVsZEdmeC5hcmMoY3gsIGN5LCByIC0gOC41LCAtTWF0aC5QSSAqIDAuODIsIC1NYXRoLlBJICogMC40NCwgZmFsc2UpO1xuICAgICAgICB0aGlzLm5lc3RTaGllbGRHZnguc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAgIC8vIFNlY29uZGFyeSBzcGVjdWxhciBnbGludCBkb3RcbiAgICAgICAgdGhpcy5uZXN0U2hpZWxkR2Z4LmZpbGxTdHlsZSgweGZmZmZmZiwgMC42NSk7XG4gICAgICAgIHRoaXMubmVzdFNoaWVsZEdmeC5maWxsQ2lyY2xlKGN4IC0gciAqIDAuNDIsIGN5IC0gciAqIDAuNSwgMy44KTtcbiAgICAgIH0gZWxzZSBpZiAobi5zaGllbGRQb3BUaW1lciA+IDApIHtcbiAgICAgICAgLy8gRXhwYW5kaW5nIHNoYXR0ZXIgcmluZyAmIGJyb2tlbiBhcmNzIGFzIHRoZSBwcm90ZWN0aXZlIGJ1YmJsZSBwb3BzXG4gICAgICAgIGNvbnN0IGZhZGUgPSBuLnNoaWVsZFBvcFRpbWVyIC8gMC40MjtcbiAgICAgICAgY29uc3QgcHJvZyA9IDEgLSBmYWRlO1xuICAgICAgICBjb25zdCBwb3BSID0gNTIgKyBwcm9nICogMzg7XG5cbiAgICAgICAgLy8gQnJpZWYgd2hpdGUtY3lhbiBmbGFzaCBhdCB0aGUgbW9tZW50IG9mIHBvcFxuICAgICAgICBpZiAoZmFkZSA+IDAuNjUpIHtcbiAgICAgICAgICBjb25zdCBmbGFzaEFscGhhID0gKChmYWRlIC0gMC42NSkgLyAwLjM1KSAqIDAuMzU7XG4gICAgICAgICAgdGhpcy5uZXN0U2hpZWxkR2Z4LmZpbGxTdHlsZSgweGRjZmFmZiwgZmxhc2hBbHBoYSk7XG4gICAgICAgICAgdGhpcy5uZXN0U2hpZWxkR2Z4LmZpbGxDaXJjbGUoY3gsIGN5LCA1MiArIHByb2cgKiAxMik7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBFeHBhbmRpbmcgb3V0ZXIgcG9wIHJpbmdcbiAgICAgICAgdGhpcy5uZXN0U2hpZWxkR2Z4LmxpbmVTdHlsZSgzLjQgKiBmYWRlLCAweDllZjdmZiwgZmFkZSAqIDAuOSk7XG4gICAgICAgIHRoaXMubmVzdFNoaWVsZEdmeC5zdHJva2VDaXJjbGUoY3gsIGN5LCBwb3BSKTtcblxuICAgICAgICAvLyBCcm9rZW4gYnViYmxlIGFyYyBmcmFnbWVudHMgZmx5aW5nIG91dHdhcmRcbiAgICAgICAgY29uc3QgZnJhZ21lbnRDb3VudCA9IDY7XG4gICAgICAgIGNvbnN0IGZyYWdSID0gNTIgKyBwcm9nICogMjg7XG4gICAgICAgIHRoaXMubmVzdFNoaWVsZEdmeC5saW5lU3R5bGUoMi42ICogZmFkZSwgMHhmZmZmZmYsIGZhZGUgKiAwLjg1KTtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBmcmFnbWVudENvdW50OyBpKyspIHtcbiAgICAgICAgICBjb25zdCBiYXNlQW5nID0gKGkgLyBmcmFnbWVudENvdW50KSAqIE1hdGguUEkgKiAyICsgbi5waGFzZTtcbiAgICAgICAgICBjb25zdCBhcmNTcGFuID0gMC40MiAqIGZhZGU7XG4gICAgICAgICAgdGhpcy5uZXN0U2hpZWxkR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgICAgIHRoaXMubmVzdFNoaWVsZEdmeC5hcmMoY3gsIGN5LCBmcmFnUiwgYmFzZUFuZywgYmFzZUFuZyArIGFyY1NwYW4sIGZhbHNlKTtcbiAgICAgICAgICB0aGlzLm5lc3RTaGllbGRHZnguc3Ryb2tlUGF0aCgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5meEdmeC5jbGVhcigpO1xuXG4gICAgLy8gUHJvdGVjdGl2ZSBzbW9rZSBzaGllbGQgcmluZyBhcm91bmQgcGxheWVyXG4gICAgaWYgKHRoaXMuc21va2VUaW1lciA+IDApIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHRoaXMud29ybGRUaW1lICogNCkgKiAwLjA1O1xuICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoNCwgMHhlYWU0ZmYsIDAuNTUpO1xuICAgICAgdGhpcy5meEdmeC5zdHJva2VDaXJjbGUoUExBWUVSX1ggKyA2LCBHUk9VTkRfWSAtIDgyLCA4MiAqIHB1bHNlKTtcbiAgICB9XG5cbiAgICAvLyBXaW5kIGd1c3QgdmlzdWFsIHN0cmVha3NcbiAgICBpZiAodGhpcy53aW5kR3VzdFRpbWVyID4gMCkge1xuICAgICAgY29uc3QgYSA9IE1hdGgubWluKDAuNzUsIHRoaXMud2luZEd1c3RUaW1lciAqIDAuNik7XG4gICAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZSg0LCAweGQ4ZjhmZiwgYSk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDg7IGkrKykge1xuICAgICAgICBjb25zdCB5ID0gMTcwICsgaSAqIDYyO1xuICAgICAgICBjb25zdCB4ID0gKCh0aGlzLndvcmxkVGltZSAqIDk1MCArIGkgKiAyMTApICUgKFdPUkxEX1dJRFRIICsgMjQwKSkgLSAxMjA7XG4gICAgICAgIHRoaXMuZnhHZnguYmVnaW5QYXRoKCk7XG4gICAgICAgIHRoaXMuZnhHZngubW92ZVRvKHgsIHkpO1xuICAgICAgICB0aGlzLmZ4R2Z4LmxpbmVUbyh4ICsgMTM1LCB5IC0gNik7XG4gICAgICAgIHRoaXMuZnhHZnguc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVsdGltYXRlIFwiVG9ybWVudGEgVHJvcGljYWxcIiBnb2xkZW4gc3Rvcm0gc3RyZWFrcyAmIGZhbGxpbmcgbWV0ZW9yIGJvbHRzXG4gICAgaWYgKHRoaXMudWx0aW1hdGVUaW1lciA+IDApIHtcbiAgICAgIGNvbnN0IGEgPSBNYXRoLm1pbigwLjgsIHRoaXMudWx0aW1hdGVUaW1lciAqIDAuNyk7XG4gICAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZSgzLjUsIDB4ZmZlNDZiLCBhICogMC43KTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNzsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHggPSAoKHRoaXMud29ybGRUaW1lICogMTEwMCArIGkgKiAyNDApICUgKFdPUkxEX1dJRFRIICsgMjgwKSkgLSAxNDA7XG4gICAgICAgIGNvbnN0IHkgPSA5MCArIGkgKiA3NDtcbiAgICAgICAgdGhpcy5meEdmeC5iZWdpblBhdGgoKTtcbiAgICAgICAgdGhpcy5meEdmeC5tb3ZlVG8oeCwgeSk7XG4gICAgICAgIHRoaXMuZnhHZngubGluZVRvKHggKyAxMTAsIHkgKyA2OCk7XG4gICAgICAgIHRoaXMuZnhHZnguc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLnN0b3JtQm9sdHMpIHtcbiAgICAgIGlmIChiLmRlbGF5ID4gMCkgY29udGludWU7XG4gICAgICAvLyBHbG93aW5nIG1ldGVvciBzdHJlYWsgdGFpbFxuICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoMTIsIDB4ZmY4YzFhLCAwLjQyKTtcbiAgICAgIHRoaXMuZnhHZnguYmVnaW5QYXRoKCk7XG4gICAgICB0aGlzLmZ4R2Z4Lm1vdmVUbyhiLngsIGIueSk7XG4gICAgICB0aGlzLmZ4R2Z4LmxpbmVUbyhiLnggLSBiLnZ4ICogMC4wODUsIGIueSAtIGIudnkgKiAwLjA4NSk7XG4gICAgICB0aGlzLmZ4R2Z4LnN0cm9rZVBhdGgoKTtcblxuICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoNSwgMHhmZmY1YTgsIDAuOTIpO1xuICAgICAgdGhpcy5meEdmeC5iZWdpblBhdGgoKTtcbiAgICAgIHRoaXMuZnhHZngubW92ZVRvKGIueCwgYi55KTtcbiAgICAgIHRoaXMuZnhHZngubGluZVRvKGIueCAtIGIudnggKiAwLjA2LCBiLnkgLSBiLnZ5ICogMC4wNik7XG4gICAgICB0aGlzLmZ4R2Z4LnN0cm9rZVBhdGgoKTtcblxuICAgICAgLy8gQ29yZSBnb2xkZW4gZmlyZWJhbGxcbiAgICAgIHRoaXMuZnhHZnguZmlsbFN0eWxlKDB4ZmY3YjAwLCAwLjU1KTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbENpcmNsZShiLngsIGIueSwgMjApO1xuICAgICAgdGhpcy5meEdmeC5maWxsU3R5bGUoMHhmZmUwNDcsIDAuOTUpO1xuICAgICAgdGhpcy5meEdmeC5maWxsQ2lyY2xlKGIueCwgYi55LCAxMik7XG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxTdHlsZSgweGZmZmZmZiwgMSk7XG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxDaXJjbGUoYi54LCBiLnksIDYpO1xuICAgIH1cblxuICAgIC8vIFBhcnRpY2xlc1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBhcnRpY2xlcykge1xuICAgICAgY29uc3QgdCA9IDEgLSBwLmxpZmUgLyBwLm1heExpZmU7XG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxTdHlsZShwLmNvbG9yLCBwLmFscGhhICogdCk7XG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxDaXJjbGUocC54LCBwLnksIHAuc2l6ZSAqICgwLjQgKyAwLjYgKiB0KSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Uml2ZXJFZmZlY3RzKCk6IHZvaWQge1xuICAgIHRoaXMucml2ZXJHZnguY2xlYXIoKTtcbiAgICBpZiAoIXRoaXMuYmdJbWFnZSkgcmV0dXJuO1xuXG4gICAgY29uc3QgYmdMZWZ0ID0gdGhpcy5iZ0ltYWdlLnggLSB0aGlzLmJnSW1hZ2UuZGlzcGxheVdpZHRoICogMC41O1xuICAgIGNvbnN0IGJnVG9wID0gdGhpcy5iZ0ltYWdlLnkgLSB0aGlzLmJnSW1hZ2UuZGlzcGxheUhlaWdodCAqIDAuNTtcbiAgICBjb25zdCBiZ1cgPSB0aGlzLmJnSW1hZ2UuZGlzcGxheVdpZHRoO1xuICAgIGNvbnN0IGJnSCA9IHRoaXMuYmdJbWFnZS5kaXNwbGF5SGVpZ2h0O1xuICAgIGNvbnN0IGlzUmFpbnkgPSB0aGlzLmN1cnJlbnRMZXZlbC53ZWF0aGVyID09PSAncmFpbnknO1xuICAgIGNvbnN0IGlzR29sZGVuID0gQm9vbGVhbih0aGlzLmN1cnJlbnRMZXZlbC5nb2xkZW5XYXZlKTtcbiAgICBjb25zdCB0ID0gdGhpcy53b3JsZFRpbWU7XG5cbiAgICAvLyBTdWJ0bGUgaG9yaXpvbnRhbCBzaGltbWVyIGJhbmRzIGFsb25nIHRoZSBkaXN0YW50IHJpdmVyJ3MgUy1jdXJ2ZSAoaW4gbm9ybWFsaXplZCBiZyBVVilcbiAgICBjb25zdCBzaGltbWVyczogQXJyYXk8eyB1OiBudW1iZXI7IHY6IG51bWJlcjsgbGVuOiBudW1iZXI7IHBoYXNlOiBudW1iZXI7IHNwZWVkOiBudW1iZXIgfT4gPSBbXG4gICAgICB7IHU6IDAuNTU4LCB2OiAwLjY1NCwgbGVuOiAwLjAxNSwgcGhhc2U6IDAuMiwgc3BlZWQ6IDAuNyB9LFxuICAgICAgeyB1OiAwLjU2MiwgdjogMC42NzIsIGxlbjogMC4wMTgsIHBoYXNlOiAxLjUsIHNwZWVkOiAwLjg1IH0sXG4gICAgICB7IHU6IDAuNTM4LCB2OiAwLjY4OCwgbGVuOiAwLjAyLCBwaGFzZTogMi44LCBzcGVlZDogMC43NSB9LFxuICAgICAgeyB1OiAwLjU2NiwgdjogMC43MDYsIGxlbjogMC4wMjUsIHBoYXNlOiAwLjksIHNwZWVkOiAwLjk1IH0sXG4gICAgICB7IHU6IDAuNTg0LCB2OiAwLjcyLCBsZW46IDAuMDI4LCBwaGFzZTogMy42LCBzcGVlZDogMC44IH0sXG4gICAgICB7IHU6IDAuNTYyLCB2OiAwLjczLCBsZW46IDAuMDI0LCBwaGFzZTogNC45LCBzcGVlZDogMC45IH0sXG4gICAgICB7IHU6IDAuNjA4LCB2OiAwLjczNiwgbGVuOiAwLjAyNiwgcGhhc2U6IDIuMSwgc3BlZWQ6IDAuNzggfSxcbiAgICBdO1xuXG4gICAgY29uc3Qgc2hpbW1lckNvbG9yID0gaXNHb2xkZW4gPyAweGZmZjBiOCA6IGlzUmFpbnkgPyAweGI0ZDNlMCA6IDB4ZTRmN2ZmO1xuICAgIGNvbnN0IHNoaW1tZXJNYXhBbHBoYSA9IGlzUmFpbnkgPyAwLjE0IDogaXNHb2xkZW4gPyAwLjI4IDogMC4yNDtcblxuICAgIGZvciAoY29uc3QgcyBvZiBzaGltbWVycykge1xuICAgICAgY29uc3Qgd2F2ZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHQgKiBzLnNwZWVkICogMS43ICsgcy5waGFzZSk7XG4gICAgICBjb25zdCBkcmlmdFUgPSBNYXRoLnNpbih0ICogcy5zcGVlZCAqIDAuNTUgKyBzLnBoYXNlKSAqIDAuMDA0O1xuICAgICAgY29uc3QgY3ggPSBiZ0xlZnQgKyAocy51ICsgZHJpZnRVKSAqIGJnVztcbiAgICAgIGNvbnN0IGN5ID0gYmdUb3AgKyBzLnYgKiBiZ0g7XG4gICAgICBjb25zdCBoYWxmTGVuID0gcy5sZW4gKiBiZ1cgKiAoMC42NSArIDAuMzUgKiB3YXZlKSAqIDAuNTtcbiAgICAgIGNvbnN0IGFscGhhID0gc2hpbW1lck1heEFscGhhICogKDAuMjUgKyAwLjc1ICogd2F2ZSk7XG4gICAgICB0aGlzLnJpdmVyR2Z4LmxpbmVTdHlsZShpc1JhaW55ID8gMS4yIDogMS42LCBzaGltbWVyQ29sb3IsIGFscGhhKTtcbiAgICAgIHRoaXMucml2ZXJHZnguYmVnaW5QYXRoKCk7XG4gICAgICB0aGlzLnJpdmVyR2Z4Lm1vdmVUbyhjeCAtIGhhbGZMZW4sIGN5KTtcbiAgICAgIHRoaXMucml2ZXJHZngubGluZVRvKGN4ICsgaGFsZkxlbiwgY3kpO1xuICAgICAgdGhpcy5yaXZlckdmeC5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gUmFpbnkgd2VhdGhlcjogc3VidGxlIGNvbmNlbnRyaWMgcmFpbmRyb3AgcmlwcGxlcyBvbiB0aGUgcml2ZXIgc3VyZmFjZVxuICAgIGlmIChpc1JhaW55KSB7XG4gICAgICBjb25zdCByaXBwbGVzOiBBcnJheTx7IHU6IG51bWJlcjsgdjogbnVtYmVyOyBwZXJpb2Q6IG51bWJlcjsgb2Zmc2V0OiBudW1iZXI7IHNjYWxlOiBudW1iZXIgfT4gPSBbXG4gICAgICAgIHsgdTogMC41NTUsIHY6IDAuNjY1LCBwZXJpb2Q6IDEuNSwgb2Zmc2V0OiAwLjAsIHNjYWxlOiAwLjY1IH0sXG4gICAgICAgIHsgdTogMC41MzUsIHY6IDAuNjkyLCBwZXJpb2Q6IDEuNywgb2Zmc2V0OiAwLjQ1LCBzY2FsZTogMC44IH0sXG4gICAgICAgIHsgdTogMC41NzYsIHY6IDAuNzE0LCBwZXJpb2Q6IDEuNCwgb2Zmc2V0OiAwLjg1LCBzY2FsZTogMC45NSB9LFxuICAgICAgICB7IHU6IDAuNjEyLCB2OiAwLjczMiwgcGVyaW9kOiAxLjYsIG9mZnNldDogMS4xNSwgc2NhbGU6IDEuMDUgfSxcbiAgICAgICAgeyB1OiAwLjU1OCwgdjogMC43MzYsIHBlcmlvZDogMS44LCBvZmZzZXQ6IDAuMjUsIHNjYWxlOiAxLjAgfSxcbiAgICAgIF07XG4gICAgICBjb25zdCByaXBwbGVDb2xvciA9IGlzR29sZGVuID8gMHhlZGQ4YTQgOiAweGM2ZTJlZTtcbiAgICAgIGZvciAoY29uc3QgciBvZiByaXBwbGVzKSB7XG4gICAgICAgIGNvbnN0IHByb2cgPSAoKHQgKyByLm9mZnNldCkgJSByLnBlcmlvZCkgLyByLnBlcmlvZDtcbiAgICAgICAgY29uc3QgcnggPSAoMi41ICsgcHJvZyAqIDExKSAqIHIuc2NhbGU7XG4gICAgICAgIGNvbnN0IHJ5ID0gcnggKiAwLjMyO1xuICAgICAgICBjb25zdCBhbHBoYSA9ICgxIC0gcHJvZykgKiAwLjI4O1xuICAgICAgICBpZiAoYWxwaGEgPD0gMC4wMikgY29udGludWU7XG4gICAgICAgIGNvbnN0IGN4ID0gYmdMZWZ0ICsgci51ICogYmdXO1xuICAgICAgICBjb25zdCBjeSA9IGJnVG9wICsgci52ICogYmdIO1xuICAgICAgICB0aGlzLnJpdmVyR2Z4LmxpbmVTdHlsZSgxLjEsIHJpcHBsZUNvbG9yLCBhbHBoYSk7XG4gICAgICAgIHRoaXMucml2ZXJHZnguc3Ryb2tlRWxsaXBzZShjeCwgY3ksIHJ4ICogMiwgcnkgKiAyKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdXZWF0aGVyKGVmZmVjdGl2ZVdpbmQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMud2VhdGhlckdmeC5jbGVhcigpO1xuICAgIGlmICh0aGlzLmN1cnJlbnRMZXZlbC53ZWF0aGVyICE9PSAncmFpbnknKSByZXR1cm47XG5cbiAgICBjb25zdCB3aW5kVnggPSBlZmZlY3RpdmVXaW5kICogNC41O1xuICAgIHRoaXMud2VhdGhlckdmeC5saW5lU3R5bGUoMiwgMHhjOWYwZmYsIDAuNDgpO1xuICAgIGZvciAoY29uc3QgciBvZiB0aGlzLnJhaW5Ecm9wcykge1xuICAgICAgY29uc3Qgc2xhbnRYID0gd2luZFZ4ICogKHIubGVuIC8gci5zcGVlZCk7XG4gICAgICB0aGlzLndlYXRoZXJHZnguYmVnaW5QYXRoKCk7XG4gICAgICB0aGlzLndlYXRoZXJHZngubW92ZVRvKHIueCwgci55KTtcbiAgICAgIHRoaXMud2VhdGhlckdmeC5saW5lVG8oci54ICsgc2xhbnRYLCByLnkgKyByLmxlbik7XG4gICAgICB0aGlzLndlYXRoZXJHZnguc3Ryb2tlUGF0aCgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBnZXRTdGF0ZVNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCBtYW5nb2VzVG90YWwgPSB0aGlzLm1hbmdvZXMubGVuZ3RoO1xuICAgIGNvbnN0IG1hbmdvZXNLbm9ja2VkID0gdGhpcy5tYW5nb2VzLmZpbHRlcigobSkgPT4gbS5zdGF0ZSAhPT0gJ2hhbmdpbmcnKS5sZW5ndGg7XG4gICAgY29uc3QgbWFuZ29lc1JlbWFpbmluZyA9IE1hdGgubWF4KDAsIG1hbmdvZXNUb3RhbCAtIG1hbmdvZXNLbm9ja2VkKTtcbiAgICBjb25zdCBuZXN0c1RvdGFsID0gdGhpcy5uZXN0cy5sZW5ndGg7XG4gICAgY29uc3QgbmVzdHNEZXN0cm95ZWQgPSB0aGlzLm5lc3RzLmZpbHRlcigobikgPT4gbi5kZXN0cm95ZWQpLmxlbmd0aDtcbiAgICBjb25zdCBuZXN0c1JlbWFpbmluZyA9IE1hdGgubWF4KDAsIG5lc3RzVG90YWwgLSBuZXN0c0Rlc3Ryb3llZCk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW5TdGF0ZSxcbiAgICAgIHNjb3JlOiBtYW5nb2VzS25vY2tlZCxcbiAgICAgIGxpdmVzOiB0aGlzLmxpdmVzLFxuICAgICAgbWF4TGl2ZXM6IE1BWF9MSVZFUyxcbiAgICAgIGxldmVsSWQ6IHRoaXMuY3VycmVudExldmVsLmlkLFxuICAgICAgbGV2ZWxOYW1lOiB0aGlzLmN1cnJlbnRMZXZlbC5uYW1lLFxuICAgICAgbWF4TGV2ZWxSZWFjaGVkOiBnZXRTYXZlKCkubWF4TGV2ZWxSZWFjaGVkLFxuICAgICAgd2VhdGhlcjogdGhpcy5jdXJyZW50TGV2ZWwud2VhdGhlcixcbiAgICAgIHdpbmRBY2NlbDogdGhpcy5jdXJyZW50TGV2ZWwud2VhdGhlciA9PT0gJ3N1bm55JyA/IDAgOiB0aGlzLmN1cnJlbnRMZXZlbC53aW5kQWNjZWwsXG4gICAgICBpc0dvbGRlbldhdmU6IEJvb2xlYW4odGhpcy5jdXJyZW50TGV2ZWwuZ29sZGVuV2F2ZSksXG4gICAgICBtYW5nb2VzS25vY2tlZCxcbiAgICAgIG1hbmdvZXNSZW1haW5pbmcsXG4gICAgICBtYW5nb2VzVG90YWwsXG4gICAgICBuZXN0c0Rlc3Ryb3llZCxcbiAgICAgIG5lc3RzUmVtYWluaW5nLFxuICAgICAgbmVzdHNUb3RhbCxcbiAgICAgIHJ1bk1hbmdvZXNLbm9ja2VkOiB0aGlzLnJ1bk1hbmdvZXNLbm9ja2VkLFxuICAgICAgcnVuTmVzdHNEZXN0cm95ZWQ6IHRoaXMucnVuTmVzdHNEZXN0cm95ZWQsXG4gICAgICBhY3RpdmVXYXNwczogdGhpcy53YXNwcy5sZW5ndGgsXG4gICAgICBzdG9uZXNSZW1haW5pbmc6IHRoaXMuc3RvbmVzUmVtYWluaW5nLFxuICAgICAgcG93ZXJVcHM6IHsgLi4udGhpcy5wb3dlclVwcyB9LFxuICAgICAgZXhwbG9zaXZlQXJtZWQ6IHRoaXMuZXhwbG9zaXZlQXJtZWQsXG4gICAgICBzbW9rZUFjdGl2ZTogdGhpcy5zbW9rZVRpbWVyID4gMCxcbiAgICAgIHNtb2tlUmVtYWluaW5nOiBNYXRoLmNlaWwodGhpcy5zbW9rZVRpbWVyKSxcbiAgICAgIHdpbmRHdXN0QWN0aXZlOiB0aGlzLndpbmRHdXN0VGltZXIgPiAwLFxuICAgICAgdWx0aW1hdGVBY3RpdmU6IHRoaXMudWx0aW1hdGVUaW1lciA+IDAgfHwgdGhpcy5zdG9ybUJvbHRzLmxlbmd0aCA+IDAsXG4gICAgICBwb3J0cmFpdFN0YXRlOiB0aGlzLmdldFBvcnRyYWl0U3RhdGUoKSxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICB4OiBQTEFZRVJfWCxcbiAgICAgICAgeTogR1JPVU5EX1ksXG4gICAgICAgIHN0YXRlOiB0aGlzLnBsYXllclN0YXRlLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIGdldE5lc3RQb3NpdGlvbnMoKTogQXJyYXk8eyB4OiBudW1iZXI7IHk6IG51bWJlcjsgc2hpZWxkZWQ6IGJvb2xlYW4gfT4ge1xuICAgIHJldHVybiB0aGlzLm5lc3RzXG4gICAgICAuZmlsdGVyKChuKSA9PiAhbi5kZXN0cm95ZWQpXG4gICAgICAubWFwKChuKSA9PiAoeyB4OiBuLngsIHk6IG4ueSwgc2hpZWxkZWQ6IG4uc2hpZWxkZWQgfSkpO1xuICB9XG5cbiAgcHVibGljIGdldE1hbmdvUG9zaXRpb25zKCk6IEFycmF5PHtcbiAgICB4OiBudW1iZXI7XG4gICAgeTogbnVtYmVyO1xuICAgIGdvbGRlbjogYm9vbGVhbjtcbiAgICBoZWFsaW5nOiBib29sZWFuO1xuICAgIGlyb246IGJvb2xlYW47XG4gICAgc3RhdGU6IHN0cmluZztcbiAgfT4ge1xuICAgIHJldHVybiB0aGlzLm1hbmdvZXMubWFwKChtKSA9PiAoe1xuICAgICAgeDogbS54LFxuICAgICAgeTogbS55LFxuICAgICAgZ29sZGVuOiBtLmdvbGRlbixcbiAgICAgIGhlYWxpbmc6IG0uaGVhbGluZyxcbiAgICAgIGlyb246IG0uaXJvbixcbiAgICAgIHN0YXRlOiBtLnN0YXRlLFxuICAgIH0pKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRMaXZlcyhsaXZlczogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5saXZlcyA9IE1hdGgubWF4KDEsIE1hdGgubWluKE1BWF9MSVZFUywgTWF0aC5mbG9vcihsaXZlcykpKTtcbiAgICB2b2lkIHNldEN1cnJlbnRSdW5Qcm9ncmVzcyhcbiAgICAgIHRoaXMuY3VycmVudExldmVsLmlkLFxuICAgICAgdGhpcy5saXZlcyxcbiAgICAgIHRoaXMucnVuTWFuZ29lc0tub2NrZWQsXG4gICAgICB0aGlzLnJ1bk5lc3RzRGVzdHJveWVkLFxuICAgICk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRQYXVzZWQocGF1c2VkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSBwYXVzZWQ7XG4gIH1cblxuICBwcml2YXRlIGVtaXRTdGF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmNhbGxiYWNrcz8ub25TdGF0ZUNoYW5nZSh0aGlzLmN1cnJlbnRMZXZlbCwgdGhpcy5nZXRTdGF0ZVNuYXBzaG90KCkpO1xuICB9XG59XG4iLCAiZXhwb3J0IGNvbnN0IE1BWF9MSVZFUyA9IDM7XG5cbmV4cG9ydCB0eXBlIFdlYXRoZXJUeXBlID0gJ3N1bm55JyB8ICdyYWlueSc7XG5cbmV4cG9ydCB0eXBlIFNjcmVlblN0YXRlID0gJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3Zlcic7XG5cbmV4cG9ydCB0eXBlIFBvd2VyVXBUeXBlID0gJ2V4cGxvc2l2ZScgfCAnd2luZCcgfCAnc21va2UnIHwgJ3VsdGltYXRlJztcblxuZXhwb3J0IHR5cGUgTG9zc1JlYXNvbiA9ICdvdXRfb2Zfc3RvbmVzJyB8ICd3YXNwX3N0aW5nJztcblxuZXhwb3J0IHR5cGUgUG9ydHJhaXRTdGF0ZSA9ICdub3JtYWwnIHwgJ3N0dW5nJyB8ICd2aWN0b3J5JztcblxuZXhwb3J0IGludGVyZmFjZSBUcmVlU3BlYyB7XG4gIHg6IG51bWJlcjtcbiAgc2NhbGU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBNYW5nb1NwZWMge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgZ29sZGVuPzogYm9vbGVhbjtcbiAgaGVhbGluZz86IGJvb2xlYW47XG4gIGlyb24/OiBib29sZWFuO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIE5lc3RTcGVjIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHNoaWVsZGVkPzogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBMZXZlbENvbmZpZyB7XG4gIGlkOiBudW1iZXI7XG4gIG5hbWU6IHN0cmluZztcbiAgc3VidGl0bGU6IHN0cmluZztcbiAgd2VhdGhlcjogV2VhdGhlclR5cGU7XG4gIHdpbmRBY2NlbDogbnVtYmVyOyAvLyBob3Jpem9udGFsIHB4L3NeMiBhY2NlbGVyYXRpb25cbiAgc3RvbmVzOiBudW1iZXI7XG4gIGdvbGRlbldhdmU/OiBib29sZWFuO1xuICBwb3dlclVwczogUmVjb3JkPFBvd2VyVXBUeXBlLCBudW1iZXI+O1xuICB0cmVlczogVHJlZVNwZWNbXTtcbiAgbWFuZ29lczogTWFuZ29TcGVjW107XG4gIG5lc3RzOiBOZXN0U3BlY1tdO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFJhbmtpbmdFbnRyeSB7XG4gIGlkOiBzdHJpbmc7XG4gIG5hbWU6IHN0cmluZztcbiAgbWFuZ29lczogbnVtYmVyO1xuICBuZXN0czogbnVtYmVyO1xuICBsZXZlbDogbnVtYmVyO1xuICBjcmVhdGVkQXQ6IG51bWJlcjtcbiAgaXNTZWVkPzogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBTYXZlRGF0YSB7XG4gIHNjaGVtYVZlcnNpb246IG51bWJlcjtcbiAgbWF4TGV2ZWxSZWFjaGVkOiBudW1iZXI7XG4gIG1heExldmVsQ2xlYXJlZDogbnVtYmVyO1xuICBiZXN0U2NvcmU6IG51bWJlcjtcbiAgYmVzdFJ1blNjb3JlOiBudW1iZXI7XG4gIHRvdGFsU3RhcnM6IG51bWJlcjtcbiAgY3VycmVudFJ1bkxldmVsOiBudW1iZXI7XG4gIGN1cnJlbnRSdW5TY29yZTogbnVtYmVyO1xuICBjdXJyZW50UnVuTGl2ZXM6IG51bWJlcjtcbiAgY3VycmVudFJ1bk1hbmdvZXM6IG51bWJlcjtcbiAgY3VycmVudFJ1bk5lc3RzOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgTGV2ZWxSZXN1bHQge1xuICB3b246IGJvb2xlYW47XG4gIGxvc3NSZWFzb24/OiBMb3NzUmVhc29uO1xuICBpc0dhbWVPdmVyOiBib29sZWFuO1xuICBsaXZlc1JlbWFpbmluZzogbnVtYmVyO1xuICBtYXhMaXZlczogbnVtYmVyO1xuICBsZXZlbElkOiBudW1iZXI7XG4gIGxldmVsTmFtZTogc3RyaW5nO1xuICBzdGFyczogbnVtYmVyO1xuICBtYW5nb2VzS25vY2tlZDogbnVtYmVyO1xuICBtYW5nb2VzVG90YWw6IG51bWJlcjtcbiAgbWFuZ29lc1JlbWFpbmluZzogbnVtYmVyO1xuICBuZXN0c0Rlc3Ryb3llZDogbnVtYmVyO1xuICBuZXN0c1RvdGFsOiBudW1iZXI7XG4gIHRvdGFsUnVuTWFuZ29lczogbnVtYmVyO1xuICB0b3RhbFJ1bk5lc3RzOiBudW1iZXI7XG4gIHN0b25lc1JlbWFpbmluZzogbnVtYmVyO1xuICBtYXhMZXZlbFJlYWNoZWQ6IG51bWJlcjtcbiAgaXNOZXdSZWNvcmQ6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZVN0YXRlU25hcHNob3Qge1xuICBzY3JlZW46IFNjcmVlblN0YXRlO1xuICBzY29yZTogbnVtYmVyO1xuICBsaXZlczogbnVtYmVyO1xuICBtYXhMaXZlczogbnVtYmVyO1xuICBsZXZlbElkOiBudW1iZXI7XG4gIGxldmVsTmFtZTogc3RyaW5nO1xuICBtYXhMZXZlbFJlYWNoZWQ6IG51bWJlcjtcbiAgd2VhdGhlcjogV2VhdGhlclR5cGU7XG4gIHdpbmRBY2NlbDogbnVtYmVyO1xuICBpc0dvbGRlbldhdmU6IGJvb2xlYW47XG4gIG1hbmdvZXNLbm9ja2VkOiBudW1iZXI7XG4gIG1hbmdvZXNSZW1haW5pbmc6IG51bWJlcjtcbiAgbWFuZ29lc1RvdGFsOiBudW1iZXI7XG4gIG5lc3RzRGVzdHJveWVkOiBudW1iZXI7XG4gIG5lc3RzUmVtYWluaW5nOiBudW1iZXI7XG4gIG5lc3RzVG90YWw6IG51bWJlcjtcbiAgcnVuTWFuZ29lc0tub2NrZWQ6IG51bWJlcjtcbiAgcnVuTmVzdHNEZXN0cm95ZWQ6IG51bWJlcjtcbiAgYWN0aXZlV2FzcHM6IG51bWJlcjtcbiAgc3RvbmVzUmVtYWluaW5nOiBudW1iZXI7XG4gIHBvd2VyVXBzOiBSZWNvcmQ8UG93ZXJVcFR5cGUsIG51bWJlcj47XG4gIGV4cGxvc2l2ZUFybWVkOiBib29sZWFuO1xuICBzbW9rZUFjdGl2ZTogYm9vbGVhbjtcbiAgc21va2VSZW1haW5pbmc6IG51bWJlcjtcbiAgd2luZEd1c3RBY3RpdmU6IGJvb2xlYW47XG4gIHVsdGltYXRlQWN0aXZlOiBib29sZWFuO1xuICBwb3J0cmFpdFN0YXRlOiBQb3J0cmFpdFN0YXRlO1xuICBwbGF5ZXI6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHN0YXRlOiBzdHJpbmcgfTtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBHYW1lSGFuZGxlIHtcbiAgc3RhdGU6IEdhbWVTdGF0ZVNuYXBzaG90O1xuICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZDtcbiAgcGF1c2UoKTogdm9pZDtcbiAgcmVzdW1lKCk6IHZvaWQ7XG4gIHN0YXJ0TGV2ZWwobGV2ZWxJZDogbnVtYmVyKTogdm9pZDtcbiAgZmlyZVNob3Qodng6IG51bWJlciwgdnk6IG51bWJlcik6IGJvb2xlYW47XG4gIHVzZVBvd2VyVXAodHlwZTogUG93ZXJVcFR5cGUpOiBib29sZWFuO1xuICBnZXROZXN0UG9zaXRpb25zKCk6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHNoaWVsZGVkOiBib29sZWFuIH0+O1xuICBnZXRNYW5nb1Bvc2l0aW9ucygpOiBBcnJheTx7XG4gICAgeDogbnVtYmVyO1xuICAgIHk6IG51bWJlcjtcbiAgICBnb2xkZW46IGJvb2xlYW47XG4gICAgaGVhbGluZzogYm9vbGVhbjtcbiAgICBpcm9uOiBib29sZWFuO1xuICAgIHN0YXRlOiBzdHJpbmc7XG4gIH0+O1xuICBzZXRMaXZlcyhsaXZlczogbnVtYmVyKTogdm9pZDtcbiAgZ2V0Vmlld3BvcnQoKToge1xuICAgIHJvdGF0ZWQ6IGJvb2xlYW47XG4gICAgZHByOiBudW1iZXI7XG4gICAgbG9naWNhbFdpZHRoOiBudW1iZXI7XG4gICAgbG9naWNhbEhlaWdodDogbnVtYmVyO1xuICAgIHJlbmRlcldpZHRoOiBudW1iZXI7XG4gICAgcmVuZGVySGVpZ2h0OiBudW1iZXI7XG4gICAgcGh5c2ljYWxXaWR0aDogbnVtYmVyO1xuICAgIHBoeXNpY2FsSGVpZ2h0OiBudW1iZXI7XG4gIH07XG59XG5cbmRlY2xhcmUgZ2xvYmFsIHtcbiAgaW50ZXJmYWNlIFdpbmRvdyB7XG4gICAgZ2FtZT86IEdhbWVIYW5kbGU7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBNQVhfTElWRVMsIHR5cGUgTGV2ZWxDb25maWcsIHR5cGUgTWFuZ29TcGVjLCB0eXBlIE5lc3RTcGVjLCB0eXBlIFBvd2VyVXBUeXBlLCB0eXBlIFRyZWVTcGVjLCB0eXBlIFdlYXRoZXJUeXBlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBXT1JMRF9XSURUSCA9IDE0NDA7XG5leHBvcnQgY29uc3QgV09STERfSEVJR0hUID0gODQwO1xuZXhwb3J0IGNvbnN0IEdST1VORF9ZID0gNzQ4O1xuZXhwb3J0IGNvbnN0IFBMQVlFUl9YID0gMzQ1O1xuZXhwb3J0IGNvbnN0IFRIUk9XX09SSUdJTl9YID0gMzcyO1xuZXhwb3J0IGNvbnN0IFRIUk9XX09SSUdJTl9ZID0gNjQyO1xuXG5jb25zdCBUUkVFX0JBU0VfWSA9IEdST1VORF9ZICsgMTA7IC8vIDc1OFxuY29uc3QgVFJFRV9PUklHSU5fWV9QWCA9IDEwMjQgKiAwLjk2OyAvLyA5ODMuMDRcblxuZnVuY3Rpb24gcmFuZFJhbmdlKG1pbjogbnVtYmVyLCBtYXg6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBtaW4gKyBNYXRoLnJhbmRvbSgpICogKG1heCAtIG1pbik7XG59XG5cbmZ1bmN0aW9uIHJhbmRJbnQobWluOiBudW1iZXIsIG1heDogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGguZmxvb3IocmFuZFJhbmdlKG1pbiwgbWF4ICsgMSkpO1xufVxuXG5mdW5jdGlvbiBwaWNrUmFuZG9tPFQ+KGl0ZW1zOiBUW10pOiBUIHtcbiAgcmV0dXJuIGl0ZW1zW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIGl0ZW1zLmxlbmd0aCldO1xufVxuXG5mdW5jdGlvbiBjbGFtcCh2YWw6IG51bWJlciwgbWluOiBudW1iZXIsIG1heDogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgubWF4KG1pbiwgTWF0aC5taW4obWF4LCB2YWwpKTtcbn1cblxuLyoqXG4gKiBHZW5lcmF0ZXMgdGFsbCwgdGhpY2stdHJ1bmsgbWFuZ28gdHJlZXMgd2l0aCBjbGVhbiBzZXBhcmF0aW9uIGFuZCB2YXJpZWQgaGVpZ2h0cyxcbiAqIHBvc2l0aW9uZWQgb24gdGhlIGdyYXNzeSBtZWFkb3cgdG8gdGhlIHJpZ2h0IG9mIHRoZSBkaXJ0IHJvYWQuXG4gKi9cbmZ1bmN0aW9uIGdlbmVyYXRlVHJlZXMobGV2ZWxJZDogbnVtYmVyKTogVHJlZVNwZWNbXSB7XG4gIGxldCB0cmVlQ291bnQgPSAyO1xuICBpZiAobGV2ZWxJZCA8PSAyKSB7XG4gICAgdHJlZUNvdW50ID0gMjtcbiAgfSBlbHNlIGlmIChsZXZlbElkID09PSAzKSB7XG4gICAgdHJlZUNvdW50ID0gTWF0aC5yYW5kb20oKSA8IDAuNSA/IDIgOiAzO1xuICB9IGVsc2UgaWYgKGxldmVsSWQgPD0gNikge1xuICAgIHRyZWVDb3VudCA9IDM7XG4gIH0gZWxzZSB7XG4gICAgdHJlZUNvdW50ID0gTWF0aC5yYW5kb20oKSA8IDAuNjUgPyAzIDogNDtcbiAgfVxuXG4gIGNvbnN0IHRyZWVzOiBUcmVlU3BlY1tdID0gW107XG5cbiAgaWYgKHRyZWVDb3VudCA9PT0gMikge1xuICAgIGNvbnN0IHgxID0gTWF0aC5yb3VuZChyYW5kUmFuZ2UoNzgwLCA4NjUpKTtcbiAgICBjb25zdCB4MiA9IE1hdGgucm91bmQocmFuZFJhbmdlKE1hdGgubWF4KHgxICsgMjk1LCAxMTE1KSwgMTI1NSkpO1xuICAgIHRyZWVzLnB1c2goXG4gICAgICB7IHg6IHgxLCBzY2FsZTogTnVtYmVyKHJhbmRSYW5nZSgwLjg4LCAwLjk2KS50b0ZpeGVkKDIpKSB9LFxuICAgICAgeyB4OiB4Miwgc2NhbGU6IE51bWJlcihyYW5kUmFuZ2UoMC45LCAwLjk4KS50b0ZpeGVkKDIpKSB9LFxuICAgICk7XG4gIH0gZWxzZSBpZiAodHJlZUNvdW50ID09PSAzKSB7XG4gICAgY29uc3QgbGFuZXMgPSBbXG4gICAgICB7IG1pbjogNzU1LCBtYXg6IDgwNSB9LFxuICAgICAgeyBtaW46IDk5MCwgbWF4OiAxMDQ1IH0sXG4gICAgICB7IG1pbjogMTIyMCwgbWF4OiAxMjc1IH0sXG4gICAgXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgY29uc3QgbGFuZSA9IGxhbmVzW2ldO1xuICAgICAgY29uc3QgcHJldlggPSBpID4gMCA/IHRyZWVzW2kgLSAxXS54IDogMDtcbiAgICAgIGNvbnN0IHggPSBNYXRoLnJvdW5kKGNsYW1wKHJhbmRSYW5nZShsYW5lLm1pbiwgbGFuZS5tYXgpLCBwcmV2WCArIDIyMCwgbGFuZS5tYXgpKTtcbiAgICAgIGNvbnN0IG1pblNjYWxlID0gaSA9PT0gMCA/IDAuODQgOiAwLjg2O1xuICAgICAgY29uc3QgbWF4U2NhbGUgPSBpID09PSAyID8gMC45NyA6IDAuOTU7XG4gICAgICB0cmVlcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgc2NhbGU6IE51bWJlcihyYW5kUmFuZ2UobWluU2NhbGUsIG1heFNjYWxlKS50b0ZpeGVkKDIpKSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBjb25zdCBsYW5lcyA9IFtcbiAgICAgIHsgbWluOiA3MzUsIG1heDogNzcwIH0sXG4gICAgICB7IG1pbjogOTEwLCBtYXg6IDk0NSB9LFxuICAgICAgeyBtaW46IDEwODUsIG1heDogMTEyMCB9LFxuICAgICAgeyBtaW46IDEyNTUsIG1heDogMTI5MCB9LFxuICAgIF07XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0OyBpKyspIHtcbiAgICAgIGNvbnN0IGxhbmUgPSBsYW5lc1tpXTtcbiAgICAgIGNvbnN0IHByZXZYID0gaSA+IDAgPyB0cmVlc1tpIC0gMV0ueCA6IDA7XG4gICAgICBjb25zdCB4ID0gTWF0aC5yb3VuZChjbGFtcChyYW5kUmFuZ2UobGFuZS5taW4sIGxhbmUubWF4KSwgcHJldlggKyAxNzAsIGxhbmUubWF4KSk7XG4gICAgICB0cmVlcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgc2NhbGU6IE51bWJlcihyYW5kUmFuZ2UoMC44LCAwLjg5KS50b0ZpeGVkKDIpKSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cmVlcztcbn1cblxuLyoqXG4gKiBTYW1wbGVzIGEgcG9pbnQgaW5zaWRlIGEgdHJlZSdzIGxlYWZ5IGNhbm9weSBiYXNlZCBvbiBtYW5nb190cmVlLnBuZydzIHJlYWwgYWxwaGEgc2lsaG91ZXR0ZS5cbiAqL1xuZnVuY3Rpb24gc2FtcGxlQ2Fub3B5UG9pbnQodHJlZTogVHJlZVNwZWMpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICBjb25zdCB2ID0gTWF0aC5yYW5kb20oKTsgLy8gMCA9IHVwcGVyIGNhbm9weSwgMSA9IGxvd2VyIGNhbm9weVxuICBjb25zdCBpeSA9IDI1MCArIHYgKiAyMTA7IC8vIGltYWdlIFkgd2l0aGluIGx1c2ggZm9saWFnZSBbMjUwLi40NjBdXG4gIGNvbnN0IG1heEhhbGZXaWR0aFB4ID0gMTQ1ICsgTWF0aC5zaW4odiAqIE1hdGguUEkgKiAwLjg1KSAqIDEwNTtcbiAgY29uc3QgdSA9IHJhbmRSYW5nZSgtMC44NiwgMC44Nik7XG5cbiAgY29uc3Qgd3ggPSBjbGFtcCh0cmVlLnggKyB1ICogbWF4SGFsZldpZHRoUHggKiB0cmVlLnNjYWxlLCA1ODAsIDEzNjUpO1xuICBjb25zdCB3eSA9IGNsYW1wKFRSRUVfQkFTRV9ZICsgKGl5IC0gVFJFRV9PUklHSU5fWV9QWCkgKiB0cmVlLnNjYWxlLCAxMTIsIDM1Mik7XG4gIHJldHVybiB7IHg6IE1hdGgucm91bmQod3gpLCB5OiBNYXRoLnJvdW5kKHd5KSB9O1xufVxuXG4vKipcbiAqIFNhbXBsZXMgYSBicmFuY2gtaGFuZ2luZyBwb3NpdGlvbiBmb3IgYSB3YXNwIG5lc3Qgb24vdW5kZXIgYSB0cmVlIGNhbm9weS5cbiAqL1xuZnVuY3Rpb24gc2FtcGxlTmVzdFBvaW50KHRyZWU6IFRyZWVTcGVjLCBsZXZlbElkOiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAvLyBIaWdoZXIgbGV2ZWxzIG9jY2FzaW9uYWxseSBwbGFjZSBuZXN0cyBzbGlnaHRseSBoaWdoZXIgd2l0aGluIHRoZSBsb3dlciBmb2xpYWdlXG4gIGNvbnN0IG1pbkl5ID0gbGV2ZWxJZCA+PSA1ID8gNDcwIDogNTEwO1xuICBjb25zdCBpeSA9IHJhbmRSYW5nZShtaW5JeSwgNTc1KTtcbiAgY29uc3QgaGFsZldpZHRoUHggPSAxODU7XG4gIGNvbnN0IHUgPSByYW5kUmFuZ2UoLTAuNjgsIDAuNjgpO1xuXG4gIGNvbnN0IHd4ID0gY2xhbXAodHJlZS54ICsgdSAqIGhhbGZXaWR0aFB4ICogdHJlZS5zY2FsZSwgNjEwLCAxMzQ1KTtcbiAgY29uc3Qgd3kgPSBjbGFtcChUUkVFX0JBU0VfWSArIChpeSAtIFRSRUVfT1JJR0lOX1lfUFgpICogdHJlZS5zY2FsZSwgMjQ1LCA0MzUpO1xuICByZXR1cm4geyB4OiBNYXRoLnJvdW5kKHd4KSwgeTogTWF0aC5yb3VuZCh3eSkgfTtcbn1cblxuZnVuY3Rpb24gZ2VuZXJhdGVNYW5nb2VzKFxuICB0cmVlczogVHJlZVNwZWNbXSxcbiAgbGV2ZWxJZDogbnVtYmVyLFxuICBnb2xkZW5XYXZlOiBib29sZWFuLFxuICBjdXJyZW50TGl2ZXM6IG51bWJlcixcbik6IE1hbmdvU3BlY1tdIHtcbiAgbGV0IHRhcmdldENvdW50OiBudW1iZXI7XG4gIGlmIChsZXZlbElkID09PSAxKSB7XG4gICAgdGFyZ2V0Q291bnQgPSA0O1xuICB9IGVsc2UgaWYgKGxldmVsSWQgPT09IDIpIHtcbiAgICB0YXJnZXRDb3VudCA9IDU7XG4gIH0gZWxzZSBpZiAobGV2ZWxJZCA9PT0gMykge1xuICAgIHRhcmdldENvdW50ID0gNjtcbiAgfSBlbHNlIHtcbiAgICB0YXJnZXRDb3VudCA9IE1hdGgubWluKDEyLCA0ICsgTWF0aC5mbG9vcihsZXZlbElkICogMC42NSkgKyAoTWF0aC5yYW5kb20oKSA8IDAuMzUgPyAxIDogMCkpO1xuICB9XG5cbiAgLy8gRGlzdHJpYnV0ZSBtYW5nb2VzIGFjcm9zcyBhbGwgdHJlZXMgc28gZXZlcnkgdHJlZSBob2xkcyBmcnVpdFxuICBjb25zdCBwZXJUcmVlOiBudW1iZXJbXSA9IHRyZWVzLm1hcCgoKSA9PiAxKTtcbiAgbGV0IHJlbWFpbmluZyA9IE1hdGgubWF4KDAsIHRhcmdldENvdW50IC0gdHJlZXMubGVuZ3RoKTtcbiAgd2hpbGUgKHJlbWFpbmluZyA+IDApIHtcbiAgICBjb25zdCBpZHggPSByYW5kSW50KDAsIHRyZWVzLmxlbmd0aCAtIDEpO1xuICAgIGlmIChwZXJUcmVlW2lkeF0gPCA0KSB7XG4gICAgICBwZXJUcmVlW2lkeF0gKz0gMTtcbiAgICAgIHJlbWFpbmluZyAtPSAxO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBGYWxsYmFjayBpZiBhbGwgdHJlZXMgaGl0IDRcbiAgICAgIHBlclRyZWVbaWR4XSArPSAxO1xuICAgICAgcmVtYWluaW5nIC09IDE7XG4gICAgfVxuICB9XG5cbiAgY29uc3QgbWFuZ29lczogTWFuZ29TcGVjW10gPSBbXTtcblxuICBmb3IgKGxldCB0SWR4ID0gMDsgdElkeCA8IHRyZWVzLmxlbmd0aDsgdElkeCsrKSB7XG4gICAgY29uc3QgdHJlZSA9IHRyZWVzW3RJZHhdO1xuICAgIGNvbnN0IGNvdW50ID0gcGVyVHJlZVt0SWR4XTtcbiAgICBmb3IgKGxldCBtID0gMDsgbSA8IGNvdW50OyBtKyspIHtcbiAgICAgIGxldCBwbGFjZWQ6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB8IG51bGwgPSBudWxsO1xuICAgICAgZm9yIChsZXQgYXR0ZW1wdCA9IDA7IGF0dGVtcHQgPCA0NTsgYXR0ZW1wdCsrKSB7XG4gICAgICAgIGNvbnN0IG1pbkRpc3QgPSBhdHRlbXB0IDwgMjUgPyA3NiA6IDU4O1xuICAgICAgICBjb25zdCBwdCA9IHNhbXBsZUNhbm9weVBvaW50KHRyZWUpO1xuICAgICAgICBjb25zdCBvdmVybGFwcyA9IG1hbmdvZXMuc29tZSgob3RoZXIpID0+IE1hdGguaHlwb3Qob3RoZXIueCAtIHB0LngsIG90aGVyLnkgLSBwdC55KSA8IG1pbkRpc3QpO1xuICAgICAgICBpZiAoIW92ZXJsYXBzKSB7XG4gICAgICAgICAgcGxhY2VkID0gcHQ7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGlmICghcGxhY2VkKSB7XG4gICAgICAgIHBsYWNlZCA9IHNhbXBsZUNhbm9weVBvaW50KHRyZWUpO1xuICAgICAgfVxuICAgICAgbWFuZ29lcy5wdXNoKHsgeDogcGxhY2VkLngsIHk6IHBsYWNlZC55IH0pO1xuICAgIH1cbiAgfVxuXG4gIC8vIEFzc2lnbiBnb2xkZW4gbWFuZ29lcyBmb3IgYm9udXMgcG9pbnRzXG4gIGlmIChnb2xkZW5XYXZlKSB7XG4gICAgY29uc3QgZ29sZGVuVGFyZ2V0ID0gTWF0aC5tYXgoMywgTWF0aC5jZWlsKG1hbmdvZXMubGVuZ3RoICogMC41KSk7XG4gICAgY29uc3QgaW5kaWNlcyA9IG1hbmdvZXMubWFwKChfLCBpKSA9PiBpKS5zb3J0KCgpID0+IE1hdGgucmFuZG9tKCkgLSAwLjUpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgTWF0aC5taW4oZ29sZGVuVGFyZ2V0LCBpbmRpY2VzLmxlbmd0aCk7IGkrKykge1xuICAgICAgbWFuZ29lc1tpbmRpY2VzW2ldXS5nb2xkZW4gPSB0cnVlO1xuICAgIH1cbiAgfSBlbHNlIGlmIChsZXZlbElkID49IDMpIHtcbiAgICBjb25zdCBnb2xkZW5DaGFuY2UgPSBNYXRoLm1pbigwLjY1LCAwLjMgKyAobGV2ZWxJZCAtIDMpICogMC4wNSk7XG4gICAgaWYgKE1hdGgucmFuZG9tKCkgPCBnb2xkZW5DaGFuY2UpIHtcbiAgICAgIGNvbnN0IGdvbGRlbkNvdW50ID0gbGV2ZWxJZCA+PSA4ICYmIE1hdGgucmFuZG9tKCkgPCAwLjQgPyAyIDogMTtcbiAgICAgIGNvbnN0IGluZGljZXMgPSBtYW5nb2VzLm1hcCgoXywgaSkgPT4gaSkuc29ydCgoKSA9PiBNYXRoLnJhbmRvbSgpIC0gMC41KTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgTWF0aC5taW4oZ29sZGVuQ291bnQsIGluZGljZXMubGVuZ3RoKTsgaSsrKSB7XG4gICAgICAgIG1hbmdvZXNbaW5kaWNlc1tpXV0uZ29sZGVuID0gdHJ1ZTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyBBc3NpZ24gaXJvbiBtYW5nb2VzIChcIm1hbmdvcyBkZSBoaWVycm9cIikgc3RhcnRpbmcgZnJvbSBsZXZlbCAzMDpcbiAgLy8gSW1tdW5lIHRvIGV4cGxvc2l2ZSBibGFzdHMsIHdpbmQgZ3VzdHMsIGFuZCBUb3JtZW50YSBUcm9waWNhbDsgcmVxdWlyZSBhIGRpcmVjdCBzdG9uZSBoaXQuXG4gIGlmIChsZXZlbElkID49IDMwICYmIG1hbmdvZXMubGVuZ3RoID4gMCkge1xuICAgIGNvbnN0IG1heElyb24gPSBNYXRoLm1pbig0LCBNYXRoLm1heCgxLCBNYXRoLmZsb29yKG1hbmdvZXMubGVuZ3RoICogMC40KSkpO1xuICAgIGxldCBpcm9uQ291bnQ6IG51bWJlcjtcbiAgICBpZiAobGV2ZWxJZCA8IDM1KSB7XG4gICAgICBpcm9uQ291bnQgPSBNYXRoLnJhbmRvbSgpIDwgMC40NSA/IDIgOiAxO1xuICAgIH0gZWxzZSBpZiAobGV2ZWxJZCA8IDQ1KSB7XG4gICAgICBpcm9uQ291bnQgPSBNYXRoLnJhbmRvbSgpIDwgMC41ID8gMyA6IDI7XG4gICAgfSBlbHNlIHtcbiAgICAgIGlyb25Db3VudCA9IHJhbmRJbnQoMiwgNCk7XG4gICAgfVxuICAgIGlyb25Db3VudCA9IE1hdGgubWluKG1heElyb24sIE1hdGgubWF4KDEsIGlyb25Db3VudCkpO1xuICAgIGNvbnN0IG5vbkdvbGRlbiA9IG1hbmdvZXMuZmlsdGVyKChtKSA9PiAhbS5nb2xkZW4pO1xuICAgIGNvbnN0IGlyb25Qb29sID0gWy4uLm5vbkdvbGRlbiwgLi4ubWFuZ29lcy5maWx0ZXIoKG0pID0+IG0uZ29sZGVuKV0uc29ydChcbiAgICAgICgpID0+IE1hdGgucmFuZG9tKCkgLSAwLjUsXG4gICAgKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IE1hdGgubWluKGlyb25Db3VudCwgaXJvblBvb2wubGVuZ3RoKTsgaSsrKSB7XG4gICAgICBpcm9uUG9vbFtpXS5pcm9uID0gdHJ1ZTtcbiAgICAgIGlyb25Qb29sW2ldLmdvbGRlbiA9IGZhbHNlO1xuICAgICAgaXJvblBvb2xbaV0uaGVhbGluZyA9IGZhbHNlO1xuICAgIH1cbiAgfVxuXG4gIC8vIEFzc2lnbiBhIGhlYWxpbmcgbWFuZ28gKFwibWFuZ28gZGUgdmlkYVwiKSBzdGFydGluZyBmcm9tIGxldmVsIDEwOlxuICAvLyBHdWFyYW50ZWVkIDEgcGVyIGxldmVsIHdoZW4gdGhlIHBsYXllciBoYXMgbG9zdCBsaXZlcyAoPCBNQVhfTElWRVMpLFxuICAvLyBhbmQgYSB+NDIlIGNoYW5jZSBldmVuIGF0IGZ1bGwgbGl2ZXMgc28gcGxheWVycyBjYW4gc3BvdCBpdCBhbmQgZWFybiBib251cyBwb2ludHMuXG4gIGlmIChsZXZlbElkID49IDEwICYmIG1hbmdvZXMubGVuZ3RoID4gMCkge1xuICAgIGNvbnN0IHNob3VsZFNwYXduSGVhbGluZyA9IGN1cnJlbnRMaXZlcyA8IE1BWF9MSVZFUyA/IHRydWUgOiBNYXRoLnJhbmRvbSgpIDwgMC40MjtcbiAgICBpZiAoc2hvdWxkU3Bhd25IZWFsaW5nKSB7XG4gICAgICBjb25zdCBub25TcGVjaWFsID0gbWFuZ29lcy5maWx0ZXIoKG0pID0+ICFtLmdvbGRlbiAmJiAhbS5pcm9uKTtcbiAgICAgIGNvbnN0IHBvb2wgPSBub25TcGVjaWFsLmxlbmd0aCA+IDAgPyBub25TcGVjaWFsIDogbWFuZ29lcy5maWx0ZXIoKG0pID0+ICFtLmlyb24pO1xuICAgICAgaWYgKHBvb2wubGVuZ3RoID4gMCkge1xuICAgICAgICBjb25zdCBjaG9zZW4gPSBwaWNrUmFuZG9tKHBvb2wpO1xuICAgICAgICBjaG9zZW4uaGVhbGluZyA9IHRydWU7XG4gICAgICAgIGNob3Nlbi5nb2xkZW4gPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gbWFuZ29lcztcbn1cblxuZnVuY3Rpb24gZ2VuZXJhdGVOZXN0cyh0cmVlczogVHJlZVNwZWNbXSwgbWFuZ29lczogTWFuZ29TcGVjW10sIGxldmVsSWQ6IG51bWJlcik6IE5lc3RTcGVjW10ge1xuICBsZXQgdGFyZ2V0Q291bnQgPSAwO1xuICBpZiAobGV2ZWxJZCA9PT0gMSkge1xuICAgIHRhcmdldENvdW50ID0gMDtcbiAgfSBlbHNlIGlmIChsZXZlbElkID09PSAyKSB7XG4gICAgdGFyZ2V0Q291bnQgPSAxO1xuICB9IGVsc2UgaWYgKGxldmVsSWQgPT09IDMpIHtcbiAgICB0YXJnZXRDb3VudCA9IDI7XG4gIH0gZWxzZSB7XG4gICAgdGFyZ2V0Q291bnQgPSBNYXRoLm1pbig1LCAxICsgTWF0aC5mbG9vcihsZXZlbElkICogMC40NSkpO1xuICB9XG4gIHRhcmdldENvdW50ID0gTWF0aC5taW4odGFyZ2V0Q291bnQsIHRyZWVzLmxlbmd0aCArIDEsIE1hdGgubWF4KDAsIE1hdGguZmxvb3IobWFuZ29lcy5sZW5ndGggKiAwLjU1KSkpO1xuXG4gIGNvbnN0IG5lc3RzOiBOZXN0U3BlY1tdID0gW107XG4gIGlmICh0YXJnZXRDb3VudCA8PSAwKSByZXR1cm4gbmVzdHM7XG5cbiAgY29uc3QgZmlyc3RUcmVlWCA9IHRyZWVzWzBdLng7XG4gIGNvbnN0IHRyZWVPcmRlciA9IHRyZWVzLm1hcCgoXywgaSkgPT4gaSkuc29ydCgoKSA9PiBNYXRoLnJhbmRvbSgpIC0gMC41KTtcblxuICBmb3IgKGxldCBpID0gMDsgaSA8IHRhcmdldENvdW50OyBpKyspIHtcbiAgICBjb25zdCB0cmVlID0gdHJlZXNbdHJlZU9yZGVyW2kgJSB0cmVlT3JkZXIubGVuZ3RoXV07XG4gICAgbGV0IHBsYWNlZDogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHwgbnVsbCA9IG51bGw7XG5cbiAgICBmb3IgKGxldCBhdHRlbXB0ID0gMDsgYXR0ZW1wdCA8IDUwOyBhdHRlbXB0KyspIHtcbiAgICAgIGNvbnN0IHB0ID0gc2FtcGxlTmVzdFBvaW50KHRyZWUsIGxldmVsSWQpO1xuXG4gICAgICAvLyBBdm9pZCBibG9ja2luZyB0aGUgbWFpbiBlbnRyeSBjb3JyaWRvciBvbiB0aGUgbGVmdCBzaWRlIG9mIHRoZSBmaXJzdCB0cmVlXG4gICAgICBpZiAocHQueCA8IGZpcnN0VHJlZVggLSAxMTUgJiYgcHQueSA8IDMyMCkgY29udGludWU7XG5cbiAgICAgIC8vIE5ldmVyIG92ZXJsYXAgbWFuZ29lc1xuICAgICAgY29uc3QgdG9vQ2xvc2VUb01hbmdvID0gbWFuZ29lcy5zb21lKChtKSA9PiBNYXRoLmh5cG90KG0ueCAtIHB0LngsIG0ueSAtIHB0LnkpIDwgODgpO1xuICAgICAgaWYgKHRvb0Nsb3NlVG9NYW5nbykgY29udGludWU7XG5cbiAgICAgIC8vIE5ldmVyIG92ZXJsYXAgb3RoZXIgbmVzdHNcbiAgICAgIGNvbnN0IHRvb0Nsb3NlVG9OZXN0ID0gbmVzdHMuc29tZSgobikgPT4gTWF0aC5oeXBvdChuLnggLSBwdC54LCBuLnkgLSBwdC55KSA8IDExNSk7XG4gICAgICBpZiAodG9vQ2xvc2VUb05lc3QpIGNvbnRpbnVlO1xuXG4gICAgICAvLyBFbnN1cmUgYXQgbGVhc3QgNjAlIG9mIG1hbmdvZXMgcmVtYWluIGNsZWFyIG9mIG5lc3RzIGluIHRoZWlyIGFwcHJvYWNoIGNvcnJpZG9yXG4gICAgICBjb25zdCBjYW5kaWRhdGVOZXN0cyA9IFsuLi5uZXN0cywgcHRdO1xuICAgICAgY29uc3QgdW5vYnN0cnVjdGVkTWFuZ29lcyA9IG1hbmdvZXMuZmlsdGVyKFxuICAgICAgICAobSkgPT5cbiAgICAgICAgICAhY2FuZGlkYXRlTmVzdHMuc29tZShcbiAgICAgICAgICAgIChuKSA9PiBuLnggPCBtLnggJiYgbS54IC0gbi54IDwgMTI1ICYmIE1hdGguYWJzKG4ueSAtIG0ueSkgPCA4MCxcbiAgICAgICAgICApLFxuICAgICAgKS5sZW5ndGg7XG4gICAgICBpZiAodW5vYnN0cnVjdGVkTWFuZ29lcyA8IE1hdGguY2VpbChtYW5nb2VzLmxlbmd0aCAqIDAuNikpIGNvbnRpbnVlO1xuXG4gICAgICBwbGFjZWQgPSBwdDtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGlmIChwbGFjZWQpIHtcbiAgICAgIG5lc3RzLnB1c2gobGV2ZWxJZCA+PSAyMCA/IHsgLi4ucGxhY2VkLCBzaGllbGRlZDogdHJ1ZSB9IDogcGxhY2VkKTtcbiAgICB9XG4gIH1cblxuICByZXR1cm4gbmVzdHM7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZW5lcmF0ZUxldmVsKHJhd0xldmVsSWQ6IG51bWJlciwgY3VycmVudExpdmVzOiBudW1iZXIgPSBNQVhfTElWRVMpOiBMZXZlbENvbmZpZyB7XG4gIGNvbnN0IGlkID0gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcihyYXdMZXZlbElkKSk7XG4gIGNvbnN0IGQgPSBpZCAtIDE7XG4gIGNvbnN0IGdvbGRlbldhdmUgPSBpZCA+PSA1ICYmIGlkICUgNSA9PT0gMDtcblxuICAvLyBXZWF0aGVyIHByb2dyZXNzaW9uXG4gIGxldCB3ZWF0aGVyOiBXZWF0aGVyVHlwZSA9ICdzdW5ueSc7XG4gIGlmIChpZCA9PT0gMSB8fCBpZCA9PT0gMiB8fCBnb2xkZW5XYXZlKSB7XG4gICAgd2VhdGhlciA9ICdzdW5ueSc7XG4gIH0gZWxzZSBpZiAoaWQgPT09IDMpIHtcbiAgICB3ZWF0aGVyID0gJ3JhaW55JztcbiAgfSBlbHNlIHtcbiAgICBjb25zdCByYWluQ2hhbmNlID0gTWF0aC5taW4oMC42NSwgMC4zNSArIChpZCAtIDQpICogMC4wNDUpO1xuICAgIHdlYXRoZXIgPSBNYXRoLnJhbmRvbSgpIDwgcmFpbkNoYW5jZSA/ICdyYWlueScgOiAnc3VubnknO1xuICB9XG5cbiAgLy8gV2luZCBwcm9ncmVzc2lvbjogc3VubnkgbGV2ZWxzIGFyZSBhbHdheXMgY2FsbSAoMCB3aW5kKS5cbiAgLy8gTm9uLXN1bm55IGxldmVscyAocmFpbnkvdHJvcGljYWwgc3Rvcm1zKSBrZWVwIHByb2dyZXNzaXZlIHdpbmQgZGlmZmljdWx0eS5cbiAgbGV0IHdpbmRBY2NlbCA9IDA7XG4gIGlmICh3ZWF0aGVyICE9PSAnc3VubnknKSB7XG4gICAgbGV0IG1pbldpbmQ6IG51bWJlcjtcbiAgICBsZXQgbWF4V2luZDogbnVtYmVyO1xuICAgIGlmIChpZCA9PT0gMykge1xuICAgICAgbWluV2luZCA9IDI0O1xuICAgICAgbWF4V2luZCA9IDM4O1xuICAgIH0gZWxzZSB7XG4gICAgICBtaW5XaW5kID0gTWF0aC5taW4oMzYsIDE0ICsgZCAqIDIuNCk7XG4gICAgICBtYXhXaW5kID0gTWF0aC5taW4oNjAsIDI4ICsgZCAqIDMuOCk7XG4gICAgfVxuICAgIGNvbnN0IHdpbmRNYWcgPSBNYXRoLm1pbihcbiAgICAgIDY0LFxuICAgICAgTWF0aC5yb3VuZChyYW5kUmFuZ2UobWluV2luZCwgbWF4V2luZCkgKiAod2VhdGhlciA9PT0gJ3JhaW55JyA/IDEuMTIgOiAxKSksXG4gICAgKTtcbiAgICBjb25zdCB3aW5kU2lnbiA9IE1hdGgucmFuZG9tKCkgPCAwLjUgPyAxIDogLTE7XG4gICAgd2luZEFjY2VsID0gd2luZFNpZ24gKiB3aW5kTWFnO1xuICB9XG5cbiAgLy8gVHJlZXMsIG1hbmdvZXMsIG5lc3RzXG4gIGNvbnN0IHRyZWVzID0gZ2VuZXJhdGVUcmVlcyhpZCk7XG4gIGNvbnN0IG1hbmdvZXMgPSBnZW5lcmF0ZU1hbmdvZXModHJlZXMsIGlkLCBnb2xkZW5XYXZlLCBjdXJyZW50TGl2ZXMpO1xuICBjb25zdCBuZXN0cyA9IGdlbmVyYXRlTmVzdHModHJlZXMsIG1hbmdvZXMsIGlkKTtcblxuICAvLyBFdmVyeSBsZXZlbCBncmFudHMgNiBzdG9uZXNcbiAgY29uc3Qgc3RvbmVzID0gNjtcblxuICAvLyBQb3dlci11cHMgc2NhbGUgdG8ga2VlcCBkZW5zZSBsYXRlciBsZXZlbHMgdGFjdGljYWwgYW5kIGZhaXI7XG4gIC8vIHdpbmQgKFcpIGFuZCBzbW9rZSAoRSkgYWx3YXlzIGdyYW50IDEgY2hhcmdlIHBlciBsZXZlbCwgcGx1cyAxIFVsdGltYXRlIChSKS5cbiAgY29uc3QgcG93ZXJVcHM6IFJlY29yZDxQb3dlclVwVHlwZSwgbnVtYmVyPiA9XG4gICAgaWQgPD0gMlxuICAgICAgPyB7IGV4cGxvc2l2ZTogMSwgd2luZDogMSwgc21va2U6IDEsIHVsdGltYXRlOiAxIH1cbiAgICAgIDogaWQgPD0gOVxuICAgICAgICA/IHsgZXhwbG9zaXZlOiAyLCB3aW5kOiAxLCBzbW9rZTogMSwgdWx0aW1hdGU6IDEgfVxuICAgICAgICA6IHsgZXhwbG9zaXZlOiAzLCB3aW5kOiAxLCBzbW9rZTogMSwgdWx0aW1hdGU6IDEgfTtcblxuICAvLyBUaGVtYXRpYyBTcGFuaXNoIHN1YnRpdGxlXG4gIGxldCBzdWJ0aXRsZTogc3RyaW5nO1xuICBpZiAoaWQgPT09IDEwKSB7XG4gICAgc3VidGl0bGUgPSAnXHUwMEExQXBhcmVjZW4gbG9zIG1hbmdvcyBkZSB2aWRhISBEZXJyXHUwMEVEYmFsb3MgcGFyYSByZWN1cGVyYXIgXHUyNjY1Lic7XG4gIH0gZWxzZSBpZiAoaWQgPT09IDIwKSB7XG4gICAgc3VidGl0bGUgPSAnXHUwMEExTmlkb3MgY29uIGJ1cmJ1amEgcHJvdGVjdG9yYSEgQWJzb3JiZW4gdW5hIGV4cGxvc2lcdTAwRjNuLic7XG4gIH0gZWxzZSBpZiAoaWQgPT09IDMwKSB7XG4gICAgc3VidGl0bGUgPSAnXHUwMEExTWFuZ29zIGRlIGhpZXJybyEgU29sbyBjYWVuIGNvbiB1biBnb2xwZSBkaXJlY3RvIGRlIHBpZWRyYS4nO1xuICB9IGVsc2UgaWYgKGdvbGRlbldhdmUpIHtcbiAgICBzdWJ0aXRsZSA9ICdcdTAwQTFPbGVhZGEgZG9yYWRhIGVzcGVjaWFsISBEZW11ZXN0cmEgdHUgbWVqb3IgcHVudGVyXHUwMEVEYS4nO1xuICB9IGVsc2UgaWYgKHdlYXRoZXIgPT09ICdyYWlueScpIHtcbiAgICBzdWJ0aXRsZSA9ICdMYSBsbHV2aWEgdHJvcGljYWwgaGFjZSBxdWUgbG9zIG1hbmdvcyByZXNiYWxlbiBlbiBjYWRlbmEuJztcbiAgfSBlbHNlIHtcbiAgICBzdWJ0aXRsZSA9XG4gICAgICBpZCA9PT0gMVxuICAgICAgICA/ICdEXHUwMEVEYSBkZXNwZWphZG8geSBzaW4gdmllbnRvLiBcdTAwQTFQcmFjdGljYSB0dSBwdW50ZXJcdTAwRURhISdcbiAgICAgICAgOiAnQWlyZSBlbiBjYWxtYSB0b3RhbC4gXHUwMEExQXByb3ZlY2hhIHBhcmEgdW5hIHB1bnRlclx1MDBFRGEgcGVyZmVjdGEhJztcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgaWQsXG4gICAgbmFtZTogYE5pdmVsICR7aWR9YCxcbiAgICBzdWJ0aXRsZSxcbiAgICB3ZWF0aGVyLFxuICAgIHdpbmRBY2NlbCxcbiAgICBzdG9uZXMsXG4gICAgZ29sZGVuV2F2ZSxcbiAgICBwb3dlclVwcyxcbiAgICB0cmVlcyxcbiAgICBtYW5nb2VzLFxuICAgIG5lc3RzLFxuICB9O1xufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbyB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5jb25zdCBhdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgYmdtVm9sdW1lOiAwLjM0LFxuICBzZnhWb2x1bWU6IDAuNzIsXG4gIG11dGVTdG9yYWdlS2V5OiAndGlyb19hbF9tYW5nb19tdXRlZCcsXG4gIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG59KTtcblxubGV0IGxvYWRlZCA9IGZhbHNlO1xubGV0IGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuY29uc3QgVFJBQ0tTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX3Ryb3BpY2FsLm1wMycsXG4gIHN0cmV0Y2g6ICdhc3NldHMvYXVkaW8vc2Z4X3N0cmV0Y2gud2F2JyxcbiAgbGF1bmNoOiAnYXNzZXRzL2F1ZGlvL3NmeF9sYXVuY2gud2F2JyxcbiAgcGxvZjogJ2Fzc2V0cy9hdWRpby9zZnhfcGxvZi53YXYnLFxuICB0aHVkOiAnYXNzZXRzL2F1ZGlvL3NmeF90aHVkLndhdicsXG4gIHdhc3A6ICdhc3NldHMvYXVkaW8vc2Z4X3dhc3Aud2F2JyxcbiAgZXhwbG9zaW9uOiAnYXNzZXRzL2F1ZGlvL3NmeF9leHBsb3Npb24ud2F2JyxcbiAgd2luZDogJ2Fzc2V0cy9hdWRpby9zZnhfd2luZC53YXYnLFxuICBzbW9rZTogJ2Fzc2V0cy9hdWRpby9zZnhfc21va2Uud2F2JyxcbiAgc3RhcjogJ2Fzc2V0cy9hdWRpby9zZnhfc3Rhci53YXYnLFxuICB2aWN0b3J5OiAnYXNzZXRzL2F1ZGlvL3NmeF92aWN0b3J5LndhdicsXG4gIGRlZmVhdDogJ2Fzc2V0cy9hdWRpby9zZnhfZGVmZWF0LndhdicsXG4gIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLFxuICBoZWFsOiAnYXNzZXRzL2F1ZGlvL3NmeF9oZWFsLndhdicsXG4gIGlyb25fY2xhbmc6ICdhc3NldHMvYXVkaW8vc2Z4X2lyb25fY2xhbmcud2F2Jyxcbn07XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBpbml0QXVkaW8oKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChsb2FkZWQpIHJldHVybjtcbiAgbG9hZGVkID0gdHJ1ZTtcbiAgdHJ5IHtcbiAgICBhd2FpdCBhdWRpby5sb2FkKFRSQUNLUyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIEdyYWNlZnVsIGZhbGxiYWNrIGlmIGFuIGF1ZGlvIGZpbGUgZmFpbHMgdG8gZGVjb2RlXG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICBhdWRpby51bmxvY2soKTtcbiAgaWYgKCFiZ21TdGFydGVkKSB7XG4gICAgYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBwbGF5U2Z4KFxuICBrZXk6IGtleW9mIHR5cGVvZiBUUkFDS1MsXG4gIG9wdHM/OiB7IHZvbHVtZT86IG51bWJlcjsgcmF0ZT86IG51bWJlcjsgaml0dGVyPzogbnVtYmVyIH0sXG4pOiB2b2lkIHtcbiAgYXVkaW8udW5sb2NrKCk7XG4gIGF1ZGlvLnBsYXlTZngoa2V5LCBvcHRzKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gIGNvbnN0IG5leHQgPSBhdWRpby50b2dnbGVNdXRlKCk7XG4gIHJldHVybiBuZXh0O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgcmV0dXJuIGF1ZGlvLmlzTXV0ZWQoKTtcbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgTUFYX0xJVkVTLCB0eXBlIFJhbmtpbmdFbnRyeSwgdHlwZSBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICd0aXJvX2FsX21hbmdvX3NhdmVfdjInO1xuY29uc3QgUkFOS0lOR19LRVkgPSAnbWFjYW1hbmdvX3JhbmtpbmdfdjEnO1xuY29uc3QgTUFYX1JBTktJTkdfRU5UUklFUyA9IDUwO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAyLFxuICBtYXhMZXZlbFJlYWNoZWQ6IDEsXG4gIG1heExldmVsQ2xlYXJlZDogMCxcbiAgYmVzdFNjb3JlOiAwLFxuICBiZXN0UnVuU2NvcmU6IDAsXG4gIHRvdGFsU3RhcnM6IDAsXG4gIGN1cnJlbnRSdW5MZXZlbDogMSxcbiAgY3VycmVudFJ1blNjb3JlOiAwLFxuICBjdXJyZW50UnVuTGl2ZXM6IE1BWF9MSVZFUyxcbiAgY3VycmVudFJ1bk1hbmdvZXM6IDAsXG4gIGN1cnJlbnRSdW5OZXN0czogMCxcbn07XG5cbmNvbnN0IFNFRURfUkFOS0lORzogUmFua2luZ0VudHJ5W10gPSBbXG4gIHsgaWQ6ICdzZWVkLTEnLCBuYW1lOiAnTUFOR09LSUQnLCBtYW5nb2VzOiA0OCwgbmVzdHM6IDEyLCBsZXZlbDogMTIsIGNyZWF0ZWRBdDogMSwgaXNTZWVkOiB0cnVlIH0sXG4gIHsgaWQ6ICdzZWVkLTInLCBuYW1lOiAnU09MVFJPUElDJywgbWFuZ29lczogMzYsIG5lc3RzOiA5LCBsZXZlbDogOSwgY3JlYXRlZEF0OiAyLCBpc1NlZWQ6IHRydWUgfSxcbiAgeyBpZDogJ3NlZWQtMycsIG5hbWU6ICdDSElDT1BMQVlBJywgbWFuZ29lczogMjgsIG5lc3RzOiA3LCBsZXZlbDogNywgY3JlYXRlZEF0OiAzLCBpc1NlZWQ6IHRydWUgfSxcbiAgeyBpZDogJ3NlZWQtNCcsIG5hbWU6ICdCUklTQU1BWCcsIG1hbmdvZXM6IDIxLCBuZXN0czogNSwgbGV2ZWw6IDUsIGNyZWF0ZWRBdDogNCwgaXNTZWVkOiB0cnVlIH0sXG4gIHsgaWQ6ICdzZWVkLTUnLCBuYW1lOiAnUElFRFJBUFJPJywgbWFuZ29lczogMTQsIG5lc3RzOiAzLCBsZXZlbDogNCwgY3JlYXRlZEF0OiA1LCBpc1NlZWQ6IHRydWUgfSxcbiAgeyBpZDogJ3NlZWQtNicsIG5hbWU6ICdMVU5BVkVSREUnLCBtYW5nb2VzOiA5LCBuZXN0czogMiwgbGV2ZWw6IDMsIGNyZWF0ZWRBdDogNiwgaXNTZWVkOiB0cnVlIH0sXG4gIHsgaWQ6ICdzZWVkLTcnLCBuYW1lOiAnVElDT1NPTCcsIG1hbmdvZXM6IDUsIG5lc3RzOiAxLCBsZXZlbDogMiwgY3JlYXRlZEF0OiA3LCBpc1NlZWQ6IHRydWUgfSxcbl07XG5cbmxldCBjdXJyZW50U2F2ZTogU2F2ZURhdGEgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbmxldCBjdXJyZW50UmFua2luZzogUmFua2luZ0VudHJ5W10gPSBTRUVEX1JBTktJTkcubWFwKChlKSA9PiAoeyAuLi5lIH0pKTtcbmxldCBsYXN0U2F2ZWRSYW5raW5nSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xubGV0IHVucmVnaXN0ZXJBdXRvU2F2ZTogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG5cbmZ1bmN0aW9uIHNhbml0aXplUG9zaXRpdmVJbnQodmFsOiB1bmtub3duLCBmYWxsYmFjazogbnVtYmVyLCBtaW4gPSAwKTogbnVtYmVyIHtcbiAgY29uc3QgbiA9IE51bWJlcih2YWwpO1xuICBpZiAoIU51bWJlci5pc0Zpbml0ZShuKSkgcmV0dXJuIGZhbGxiYWNrO1xuICByZXR1cm4gTWF0aC5tYXgobWluLCBNYXRoLmZsb29yKG4pKTtcbn1cblxuZnVuY3Rpb24gc2FuaXRpemVMaXZlcyh2YWw6IHVua25vd24pOiBudW1iZXIge1xuICBjb25zdCBuID0gTnVtYmVyKHZhbCk7XG4gIGlmICghTnVtYmVyLmlzRmluaXRlKG4pKSByZXR1cm4gTUFYX0xJVkVTO1xuICByZXR1cm4gTWF0aC5tYXgoMSwgTWF0aC5taW4oTUFYX0xJVkVTLCBNYXRoLmZsb29yKG4pKSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzYW5pdGl6ZVBsYXllck5hbWUocmF3OiBzdHJpbmcpOiBzdHJpbmcge1xuICBjb25zdCBjbGVhbmVkID0gcmF3XG4gICAgLnJlcGxhY2UoL1tcXHJcXG5cXHRdKy9nLCAnICcpXG4gICAgLnJlcGxhY2UoL1xccysvZywgJyAnKVxuICAgIC50cmltKClcbiAgICAuc2xpY2UoMCwgMTIpXG4gICAgLnRvVXBwZXJDYXNlKCk7XG4gIHJldHVybiBjbGVhbmVkO1xufVxuXG5mdW5jdGlvbiBzb3J0UmFua2luZ0VudHJpZXMoZW50cmllczogUmFua2luZ0VudHJ5W10pOiBSYW5raW5nRW50cnlbXSB7XG4gIHJldHVybiBbLi4uZW50cmllc10uc29ydCgoYSwgYikgPT4ge1xuICAgIGlmIChiLm1hbmdvZXMgIT09IGEubWFuZ29lcykgcmV0dXJuIGIubWFuZ29lcyAtIGEubWFuZ29lcztcbiAgICBpZiAoYi5uZXN0cyAhPT0gYS5uZXN0cykgcmV0dXJuIGIubmVzdHMgLSBhLm5lc3RzO1xuICAgIGlmIChiLmxldmVsICE9PSBhLmxldmVsKSByZXR1cm4gYi5sZXZlbCAtIGEubGV2ZWw7XG4gICAgcmV0dXJuIGIuY3JlYXRlZEF0IC0gYS5jcmVhdGVkQXQ7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiBzYW5pdGl6ZVJhbmtpbmdMaXN0KHJhdzogdW5rbm93bik6IFJhbmtpbmdFbnRyeVtdIHwgbnVsbCB7XG4gIGlmICghQXJyYXkuaXNBcnJheShyYXcpIHx8IHJhdy5sZW5ndGggPT09IDApIHJldHVybiBudWxsO1xuICBjb25zdCBvdXQ6IFJhbmtpbmdFbnRyeVtdID0gW107XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgcmF3Lmxlbmd0aDsgaSsrKSB7XG4gICAgY29uc3QgaXRlbSA9IHJhd1tpXSBhcyBQYXJ0aWFsPFJhbmtpbmdFbnRyeT4gfCBudWxsO1xuICAgIGlmICghaXRlbSB8fCB0eXBlb2YgaXRlbSAhPT0gJ29iamVjdCcpIGNvbnRpbnVlO1xuICAgIGNvbnN0IG5hbWUgPSBzYW5pdGl6ZVBsYXllck5hbWUodHlwZW9mIGl0ZW0ubmFtZSA9PT0gJ3N0cmluZycgPyBpdGVtLm5hbWUgOiAnJyk7XG4gICAgaWYgKCFuYW1lKSBjb250aW51ZTtcbiAgICBvdXQucHVzaCh7XG4gICAgICBpZDogdHlwZW9mIGl0ZW0uaWQgPT09ICdzdHJpbmcnICYmIGl0ZW0uaWQudHJpbSgpID8gaXRlbS5pZCA6IGBlbnRyeS0ke2l9LSR7RGF0ZS5ub3coKX1gLFxuICAgICAgbmFtZSxcbiAgICAgIG1hbmdvZXM6IHNhbml0aXplUG9zaXRpdmVJbnQoaXRlbS5tYW5nb2VzLCAwLCAwKSxcbiAgICAgIG5lc3RzOiBzYW5pdGl6ZVBvc2l0aXZlSW50KGl0ZW0ubmVzdHMsIDAsIDApLFxuICAgICAgbGV2ZWw6IHNhbml0aXplUG9zaXRpdmVJbnQoaXRlbS5sZXZlbCwgMSwgMSksXG4gICAgICBjcmVhdGVkQXQ6IHNhbml0aXplUG9zaXRpdmVJbnQoaXRlbS5jcmVhdGVkQXQsIGkgKyAxLCAwKSxcbiAgICAgIGlzU2VlZDogQm9vbGVhbihpdGVtLmlzU2VlZCksXG4gICAgfSk7XG4gIH1cbiAgaWYgKG91dC5sZW5ndGggPT09IDApIHJldHVybiBudWxsO1xuICByZXR1cm4gc29ydFJhbmtpbmdFbnRyaWVzKG91dCkuc2xpY2UoMCwgTUFYX1JBTktJTkdfRU5UUklFUyk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFJhbmtpbmdGYWxsYmFjaygpOiBSYW5raW5nRW50cnlbXSB8IG51bGwge1xuICB0cnkge1xuICAgIGlmICh0eXBlb2Ygd2luZG93ID09PSAndW5kZWZpbmVkJyB8fCAhd2luZG93LmxvY2FsU3RvcmFnZSkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgcmF3U3RyID0gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKFJBTktJTkdfS0VZKTtcbiAgICBpZiAoIXJhd1N0cikgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIHNhbml0aXplUmFua2luZ0xpc3QoSlNPTi5wYXJzZShyYXdTdHIpKTtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIG51bGw7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFJhbmtpbmdGYWxsYmFjayhlbnRyaWVzOiBSYW5raW5nRW50cnlbXSk6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyAmJiB3aW5kb3cubG9jYWxTdG9yYWdlKSB7XG4gICAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oUkFOS0lOR19LRVksIEpTT04uc3RyaW5naWZ5KGVudHJpZXMpKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBTZWN1cml0eUVycm9yIGluIHNhbmRib3hlZCBpZnJhbWVzXG4gIH1cbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGh5ZHJhdGVTYXZlKCk6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlRGF0YT4+KFNBVkVfS0VZLCBERUZBVUxUX1NBVkUpO1xuICAgIGlmIChyYXcgJiYgdHlwZW9mIHJhdyA9PT0gJ29iamVjdCcpIHtcbiAgICAgIGNvbnN0IG1heExldmVsUmVhY2hlZCA9IHNhbml0aXplUG9zaXRpdmVJbnQocmF3Lm1heExldmVsUmVhY2hlZCwgMSwgMSk7XG4gICAgICBjb25zdCBtYXhMZXZlbENsZWFyZWQgPSBzYW5pdGl6ZVBvc2l0aXZlSW50KHJhdy5tYXhMZXZlbENsZWFyZWQsIDAsIDApO1xuICAgICAgY3VycmVudFNhdmUgPSB7XG4gICAgICAgIHNjaGVtYVZlcnNpb246IDIsXG4gICAgICAgIG1heExldmVsUmVhY2hlZDogTWF0aC5tYXgobWF4TGV2ZWxSZWFjaGVkLCBtYXhMZXZlbENsZWFyZWQgKyAxLCAxKSxcbiAgICAgICAgbWF4TGV2ZWxDbGVhcmVkLFxuICAgICAgICBiZXN0U2NvcmU6IHNhbml0aXplUG9zaXRpdmVJbnQocmF3LmJlc3RTY29yZSwgMCwgMCksXG4gICAgICAgIGJlc3RSdW5TY29yZTogc2FuaXRpemVQb3NpdGl2ZUludChyYXcuYmVzdFJ1blNjb3JlLCAwLCAwKSxcbiAgICAgICAgdG90YWxTdGFyczogc2FuaXRpemVQb3NpdGl2ZUludChyYXcudG90YWxTdGFycywgMCwgMCksXG4gICAgICAgIGN1cnJlbnRSdW5MZXZlbDogc2FuaXRpemVQb3NpdGl2ZUludChyYXcuY3VycmVudFJ1bkxldmVsLCAxLCAxKSxcbiAgICAgICAgY3VycmVudFJ1blNjb3JlOiBzYW5pdGl6ZVBvc2l0aXZlSW50KHJhdy5jdXJyZW50UnVuU2NvcmUsIDAsIDApLFxuICAgICAgICBjdXJyZW50UnVuTGl2ZXM6IHNhbml0aXplTGl2ZXMocmF3LmN1cnJlbnRSdW5MaXZlcyksXG4gICAgICAgIGN1cnJlbnRSdW5NYW5nb2VzOiBzYW5pdGl6ZVBvc2l0aXZlSW50KHJhdy5jdXJyZW50UnVuTWFuZ29lcywgMCwgMCksXG4gICAgICAgIGN1cnJlbnRSdW5OZXN0czogc2FuaXRpemVQb3NpdGl2ZUludChyYXcuY3VycmVudFJ1bk5lc3RzLCAwLCAwKSxcbiAgICAgIH07XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICBjdXJyZW50U2F2ZSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICB9XG5cbiAgaWYgKCF1bnJlZ2lzdGVyQXV0b1NhdmUpIHtcbiAgICB1bnJlZ2lzdGVyQXV0b1NhdmUgPSByZWdpc3RlckF1dG9TYXZlKCgpID0+IGN1cnJlbnRTYXZlLCB7XG4gICAgICBpbnRlcnZhbE1zOiAxNTAwMCxcbiAgICAgIGtleTogU0FWRV9LRVksXG4gICAgfSk7XG4gIH1cblxuICByZXR1cm4gY3VycmVudFNhdmU7XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBoeWRyYXRlUmFua2luZygpOiBQcm9taXNlPFJhbmtpbmdFbnRyeVtdPiB7XG4gIGxldCBsb2FkZWQ6IFJhbmtpbmdFbnRyeVtdIHwgbnVsbCA9IG51bGw7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFJhbmtpbmdFbnRyeVtdIHwgbnVsbD4oUkFOS0lOR19LRVksIG51bGwpO1xuICAgIGxvYWRlZCA9IHNhbml0aXplUmFua2luZ0xpc3QocmF3KTtcbiAgfSBjYXRjaCB7XG4gICAgbG9hZGVkID0gbnVsbDtcbiAgfVxuXG4gIGlmICghbG9hZGVkKSB7XG4gICAgbG9hZGVkID0gcmVhZExvY2FsUmFua2luZ0ZhbGxiYWNrKCk7XG4gIH1cblxuICBpZiAobG9hZGVkKSB7XG4gICAgY3VycmVudFJhbmtpbmcgPSBsb2FkZWQ7XG4gIH0gZWxzZSB7XG4gICAgY3VycmVudFJhbmtpbmcgPSBzb3J0UmFua2luZ0VudHJpZXMoU0VFRF9SQU5LSU5HLm1hcCgoZSkgPT4gKHsgLi4uZSB9KSkpO1xuICAgIHdyaXRlTG9jYWxSYW5raW5nRmFsbGJhY2soY3VycmVudFJhbmtpbmcpO1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBzYXZlU3RhdGUoUkFOS0lOR19LRVksIGN1cnJlbnRSYW5raW5nKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIE5vbi1mYXRhbFxuICAgIH1cbiAgfVxuXG4gIHJldHVybiBnZXRSYW5raW5nKCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRSYW5raW5nKCk6IFJhbmtpbmdFbnRyeVtdIHtcbiAgcmV0dXJuIGN1cnJlbnRSYW5raW5nLm1hcCgoZW50cnkpID0+ICh7IC4uLmVudHJ5IH0pKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldExhc3RTYXZlZFJhbmtpbmdJZCgpOiBzdHJpbmcgfCBudWxsIHtcbiAgcmV0dXJuIGxhc3RTYXZlZFJhbmtpbmdJZDtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGFkZFJhbmtpbmdFbnRyeShcbiAgcmF3TmFtZTogc3RyaW5nLFxuICBtYW5nb2VzOiBudW1iZXIsXG4gIG5lc3RzOiBudW1iZXIsXG4gIGxldmVsOiBudW1iZXIsXG4pOiBQcm9taXNlPHsgZW50cnk6IFJhbmtpbmdFbnRyeTsgcmFuazogbnVtYmVyOyBsaXN0OiBSYW5raW5nRW50cnlbXSB9PiB7XG4gIGNvbnN0IG5hbWUgPSBzYW5pdGl6ZVBsYXllck5hbWUocmF3TmFtZSkgfHwgJ0pVR0FET1InO1xuICBjb25zdCBlbnRyeTogUmFua2luZ0VudHJ5ID0ge1xuICAgIGlkOiBgcC0ke0RhdGUubm93KCl9LSR7TWF0aC5yYW5kb20oKS50b1N0cmluZygzNikuc2xpY2UoMiwgNyl9YCxcbiAgICBuYW1lLFxuICAgIG1hbmdvZXM6IHNhbml0aXplUG9zaXRpdmVJbnQobWFuZ29lcywgMCwgMCksXG4gICAgbmVzdHM6IHNhbml0aXplUG9zaXRpdmVJbnQobmVzdHMsIDAsIDApLFxuICAgIGxldmVsOiBzYW5pdGl6ZVBvc2l0aXZlSW50KGxldmVsLCAxLCAxKSxcbiAgICBjcmVhdGVkQXQ6IERhdGUubm93KCksXG4gICAgaXNTZWVkOiBmYWxzZSxcbiAgfTtcblxuICBjdXJyZW50UmFua2luZyA9IHNvcnRSYW5raW5nRW50cmllcyhbLi4uY3VycmVudFJhbmtpbmcsIGVudHJ5XSkuc2xpY2UoMCwgTUFYX1JBTktJTkdfRU5UUklFUyk7XG4gIGxhc3RTYXZlZFJhbmtpbmdJZCA9IGVudHJ5LmlkO1xuXG4gIHdyaXRlTG9jYWxSYW5raW5nRmFsbGJhY2soY3VycmVudFJhbmtpbmcpO1xuICB0cnkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShSQU5LSU5HX0tFWSwgY3VycmVudFJhbmtpbmcpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBOb24tZmF0YWxcbiAgfVxuXG4gIGNvbnN0IGlkeCA9IGN1cnJlbnRSYW5raW5nLmZpbmRJbmRleCgoaXRlbSkgPT4gaXRlbS5pZCA9PT0gZW50cnkuaWQpO1xuICBjb25zdCByYW5rID0gaWR4ID49IDAgPyBpZHggKyAxIDogY3VycmVudFJhbmtpbmcubGVuZ3RoICsgMTtcbiAgcmV0dXJuIHsgZW50cnksIHJhbmssIGxpc3Q6IGdldFJhbmtpbmcoKSB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0U2F2ZSgpOiBTYXZlRGF0YSB7XG4gIHJldHVybiBjdXJyZW50U2F2ZTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RTYXZlKCk6IFByb21pc2U8dm9pZD4ge1xuICB0cnkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShTQVZFX0tFWSwgY3VycmVudFNhdmUpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBOb24tZmF0YWxcbiAgfVxufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gcmVjb3JkTGV2ZWxWaWN0b3J5KFxuICBsZXZlbElkOiBudW1iZXIsXG4gIHN0YXJzOiBudW1iZXIsXG4gIGxpdmVzUmVtYWluaW5nOiBudW1iZXIsXG4gIHJ1bk1hbmdvZXMgPSBjdXJyZW50U2F2ZS5jdXJyZW50UnVuTWFuZ29lcyxcbiAgcnVuTmVzdHMgPSBjdXJyZW50U2F2ZS5jdXJyZW50UnVuTmVzdHMsXG4pOiBQcm9taXNlPHsgaXNOZXdSZWNvcmQ6IGJvb2xlYW47IG1heExldmVsUmVhY2hlZDogbnVtYmVyIH0+IHtcbiAgY29uc3QgcHJldk1heENsZWFyZWQgPSBjdXJyZW50U2F2ZS5tYXhMZXZlbENsZWFyZWQ7XG4gIGNvbnN0IG5leHRMZXZlbCA9IGxldmVsSWQgKyAxO1xuXG4gIGN1cnJlbnRTYXZlLm1heExldmVsQ2xlYXJlZCA9IE1hdGgubWF4KGN1cnJlbnRTYXZlLm1heExldmVsQ2xlYXJlZCwgbGV2ZWxJZCk7XG4gIGN1cnJlbnRTYXZlLm1heExldmVsUmVhY2hlZCA9IE1hdGgubWF4KGN1cnJlbnRTYXZlLm1heExldmVsUmVhY2hlZCwgbmV4dExldmVsKTtcbiAgY3VycmVudFNhdmUudG90YWxTdGFycyArPSBNYXRoLm1heCgwLCBNYXRoLm1pbigzLCBNYXRoLmZsb29yKHN0YXJzKSkpO1xuICBjdXJyZW50U2F2ZS5jdXJyZW50UnVuTGV2ZWwgPSBuZXh0TGV2ZWw7XG4gIGN1cnJlbnRTYXZlLmN1cnJlbnRSdW5MaXZlcyA9IHNhbml0aXplTGl2ZXMobGl2ZXNSZW1haW5pbmcpO1xuICBjdXJyZW50U2F2ZS5jdXJyZW50UnVuTWFuZ29lcyA9IHNhbml0aXplUG9zaXRpdmVJbnQocnVuTWFuZ29lcywgMCwgMCk7XG4gIGN1cnJlbnRTYXZlLmN1cnJlbnRSdW5OZXN0cyA9IHNhbml0aXplUG9zaXRpdmVJbnQocnVuTmVzdHMsIDAsIDApO1xuXG4gIGNvbnN0IGlzTmV3UmVjb3JkID0gbGV2ZWxJZCA+IHByZXZNYXhDbGVhcmVkO1xuICBhd2FpdCBwZXJzaXN0U2F2ZSgpO1xuXG4gIHJldHVybiB7XG4gICAgaXNOZXdSZWNvcmQsXG4gICAgbWF4TGV2ZWxSZWFjaGVkOiBjdXJyZW50U2F2ZS5tYXhMZXZlbFJlYWNoZWQsXG4gIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzZXRDdXJyZW50UnVuUHJvZ3Jlc3MoXG4gIGxldmVsSWQ6IG51bWJlcixcbiAgbGl2ZXM6IG51bWJlciA9IE1BWF9MSVZFUyxcbiAgcnVuTWFuZ29lcyA9IGN1cnJlbnRTYXZlLmN1cnJlbnRSdW5NYW5nb2VzLFxuICBydW5OZXN0cyA9IGN1cnJlbnRTYXZlLmN1cnJlbnRSdW5OZXN0cyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBjdXJyZW50U2F2ZS5jdXJyZW50UnVuTGV2ZWwgPSBNYXRoLm1heCgxLCBNYXRoLmZsb29yKGxldmVsSWQpKTtcbiAgY3VycmVudFNhdmUuY3VycmVudFJ1bkxpdmVzID0gc2FuaXRpemVMaXZlcyhsaXZlcyk7XG4gIGN1cnJlbnRTYXZlLmN1cnJlbnRSdW5NYW5nb2VzID0gc2FuaXRpemVQb3NpdGl2ZUludChydW5NYW5nb2VzLCAwLCAwKTtcbiAgY3VycmVudFNhdmUuY3VycmVudFJ1bk5lc3RzID0gc2FuaXRpemVQb3NpdGl2ZUludChydW5OZXN0cywgMCwgMCk7XG4gIGN1cnJlbnRTYXZlLm1heExldmVsUmVhY2hlZCA9IE1hdGgubWF4KGN1cnJlbnRTYXZlLm1heExldmVsUmVhY2hlZCwgY3VycmVudFNhdmUuY3VycmVudFJ1bkxldmVsKTtcbiAgYXdhaXQgcGVyc2lzdFNhdmUoKTtcbn1cbiIsICJleHBvcnQgaW50ZXJmYWNlIFZpZXdwb3J0TWV0cmljcyB7XG4gIHJvdGF0ZWQ6IGJvb2xlYW47XG4gIGRwcjogbnVtYmVyO1xuICBsb2dpY2FsV2lkdGg6IG51bWJlcjtcbiAgbG9naWNhbEhlaWdodDogbnVtYmVyO1xuICByZW5kZXJXaWR0aDogbnVtYmVyO1xuICByZW5kZXJIZWlnaHQ6IG51bWJlcjtcbiAgcGh5c2ljYWxXaWR0aDogbnVtYmVyO1xuICBwaHlzaWNhbEhlaWdodDogbnVtYmVyO1xufVxuXG5jb25zdCBNQVhfRFBSID0gMjtcbmNvbnN0IE1BWF9CQUNLSU5HX1BJWEVMUyA9IDJfMDczXzYwMDtcblxuZXhwb3J0IGZ1bmN0aW9uIGdldEVmZmVjdGl2ZURwcihsb2dpY2FsV2lkdGg6IG51bWJlciwgbG9naWNhbEhlaWdodDogbnVtYmVyKTogbnVtYmVyIHtcbiAgaWYgKHR5cGVvZiB3aW5kb3cgPT09ICd1bmRlZmluZWQnKSByZXR1cm4gMTtcbiAgY29uc3QgcmF3ID0gTnVtYmVyKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvKTtcbiAgY29uc3QgZGV2aWNlRHByID1cbiAgICBOdW1iZXIuaXNGaW5pdGUocmF3KSAmJiByYXcgPiAwID8gTWF0aC5taW4oTWF0aC5tYXgocmF3LCAxKSwgTUFYX0RQUikgOiAxO1xuICAvLyBFbnN1cmUgc21hbGwgbW9iaWxlL3RhYmxldCBsb2dpY2FsIHZpZXdwb3J0cyByZW5kZXIgYXQgbGVhc3QgNzIwcCBiYWNraW5nIGhlaWdodFxuICAvLyBldmVuIGluIFdlYlZpZXdzL2lmcmFtZXMgdGhhdCByZXBvcnQgRFBSPTEsIHdpdGhvdXQgb3ZlcnNjYWxpbmcgbGFyZ2UgZGVza3RvcCB2aWV3cG9ydHMuXG4gIGNvbnN0IG1pbkhlaWdodFNjYWxlID1cbiAgICBsb2dpY2FsSGVpZ2h0ID4gMCAmJiBsb2dpY2FsSGVpZ2h0IDwgNzIwID8gTWF0aC5taW4oTUFYX0RQUiwgNzIwIC8gbG9naWNhbEhlaWdodCkgOiAxO1xuICBsZXQgZHByID0gTWF0aC5tYXgoZGV2aWNlRHByLCBtaW5IZWlnaHRTY2FsZSk7XG4gIGNvbnN0IGJhc2VQaXhlbHMgPSBNYXRoLm1heCgxLCBsb2dpY2FsV2lkdGggKiBsb2dpY2FsSGVpZ2h0KTtcbiAgaWYgKGJhc2VQaXhlbHMgKiBkcHIgKiBkcHIgPiBNQVhfQkFDS0lOR19QSVhFTFMpIHtcbiAgICBkcHIgPSBNYXRoLnNxcnQoTUFYX0JBQ0tJTkdfUElYRUxTIC8gYmFzZVBpeGVscyk7XG4gIH1cbiAgcmV0dXJuIE1hdGgubWF4KDEsIE1hdGgubWluKGRwciwgTUFYX0RQUikpO1xufVxuXG5sZXQgY3VycmVudE1ldHJpY3M6IFZpZXdwb3J0TWV0cmljcyA9IHtcbiAgcm90YXRlZDogZmFsc2UsXG4gIGRwcjogMSxcbiAgbG9naWNhbFdpZHRoOiB0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyA/IHdpbmRvdy5pbm5lcldpZHRoIDogMTI4MCxcbiAgbG9naWNhbEhlaWdodDogdHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgPyB3aW5kb3cuaW5uZXJIZWlnaHQgOiA3MjAsXG4gIHJlbmRlcldpZHRoOiB0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyA/IHdpbmRvdy5pbm5lcldpZHRoIDogMTI4MCxcbiAgcmVuZGVySGVpZ2h0OiB0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyA/IHdpbmRvdy5pbm5lckhlaWdodCA6IDcyMCxcbiAgcGh5c2ljYWxXaWR0aDogdHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgPyB3aW5kb3cuaW5uZXJXaWR0aCA6IDEyODAsXG4gIHBoeXNpY2FsSGVpZ2h0OiB0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyA/IHdpbmRvdy5pbm5lckhlaWdodCA6IDcyMCxcbn07XG5cbmZ1bmN0aW9uIGlzVG91Y2hPck1vYmlsZURldmljZSgpOiBib29sZWFuIHtcbiAgaWYgKHR5cGVvZiB3aW5kb3cgPT09ICd1bmRlZmluZWQnKSByZXR1cm4gZmFsc2U7XG4gIGNvbnN0IGlzQ29hcnNlUG9pbnRlciA9XG4gICAgdHlwZW9mIHdpbmRvdy5tYXRjaE1lZGlhID09PSAnZnVuY3Rpb24nICYmXG4gICAgKHdpbmRvdy5tYXRjaE1lZGlhKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMgfHxcbiAgICAgIHdpbmRvdy5tYXRjaE1lZGlhKCcoYW55LXBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzKTtcbiAgY29uc3QgaGFzVG91Y2ggPVxuICAgICh0eXBlb2YgbmF2aWdhdG9yICE9PSAndW5kZWZpbmVkJyAmJiBuYXZpZ2F0b3IubWF4VG91Y2hQb2ludHMgPiAwKSB8fFxuICAgICdvbnRvdWNoc3RhcnQnIGluIHdpbmRvdztcbiAgcmV0dXJuIGlzQ29hcnNlUG9pbnRlciB8fCBoYXNUb3VjaDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNob3VsZEZvcmNlTGFuZHNjYXBlKCk6IGJvb2xlYW4ge1xuICBpZiAodHlwZW9mIHdpbmRvdyA9PT0gJ3VuZGVmaW5lZCcpIHJldHVybiBmYWxzZTtcbiAgY29uc3QgdncgPSB3aW5kb3cuaW5uZXJXaWR0aDtcbiAgY29uc3QgdmggPSB3aW5kb3cuaW5uZXJIZWlnaHQ7XG4gIGlmICh2aCA8PSB2dykgcmV0dXJuIGZhbHNlO1xuXG4gIC8vIFRyaWdnZXIgb24gbW9iaWxlIHBob25lcyBhbmQgdGFibGV0cyBpbiBwb3J0cmFpdCBvcmllbnRhdGlvbjpcbiAgLy8gYW55IHBvcnRyYWl0IHZpZXdwb3J0IDw9IDkwMHB4IHdpZGUsIG9yIHRvdWNoL2NvYXJzZS1wb2ludGVyIHRhYmxldCB1cCB0byAxMDI0cHggd2lkZS5cbiAgcmV0dXJuIHZ3IDw9IDkwMCB8fCAodncgPD0gMTAyNCAmJiBpc1RvdWNoT3JNb2JpbGVEZXZpY2UoKSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0cnlMb2NrTGFuZHNjYXBlT3JpZW50YXRpb24oKTogdm9pZCB7XG4gIGlmICh0eXBlb2Ygd2luZG93ID09PSAndW5kZWZpbmVkJyB8fCB0eXBlb2Ygc2NyZWVuID09PSAndW5kZWZpbmVkJykgcmV0dXJuO1xuICB0cnkge1xuICAgIGNvbnN0IG9yaWVudGF0aW9uID0gc2NyZWVuLm9yaWVudGF0aW9uIGFzIFNjcmVlbk9yaWVudGF0aW9uICYge1xuICAgICAgbG9jaz86IChvcmllbnRhdGlvbjogc3RyaW5nKSA9PiBQcm9taXNlPHZvaWQ+O1xuICAgIH07XG4gICAgaWYgKG9yaWVudGF0aW9uICYmIHR5cGVvZiBvcmllbnRhdGlvbi5sb2NrID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICBjb25zdCByZXN1bHQgPSBvcmllbnRhdGlvbi5sb2NrKCdsYW5kc2NhcGUnKTtcbiAgICAgIGlmIChyZXN1bHQgJiYgdHlwZW9mIHJlc3VsdC5jYXRjaCA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICByZXN1bHQuY2F0Y2goKCkgPT4ge1xuICAgICAgICAgIC8vIEJyb3dzZXJzIG9mdGVuIHJlcXVpcmUgZnVsbHNjcmVlbiBmb3Igb3JpZW50YXRpb24ubG9jazsgQ1NTIHJvdGF0aW9uIGZhbGxiYWNrIGhhbmRsZXMgaXQuXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIHVuc3VwcG9ydGVkIGVudmlyb25tZW50c1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRWaWV3cG9ydE1ldHJpY3MoKTogVmlld3BvcnRNZXRyaWNzIHtcbiAgcmV0dXJuIHsgLi4uY3VycmVudE1ldHJpY3MgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGFwcGx5Vmlld3BvcnRMYXlvdXQoKTogVmlld3BvcnRNZXRyaWNzIHtcbiAgY29uc3QgcGh5c2ljYWxXaWR0aCA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQod2luZG93LmlubmVyV2lkdGgpKTtcbiAgY29uc3QgcGh5c2ljYWxIZWlnaHQgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHdpbmRvdy5pbm5lckhlaWdodCkpO1xuICBjb25zdCByb3RhdGVkID0gc2hvdWxkRm9yY2VMYW5kc2NhcGUoKTtcbiAgY29uc3QgbG9naWNhbFdpZHRoID0gcm90YXRlZCA/IHBoeXNpY2FsSGVpZ2h0IDogcGh5c2ljYWxXaWR0aDtcbiAgY29uc3QgbG9naWNhbEhlaWdodCA9IHJvdGF0ZWQgPyBwaHlzaWNhbFdpZHRoIDogcGh5c2ljYWxIZWlnaHQ7XG4gIGNvbnN0IGRwciA9IGdldEVmZmVjdGl2ZURwcihsb2dpY2FsV2lkdGgsIGxvZ2ljYWxIZWlnaHQpO1xuICBjb25zdCByZW5kZXJXaWR0aCA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQobG9naWNhbFdpZHRoICogZHByKSk7XG4gIGNvbnN0IHJlbmRlckhlaWdodCA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQobG9naWNhbEhlaWdodCAqIGRwcikpO1xuXG4gIGN1cnJlbnRNZXRyaWNzID0ge1xuICAgIHJvdGF0ZWQsXG4gICAgZHByLFxuICAgIGxvZ2ljYWxXaWR0aCxcbiAgICBsb2dpY2FsSGVpZ2h0LFxuICAgIHJlbmRlcldpZHRoLFxuICAgIHJlbmRlckhlaWdodCxcbiAgICBwaHlzaWNhbFdpZHRoLFxuICAgIHBoeXNpY2FsSGVpZ2h0LFxuICB9O1xuXG4gIGNvbnN0IHN0YWdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FwcC1zdGFnZScpO1xuICBpZiAoc3RhZ2UpIHtcbiAgICBzdGFnZS5zdHlsZS53aWR0aCA9IGAke2xvZ2ljYWxXaWR0aH1weGA7XG4gICAgc3RhZ2Uuc3R5bGUuaGVpZ2h0ID0gYCR7bG9naWNhbEhlaWdodH1weGA7XG4gICAgc3RhZ2UuY2xhc3NMaXN0LnRvZ2dsZSgncm90YXRlZC1sYW5kc2NhcGUnLCByb3RhdGVkKTtcbiAgfVxuXG4gIGRvY3VtZW50LmJvZHkuY2xhc3NMaXN0LnRvZ2dsZSgnZm9yY2UtbGFuZHNjYXBlJywgcm90YXRlZCk7XG4gIGRvY3VtZW50LmJvZHkuY2xhc3NMaXN0LnRvZ2dsZShcbiAgICAnY29tcGFjdC1sYW5kc2NhcGUnLFxuICAgIGxvZ2ljYWxIZWlnaHQgPD0gNDgwIHx8IGxvZ2ljYWxXaWR0aCA8PSA5MjAsXG4gICk7XG4gIGRvY3VtZW50LmJvZHkuY2xhc3NMaXN0LnRvZ2dsZShcbiAgICAndGlueS1sYW5kc2NhcGUnLFxuICAgIGxvZ2ljYWxIZWlnaHQgPD0gMzk1IHx8IGxvZ2ljYWxXaWR0aCA8PSA3MjAsXG4gICk7XG5cbiAgcmV0dXJuIHsgLi4uY3VycmVudE1ldHJpY3MgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGluaXRWaWV3cG9ydE1hbmFnZXIoXG4gIG9uUmVzaXplOiAobWV0cmljczogVmlld3BvcnRNZXRyaWNzKSA9PiB2b2lkLFxuKTogVmlld3BvcnRNZXRyaWNzIHtcbiAgY29uc3QgaW5pdGlhbCA9IGFwcGx5Vmlld3BvcnRMYXlvdXQoKTtcblxuICBpZiAoaW5pdGlhbC5yb3RhdGVkIHx8IGlzVG91Y2hPck1vYmlsZURldmljZSgpKSB7XG4gICAgdHJ5TG9ja0xhbmRzY2FwZU9yaWVudGF0aW9uKCk7XG4gIH1cblxuICBjb25zdCBoYW5kbGVSZXNpemUgPSAoKSA9PiB7XG4gICAgY29uc3QgcHJldiA9IGN1cnJlbnRNZXRyaWNzO1xuICAgIGNvbnN0IG5leHQgPSBhcHBseVZpZXdwb3J0TGF5b3V0KCk7XG4gICAgaWYgKFxuICAgICAgbmV4dC5yb3RhdGVkICE9PSBwcmV2LnJvdGF0ZWQgfHxcbiAgICAgIG5leHQuZHByICE9PSBwcmV2LmRwciB8fFxuICAgICAgbmV4dC5sb2dpY2FsV2lkdGggIT09IHByZXYubG9naWNhbFdpZHRoIHx8XG4gICAgICBuZXh0LmxvZ2ljYWxIZWlnaHQgIT09IHByZXYubG9naWNhbEhlaWdodCB8fFxuICAgICAgbmV4dC5yZW5kZXJXaWR0aCAhPT0gcHJldi5yZW5kZXJXaWR0aCB8fFxuICAgICAgbmV4dC5yZW5kZXJIZWlnaHQgIT09IHByZXYucmVuZGVySGVpZ2h0XG4gICAgKSB7XG4gICAgICBvblJlc2l6ZShuZXh0KTtcbiAgICB9XG4gICAgaWYgKG5leHQucm90YXRlZCkge1xuICAgICAgdHJ5TG9ja0xhbmRzY2FwZU9yaWVudGF0aW9uKCk7XG4gICAgfVxuICB9O1xuXG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCBoYW5kbGVSZXNpemUpO1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcignb3JpZW50YXRpb25jaGFuZ2UnLCAoKSA9PiB7XG4gICAgLy8gU29tZSBtb2JpbGUgYnJvd3NlcnMgcmVwb3J0IHVwZGF0ZWQgaW5uZXJXaWR0aC9pbm5lckhlaWdodCBvbmUgZnJhbWUgYWZ0ZXIgb3JpZW50YXRpb25jaGFuZ2VcbiAgICBoYW5kbGVSZXNpemUoKTtcbiAgICB3aW5kb3cuc2V0VGltZW91dChoYW5kbGVSZXNpemUsIDEyMCk7XG4gIH0pO1xuXG4gIGlmICh3aW5kb3cudmlzdWFsVmlld3BvcnQpIHtcbiAgICB3aW5kb3cudmlzdWFsVmlld3BvcnQuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgaGFuZGxlUmVzaXplKTtcbiAgfVxuXG4gIGlmIChzY3JlZW4ub3JpZW50YXRpb24gJiYgdHlwZW9mIHNjcmVlbi5vcmllbnRhdGlvbi5hZGRFdmVudExpc3RlbmVyID09PSAnZnVuY3Rpb24nKSB7XG4gICAgc2NyZWVuLm9yaWVudGF0aW9uLmFkZEV2ZW50TGlzdGVuZXIoJ2NoYW5nZScsIGhhbmRsZVJlc2l6ZSk7XG4gIH1cblxuICAvLyBSZXRyeSBuYXRpdmUgb3JpZW50YXRpb24gbG9jayBvbiBmaXJzdCB1c2VyIGdlc3R1cmUgKHNvbWUgYnJvd3NlcnMgcmVxdWlyZSBnZXN0dXJlKVxuICBjb25zdCBvbkZpcnN0R2VzdHVyZSA9ICgpID0+IHtcbiAgICBpZiAoc2hvdWxkRm9yY2VMYW5kc2NhcGUoKSB8fCBpc1RvdWNoT3JNb2JpbGVEZXZpY2UoKSkge1xuICAgICAgdHJ5TG9ja0xhbmRzY2FwZU9yaWVudGF0aW9uKCk7XG4gICAgfVxuICB9O1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkZpcnN0R2VzdHVyZSwgeyBvbmNlOiB0cnVlLCBwYXNzaXZlOiB0cnVlIH0pO1xuXG4gIHJldHVybiBpbml0aWFsO1xufVxuXG5mdW5jdGlvbiBleHRyYWN0Q2xpZW50Q29vcmRzKFxuICBldjogRXZlbnQgfCB1bmRlZmluZWQsXG4gIGlkZW50aWZpZXI/OiBudW1iZXIsXG4pOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0gfCBudWxsIHtcbiAgaWYgKCFldikgcmV0dXJuIG51bGw7XG5cbiAgaWYgKCdjbGllbnRYJyBpbiBldiAmJiAnY2xpZW50WScgaW4gZXYpIHtcbiAgICBjb25zdCBtZSA9IGV2IGFzIE1vdXNlRXZlbnQgfCBQb2ludGVyRXZlbnQ7XG4gICAgaWYgKHR5cGVvZiBtZS5jbGllbnRYID09PSAnbnVtYmVyJyAmJiB0eXBlb2YgbWUuY2xpZW50WSA9PT0gJ251bWJlcicpIHtcbiAgICAgIHJldHVybiB7IHg6IG1lLmNsaWVudFgsIHk6IG1lLmNsaWVudFkgfTtcbiAgICB9XG4gIH1cblxuICBpZiAoJ2NoYW5nZWRUb3VjaGVzJyBpbiBldikge1xuICAgIGNvbnN0IHRlID0gZXYgYXMgVG91Y2hFdmVudDtcbiAgICBjb25zdCBsaXN0ID0gdGUuY2hhbmdlZFRvdWNoZXMubGVuZ3RoID4gMCA/IHRlLmNoYW5nZWRUb3VjaGVzIDogdGUudG91Y2hlcztcbiAgICBpZiAobGlzdCAmJiBsaXN0Lmxlbmd0aCA+IDApIHtcbiAgICAgIGxldCB0b3VjaCA9IGxpc3RbMF07XG4gICAgICBpZiAodHlwZW9mIGlkZW50aWZpZXIgPT09ICdudW1iZXInKSB7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbGlzdC5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGlmIChsaXN0W2ldLmlkZW50aWZpZXIgPT09IGlkZW50aWZpZXIpIHtcbiAgICAgICAgICAgIHRvdWNoID0gbGlzdFtpXTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgcmV0dXJuIHsgeDogdG91Y2guY2xpZW50WCwgeTogdG91Y2guY2xpZW50WSB9O1xuICAgIH1cbiAgfVxuXG4gIHJldHVybiBudWxsO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gbWFwUG9pbnRlclRvQ2FudmFzKFxuICBwb2ludGVyOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyBldmVudD86IEV2ZW50OyBpZGVudGlmaWVyPzogbnVtYmVyIH0sXG4gIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQgfCBudWxsLFxuICBjYW52YXNXaWR0aDogbnVtYmVyLFxuICBjYW52YXNIZWlnaHQ6IG51bWJlcixcbik6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gIGlmICghY2FudmFzKSB7XG4gICAgcmV0dXJuIHsgeDogcG9pbnRlci54LCB5OiBwb2ludGVyLnkgfTtcbiAgfVxuXG4gIGNvbnN0IGNsaWVudCA9IGV4dHJhY3RDbGllbnRDb29yZHMocG9pbnRlci5ldmVudCwgcG9pbnRlci5pZGVudGlmaWVyKTtcbiAgaWYgKCFjbGllbnQpIHtcbiAgICByZXR1cm4geyB4OiBwb2ludGVyLngsIHk6IHBvaW50ZXIueSB9O1xuICB9XG5cbiAgY29uc3QgcmVjdCA9IGNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgaWYgKHJlY3Qud2lkdGggPD0gMCB8fCByZWN0LmhlaWdodCA8PSAwKSB7XG4gICAgcmV0dXJuIHsgeDogcG9pbnRlci54LCB5OiBwb2ludGVyLnkgfTtcbiAgfVxuXG4gIGlmIChjdXJyZW50TWV0cmljcy5yb3RhdGVkKSB7XG4gICAgLy8gU3RhZ2UgaXMgcm90YXRlZCArOTBkZWcgY2xvY2t3aXNlIGFyb3VuZCBjZW50ZXI6XG4gICAgLy8gTG9jYWwgWCAoMC4uY2FudmFzV2lkdGgpIG1hcHMgYWxvbmcgcGh5c2ljYWwgdG9wIC0+IGJvdHRvbSAocmVjdC50b3AgLi4gcmVjdC5ib3R0b20pLlxuICAgIC8vIExvY2FsIFkgKDAuLmNhbnZhc0hlaWdodCkgbWFwcyBhbG9uZyBwaHlzaWNhbCByaWdodCAtPiBsZWZ0IChyZWN0LnJpZ2h0IC4uIHJlY3QubGVmdCkuXG4gICAgY29uc3QgbG9jYWxYID0gKChjbGllbnQueSAtIHJlY3QudG9wKSAvIHJlY3QuaGVpZ2h0KSAqIGNhbnZhc1dpZHRoO1xuICAgIGNvbnN0IGxvY2FsWSA9ICgocmVjdC5yaWdodCAtIGNsaWVudC54KSAvIHJlY3Qud2lkdGgpICogY2FudmFzSGVpZ2h0O1xuICAgIHJldHVybiB7IHg6IGxvY2FsWCwgeTogbG9jYWxZIH07XG4gIH1cblxuICBjb25zdCBsb2NhbFggPSAoKGNsaWVudC54IC0gcmVjdC5sZWZ0KSAvIHJlY3Qud2lkdGgpICogY2FudmFzV2lkdGg7XG4gIGNvbnN0IGxvY2FsWSA9ICgoY2xpZW50LnkgLSByZWN0LnRvcCkgLyByZWN0LmhlaWdodCkgKiBjYW52YXNIZWlnaHQ7XG4gIHJldHVybiB7IHg6IGxvY2FsWCwgeTogbG9jYWxZIH07XG59XG4iLCAiaW1wb3J0IHtcbiAgYWRkUmFua2luZ0VudHJ5LFxuICBnZXRMYXN0U2F2ZWRSYW5raW5nSWQsXG4gIGdldFJhbmtpbmcsXG4gIGdldFNhdmUsXG4gIHNhbml0aXplUGxheWVyTmFtZSxcbn0gZnJvbSAnLi9zdG9yYWdlJztcbmltcG9ydCB7IGlzTXV0ZWQsIHBsYXlTZngsIHRvZ2dsZU11dGUsIHVubG9ja0FuZFN0YXJ0QmdtIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgdHlwZSB7XG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBMZXZlbENvbmZpZyxcbiAgTGV2ZWxSZXN1bHQsXG4gIFBvcnRyYWl0U3RhdGUsXG4gIFBvd2VyVXBUeXBlLFxufSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgUE9SVFJBSVRfQVNTRVRTOiBSZWNvcmQ8UG9ydHJhaXRTdGF0ZSwgc3RyaW5nPiA9IHtcbiAgbm9ybWFsOiAnYXNzZXRzL3VpL3BvcnRyYWl0X25vcm1hbC5wbmcnLFxuICBzdHVuZzogJ2Fzc2V0cy91aS9wb3J0cmFpdF9zdHVuZy5wbmcnLFxuICB2aWN0b3J5OiAnYXNzZXRzL3VpL3BvcnRyYWl0X3ZpY3RvcnkucG5nJyxcbn07XG5cbmNvbnN0IFBPUlRSQUlUX0FMVFM6IFJlY29yZDxQb3J0cmFpdFN0YXRlLCBzdHJpbmc+ID0ge1xuICBub3JtYWw6ICdSZWNvbGVjdG9yIGxpc3RvIHBhcmEgbGFuemFyJyxcbiAgc3R1bmc6ICdcdTAwQTFSZWNvbGVjdG9yIHBpY2FkbyBwb3IgYXZpc3BhcyEnLFxuICB2aWN0b3J5OiAnXHUwMEExUmVjb2xlY3RvciBjZWxlYnJhbmRvIGxhIHZpY3RvcmlhIScsXG59O1xuXG5leHBvcnQgaW50ZXJmYWNlIFVJQ2FsbGJhY2tzIHtcbiAgb25QbGF5OiAoKSA9PiB2b2lkO1xuICBvbk5ld1J1bjogKCkgPT4gdm9pZDtcbiAgb25SZXRyeTogKCkgPT4gdm9pZDtcbiAgb25OZXh0TGV2ZWw6ICgpID0+IHZvaWQ7XG4gIG9uTWVudTogKCkgPT4gdm9pZDtcbiAgb25Vc2VQb3dlclVwOiAodHlwZTogUG93ZXJVcFR5cGUpID0+IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGVzY2FwZUh0bWwodGV4dDogc3RyaW5nKTogc3RyaW5nIHtcbiAgcmV0dXJuIHRleHRcbiAgICAucmVwbGFjZSgvJi9nLCAnJmFtcDsnKVxuICAgIC5yZXBsYWNlKC88L2csICcmbHQ7JylcbiAgICAucmVwbGFjZSgvPi9nLCAnJmd0OycpXG4gICAgLnJlcGxhY2UoL1wiL2csICcmcXVvdDsnKVxuICAgIC5yZXBsYWNlKC8nL2csICcmIzM5OycpO1xufVxuXG5leHBvcnQgY2xhc3MgR2FtZVVJIHtcbiAgcHJpdmF0ZSB0aXRsZVNjcmVlbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1zY3JlZW4nKSE7XG4gIHByaXZhdGUgdWlSb290ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VpLXJvb3QnKSE7XG4gIHByaXZhdGUgbW9kYWxSZXN1bHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtcmVzdWx0JykhO1xuICBwcml2YXRlIHJlc3VsdENhcmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LWNhcmQnKSE7XG4gIHByaXZhdGUgbW9kYWxSYW5raW5nID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXJhbmtpbmcnKSE7XG5cbiAgcHJpdmF0ZSBidG5QbGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wbGF5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTmV3UnVuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXctcnVuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVGl0bGVSYW5raW5nID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10aXRsZS1yYW5raW5nJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZGV2Q3JlZGl0TGluayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkZXYtY3JlZGl0LWxpbmsnKSBhcyBIVE1MQW5jaG9yRWxlbWVudCB8IG51bGw7XG4gIHByaXZhdGUgYnRuTWVudSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbWVudScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5OZXh0TGV2ZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5leHQtbGV2ZWwnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZXN0YXJ0UnVuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXN0YXJ0LXJ1bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJlcGxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVwbGF5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUmVzdWx0UmFua2luZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzdWx0LXJhbmtpbmcnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZXN1bHRNZW51ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXN1bHQtbWVudScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJhbmtpbmdDbG9zZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmFua2luZy1jbG9zZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgaHVkTGV2ZWxOYW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1sZXZlbC1uYW1lJykhO1xuICBwcml2YXRlIGh1ZExpdmVzQ2FyZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbGl2ZXMtY2FyZCcpITtcbiAgcHJpdmF0ZSBodWRQb3J0cmFpdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcG9ydHJhaXQnKSBhcyBIVE1MSW1hZ2VFbGVtZW50O1xuICBwcml2YXRlIGh1ZExpdmVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1saXZlcycpITtcbiAgcHJpdmF0ZSBodWRXaW5kUGlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtd2luZC1waWxsJykhO1xuICBwcml2YXRlIGh1ZFdpbmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXdpbmQnKSE7XG4gIHByaXZhdGUgaHVkTWFuZ29lcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbWFuZ29lcycpITtcbiAgcHJpdmF0ZSBodWRNYW5nb1RyYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLW1hbmdvLXRyYXknKSE7XG4gIHByaXZhdGUgaHVkTWFuZ29JY29ucyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbWFuZ28taWNvbnMnKSE7XG4gIHByaXZhdGUgaHVkU3RvbmVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zdG9uZXMnKSE7XG4gIHByaXZhdGUgaHVkU3RvbmVJY29ucyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3RvbmUtaWNvbnMnKSE7XG4gIHByaXZhdGUgaHVkQW1tb1RyYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWFtbW8tdHJheScpITtcblxuICBwcml2YXRlIHB1RXhwbG9zaXZlQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3B1LWV4cGxvc2l2ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHB1V2luZEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwdS13aW5kJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcHVTbW9rZUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwdS1zbW9rZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHB1VWx0aW1hdGVCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncHUtdWx0aW1hdGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBwdUV4cGxvc2l2ZUNvdW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3B1LWV4cGxvc2l2ZS1jb3VudCcpITtcbiAgcHJpdmF0ZSBwdVdpbmRDb3VudCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwdS13aW5kLWNvdW50JykhO1xuICBwcml2YXRlIHB1U21va2VDb3VudCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwdS1zbW9rZS1jb3VudCcpITtcbiAgcHJpdmF0ZSBwdVVsdGltYXRlQ291bnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncHUtdWx0aW1hdGUtY291bnQnKSE7XG4gIHByaXZhdGUgcHVTbW9rZVRpbWVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3B1LXNtb2tlLXRpbWVyJykhO1xuXG4gIHByaXZhdGUgcmVzdWx0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LXRpdGxlJykhO1xuICBwcml2YXRlIHJlc3VsdFN0YXJzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdC1zdGFycycpITtcbiAgcHJpdmF0ZSByZXN1bHRMaXZlcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtbGl2ZXMnKSE7XG4gIHByaXZhdGUgcmVzdWx0U3VidGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LXN1YnRpdGxlJykhO1xuICBwcml2YXRlIHJlc3VsdEJyZWFrZG93biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtYnJlYWtkb3duJykhO1xuXG4gIHByaXZhdGUgZ2FtZW92ZXJQYW5lbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lb3Zlci1wYW5lbCcpITtcbiAgcHJpdmF0ZSBnb1RvdGFsTWFuZ29lcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby10b3RhbC1tYW5nb2VzJykhO1xuICBwcml2YXRlIGdvVG90YWxOZXN0cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby10b3RhbC1uZXN0cycpITtcbiAgcHJpdmF0ZSBnb0xldmVsUmVhY2hlZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby1sZXZlbC1yZWFjaGVkJykhO1xuICBwcml2YXRlIGdvTGl2ZXNDaGlwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLWxpdmVzLWNoaXAnKSE7XG4gIHByaXZhdGUgZ29QbGF5ZXJOYW1lSW5wdXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tcGxheWVyLW5hbWUnKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIGJ0blNhdmVSYW5raW5nID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zYXZlLXJhbmtpbmcnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBnb1NhdmVTdGF0dXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tc2F2ZS1zdGF0dXMnKSE7XG5cbiAgcHJpdmF0ZSByYW5raW5nVGJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmFua2luZy10Ym9keScpITtcblxuICBwcml2YXRlIGNhbGxiYWNrczogVUlDYWxsYmFja3M7XG4gIHByaXZhdGUgbGFzdExpdmVzU2hvd246IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGxhc3RQb3J0cmFpdFN0YXRlOiBQb3J0cmFpdFN0YXRlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbGFzdFN0b25lUmVuZGVyS2V5ID0gJyc7XG4gIHByaXZhdGUgbGFzdE1hbmdvUmVuZGVyS2V5ID0gJyc7XG4gIHByaXZhdGUgbGFzdE1hbmdvZXNLbm9ja2VkID0gMDtcbiAgcHJpdmF0ZSBsYXN0TWFuZ29MZXZlbElkOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBjdXJyZW50R2FtZU92ZXJSZXN1bHQ6IExldmVsUmVzdWx0IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgY3VycmVudFJ1blNhdmVkID0gZmFsc2U7XG4gIHByaXZhdGUgaGlnaGxpZ2h0ZWRSYW5raW5nSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKGNhbGxiYWNrczogVUlDYWxsYmFja3MpIHtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcbiAgICB0aGlzLnByZWxvYWRQb3J0cmFpdHMoKTtcbiAgICB0aGlzLnJlbmRlclN0b25lSWNvbnMoNiwgNiwgZmFsc2UpO1xuICAgIHRoaXMucmVuZGVyTWFuZ29JY29ucygwLCA0LCAxKTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnN5bmNNdXRlQnV0dG9uKCk7XG4gICAgdGhpcy5yZWZyZXNoVGl0bGVTdGF0cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBwcmVsb2FkUG9ydHJhaXRzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3Qgc3JjIG9mIE9iamVjdC52YWx1ZXMoUE9SVFJBSVRfQVNTRVRTKSkge1xuICAgICAgY29uc3QgaW1nID0gbmV3IEltYWdlKCk7XG4gICAgICBpbWcuc3JjID0gc3JjO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVySGVhcnRzSHRtbChsaXZlczogbnVtYmVyLCBtYXhMaXZlczogbnVtYmVyKTogc3RyaW5nIHtcbiAgICBsZXQgaHRtbCA9ICcnO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbWF4TGl2ZXM7IGkrKykge1xuICAgICAgY29uc3QgbG9zdCA9IGkgPj0gbGl2ZXM7XG4gICAgICBodG1sICs9IGA8c3BhbiBjbGFzcz1cImhlYXJ0LWljb24ke2xvc3QgPyAnIGxvc3QnIDogJyd9XCI+XHUyNjY1PC9zcGFuPmA7XG4gICAgfVxuICAgIHJldHVybiBodG1sO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTdG9uZUljb25zKFxuICAgIHN0b25lc1JlbWFpbmluZzogbnVtYmVyLFxuICAgIHN0b25lc1RvdGFsOiBudW1iZXIsXG4gICAgZXhwbG9zaXZlQXJtZWQ6IGJvb2xlYW4sXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHRvdGFsU2xvdHMgPSBNYXRoLm1heCgxLCBNYXRoLm1pbig2LCBzdG9uZXNUb3RhbCkpO1xuICAgIGNvbnN0IHJlbWFpbmluZyA9IE1hdGgubWluKE1hdGgubWF4KDAsIHN0b25lc1JlbWFpbmluZyksIHRvdGFsU2xvdHMpO1xuICAgIGNvbnN0IGtleSA9IGAke3JlbWFpbmluZ30vJHt0b3RhbFNsb3RzfToke2V4cGxvc2l2ZUFybWVkID8gMSA6IDB9YDtcbiAgICBpZiAoa2V5ID09PSB0aGlzLmxhc3RTdG9uZVJlbmRlcktleSkgcmV0dXJuO1xuICAgIHRoaXMubGFzdFN0b25lUmVuZGVyS2V5ID0ga2V5O1xuXG4gICAgbGV0IGh0bWwgPSAnJztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRvdGFsU2xvdHM7IGkrKykge1xuICAgICAgY29uc3QgaXNTcGVudCA9IGkgPj0gcmVtYWluaW5nO1xuICAgICAgY29uc3QgaXNBcm1lZFNsb3QgPSAhaXNTcGVudCAmJiBpID09PSAwICYmIGV4cGxvc2l2ZUFybWVkO1xuICAgICAgY29uc3QgY2xhc3NlcyA9IFtcbiAgICAgICAgJ2FtbW8tc3RvbmUtaWNvbicsXG4gICAgICAgIGlzU3BlbnQgPyAnc3BlbnQnIDogJycsXG4gICAgICAgIGlzQXJtZWRTbG90ID8gJ2V4cGxvc2l2ZS1sb2FkZWQnIDogJycsXG4gICAgICBdXG4gICAgICAgIC5maWx0ZXIoQm9vbGVhbilcbiAgICAgICAgLmpvaW4oJyAnKTtcbiAgICAgIGh0bWwgKz0gYDxzcGFuIGNsYXNzPVwiJHtjbGFzc2VzfVwiIGFyaWEtaGlkZGVuPVwidHJ1ZVwiPjwvc3Bhbj5gO1xuICAgIH1cbiAgICB0aGlzLmh1ZFN0b25lSWNvbnMuaW5uZXJIVE1MID0gaHRtbDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyTWFuZ29JY29ucyhcbiAgICBtYW5nb2VzS25vY2tlZDogbnVtYmVyLFxuICAgIG1hbmdvZXNUb3RhbDogbnVtYmVyLFxuICAgIGxldmVsSWQ6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgdG90YWxTbG90cyA9IE1hdGgubWF4KDEsIG1hbmdvZXNUb3RhbCk7XG4gICAgY29uc3Qga25vY2tlZCA9IE1hdGgubWluKE1hdGgubWF4KDAsIG1hbmdvZXNLbm9ja2VkKSwgdG90YWxTbG90cyk7XG4gICAgY29uc3Qga2V5ID0gYCR7bGV2ZWxJZH06JHtrbm9ja2VkfS8ke3RvdGFsU2xvdHN9YDtcbiAgICBpZiAoa2V5ID09PSB0aGlzLmxhc3RNYW5nb1JlbmRlcktleSkgcmV0dXJuO1xuXG4gICAgY29uc3QgcHJldktub2NrZWQgPSB0aGlzLmxhc3RNYW5nb0xldmVsSWQgPT09IGxldmVsSWQgPyB0aGlzLmxhc3RNYW5nb2VzS25vY2tlZCA6IDA7XG4gICAgdGhpcy5sYXN0TWFuZ29SZW5kZXJLZXkgPSBrZXk7XG4gICAgdGhpcy5sYXN0TWFuZ29lc0tub2NrZWQgPSBrbm9ja2VkO1xuICAgIHRoaXMubGFzdE1hbmdvTGV2ZWxJZCA9IGxldmVsSWQ7XG5cbiAgICB0aGlzLmh1ZE1hbmdvVHJheS5jbGFzc0xpc3QudG9nZ2xlKCdkZW5zZScsIHRvdGFsU2xvdHMgPj0gOSk7XG4gICAgdGhpcy5odWRNYW5nb1RyYXkuY2xhc3NMaXN0LnRvZ2dsZSgnY29tcGxldGUnLCBrbm9ja2VkID49IHRvdGFsU2xvdHMgJiYgdG90YWxTbG90cyA+IDApO1xuXG4gICAgbGV0IGh0bWwgPSAnJztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRvdGFsU2xvdHM7IGkrKykge1xuICAgICAgY29uc3QgaXNDb2xsZWN0ZWQgPSBpIDwga25vY2tlZDtcbiAgICAgIGNvbnN0IGlzTmV3bHlDb2xsZWN0ZWQgPSBpc0NvbGxlY3RlZCAmJiBpID49IHByZXZLbm9ja2VkICYmIHByZXZLbm9ja2VkIDwga25vY2tlZDtcbiAgICAgIGNvbnN0IGNsYXNzZXMgPSBbXG4gICAgICAgICdtYW5nby1zbG90LWljb24nLFxuICAgICAgICBpc0NvbGxlY3RlZCA/ICdjb2xsZWN0ZWQnIDogJycsXG4gICAgICAgIGlzTmV3bHlDb2xsZWN0ZWQgPyAnanVzdC1jb2xsZWN0ZWQnIDogJycsXG4gICAgICBdXG4gICAgICAgIC5maWx0ZXIoQm9vbGVhbilcbiAgICAgICAgLmpvaW4oJyAnKTtcbiAgICAgIGh0bWwgKz0gYDxzcGFuIGNsYXNzPVwiJHtjbGFzc2VzfVwiIGFyaWEtaGlkZGVuPVwidHJ1ZVwiPjwvc3Bhbj5gO1xuICAgIH1cbiAgICB0aGlzLmh1ZE1hbmdvSWNvbnMuaW5uZXJIVE1MID0gaHRtbDtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFydEZyb21UaXRsZSA9ICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnRpdGxlU2NyZWVuLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHJldHVybjtcbiAgICAgIGlmICghdGhpcy5tb2RhbFJhbmtpbmcuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkgcmV0dXJuO1xuICAgICAgdW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmhpZGVBbGxNb2RhbHMoKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUGxheSgpO1xuICAgIH07XG5cbiAgICB0aGlzLmJ0blBsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIHN0YXJ0RnJvbVRpdGxlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnRpdGxlU2NyZWVuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGNvbnN0IHRhcmdldCA9IGUudGFyZ2V0IGFzIEhUTUxFbGVtZW50IHwgbnVsbDtcbiAgICAgIGlmIChcbiAgICAgICAgdGFyZ2V0Py5jbG9zZXN0KCcjYnRuLW5ldy1ydW4nKSB8fFxuICAgICAgICB0YXJnZXQ/LmNsb3Nlc3QoJyNidG4tdGl0bGUtcmFua2luZycpIHx8XG4gICAgICAgIHRhcmdldD8uY2xvc2VzdCgnI2Rldi1jcmVkaXQtbGluaycpXG4gICAgICApIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgc3RhcnRGcm9tVGl0bGUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVGl0bGVSYW5raW5nLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICB1bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgcGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMub3BlblJhbmtpbmdNb2RhbCgpO1xuICAgIH0pO1xuXG4gICAgaWYgKHRoaXMuZGV2Q3JlZGl0TGluaykge1xuICAgICAgdGhpcy5kZXZDcmVkaXRMaW5rLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgICAgcGxheVNmeCgnY2xpY2snKTtcbiAgICAgICAgaWYgKGUubWV0YUtleSB8fCBlLmN0cmxLZXkgfHwgZS5zaGlmdEtleSB8fCBlLmFsdEtleSB8fCBlLmJ1dHRvbiAhPT0gMCkge1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGNvbnN0IHVybCA9XG4gICAgICAgICAgdGhpcy5kZXZDcmVkaXRMaW5rPy5ocmVmIHx8ICdodHRwczovL3d3dy5mYWNlYm9vay5jb20vcHJvZmlsZS5waHA/aWQ9NjE1NzUyMzA0NDQzMTknO1xuICAgICAgICBjb25zdCBvcGVuZWQgPSB3aW5kb3cub3Blbih1cmwsICdfYmxhbmsnLCAnbm9vcGVuZXIsbm9yZWZlcnJlcicpO1xuICAgICAgICBpZiAob3BlbmVkKSB7XG4gICAgICAgICAgb3BlbmVkLm9wZW5lciA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmIChlLmtleSA9PT0gJ0VzY2FwZScgJiYgIXRoaXMubW9kYWxSYW5raW5nLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBwbGF5U2Z4KCdjbGljaycpO1xuICAgICAgICB0aGlzLmNsb3NlUmFua2luZ01vZGFsKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgY29uc3QgYWN0aXZlVGFnID0gKGRvY3VtZW50LmFjdGl2ZUVsZW1lbnQgYXMgSFRNTEVsZW1lbnQgfCBudWxsKT8udGFnTmFtZTtcbiAgICAgIGlmIChhY3RpdmVUYWcgPT09ICdJTlBVVCcgfHwgYWN0aXZlVGFnID09PSAnVEVYVEFSRUEnIHx8IGFjdGl2ZVRhZyA9PT0gJ0EnKSByZXR1cm47XG5cbiAgICAgIGlmIChcbiAgICAgICAgIXRoaXMudGl0bGVTY3JlZW4uY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSAmJlxuICAgICAgICB0aGlzLm1vZGFsUmFua2luZy5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpICYmXG4gICAgICAgIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKVxuICAgICAgKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgc3RhcnRGcm9tVGl0bGUoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTmV3UnVuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICB1bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgcGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuaGlkZUFsbE1vZGFscygpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25OZXdSdW4oKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTWVudS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbk1lbnUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnN5bmNNdXRlQnV0dG9uKCk7XG4gICAgICBpZiAoIWlzTXV0ZWQoKSkgcGxheVNmeCgnY2xpY2snKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTmV4dExldmVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgcGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMubW9kYWxSZXN1bHQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbk5leHRMZXZlbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5SZXN0YXJ0UnVuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgcGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuaGlkZUFsbE1vZGFscygpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25OZXdSdW4oKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUmVwbGF5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgcGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMubW9kYWxSZXN1bHQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblJldHJ5KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlc3VsdFJhbmtpbmcuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBwbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5vcGVuUmFua2luZ01vZGFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlc3VsdE1lbnUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBwbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5oaWRlQWxsTW9kYWxzKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbk1lbnUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuU2F2ZVJhbmtpbmcuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB2b2lkIHRoaXMuaGFuZGxlU2F2ZVJhbmtpbmcoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZ29QbGF5ZXJOYW1lSW5wdXQuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgaWYgKGUua2V5ID09PSAnRW50ZXInKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdm9pZCB0aGlzLmhhbmRsZVNhdmVSYW5raW5nKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmdvUGxheWVyTmFtZUlucHV0LmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgY29uc3QgdmFsID0gdGhpcy5nb1BsYXllck5hbWVJbnB1dC52YWx1ZTtcbiAgICAgIGlmICh2YWwubGVuZ3RoID4gMTIpIHtcbiAgICAgICAgdGhpcy5nb1BsYXllck5hbWVJbnB1dC52YWx1ZSA9IHZhbC5zbGljZSgwLCAxMik7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5nb1NhdmVTdGF0dXMuY2xhc3NMaXN0LmNvbnRhaW5zKCdlcnJvcicpKSB7XG4gICAgICAgIHRoaXMuZ29TYXZlU3RhdHVzLnRleHRDb250ZW50ID0gJyc7XG4gICAgICAgIHRoaXMuZ29TYXZlU3RhdHVzLmNsYXNzTGlzdC5yZW1vdmUoJ2Vycm9yJyk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJhbmtpbmdDbG9zZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmNsb3NlUmFua2luZ01vZGFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm1vZGFsUmFua2luZy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBpZiAoZS50YXJnZXQgPT09IHRoaXMubW9kYWxSYW5raW5nKSB7XG4gICAgICAgIHBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICAgIHRoaXMuY2xvc2VSYW5raW5nTW9kYWwoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMucHVFeHBsb3NpdmVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB1bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25Vc2VQb3dlclVwKCdleHBsb3NpdmUnKTtcbiAgICB9KTtcbiAgICB0aGlzLnB1V2luZEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblVzZVBvd2VyVXAoJ3dpbmQnKTtcbiAgICB9KTtcbiAgICB0aGlzLnB1U21va2VCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB1bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25Vc2VQb3dlclVwKCdzbW9rZScpO1xuICAgIH0pO1xuICAgIHRoaXMucHVVbHRpbWF0ZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblVzZVBvd2VyVXAoJ3VsdGltYXRlJyk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGhhbmRsZVNhdmVSYW5raW5nKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICghdGhpcy5jdXJyZW50R2FtZU92ZXJSZXN1bHQgfHwgdGhpcy5jdXJyZW50UnVuU2F2ZWQpIHJldHVybjtcblxuICAgIGNvbnN0IHNhbml0aXplZCA9IHNhbml0aXplUGxheWVyTmFtZSh0aGlzLmdvUGxheWVyTmFtZUlucHV0LnZhbHVlKTtcbiAgICBpZiAoIXNhbml0aXplZCkge1xuICAgICAgcGxheVNmeCgnY2xpY2snLCB7IHJhdGU6IDAuNzIgfSk7XG4gICAgICB0aGlzLmdvU2F2ZVN0YXR1cy50ZXh0Q29udGVudCA9ICdFc2NyaWJlIHR1IG5vbWJyZSAobVx1MDBFMXguIDEyIGxldHJhcykuJztcbiAgICAgIHRoaXMuZ29TYXZlU3RhdHVzLmNsYXNzTGlzdC5yZW1vdmUoJ3N1Y2Nlc3MnKTtcbiAgICAgIHRoaXMuZ29TYXZlU3RhdHVzLmNsYXNzTGlzdC5hZGQoJ2Vycm9yJyk7XG4gICAgICB0aGlzLmdvUGxheWVyTmFtZUlucHV0LmZvY3VzKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5nb1BsYXllck5hbWVJbnB1dC52YWx1ZSA9IHNhbml0aXplZDtcbiAgICB0aGlzLmJ0blNhdmVSYW5raW5nLmRpc2FibGVkID0gdHJ1ZTtcbiAgICB0aGlzLmdvUGxheWVyTmFtZUlucHV0LmRpc2FibGVkID0gdHJ1ZTtcblxuICAgIGNvbnN0IHsgZW50cnksIHJhbmsgfSA9IGF3YWl0IGFkZFJhbmtpbmdFbnRyeShcbiAgICAgIHNhbml0aXplZCxcbiAgICAgIHRoaXMuY3VycmVudEdhbWVPdmVyUmVzdWx0LnRvdGFsUnVuTWFuZ29lcyxcbiAgICAgIHRoaXMuY3VycmVudEdhbWVPdmVyUmVzdWx0LnRvdGFsUnVuTmVzdHMsXG4gICAgICB0aGlzLmN1cnJlbnRHYW1lT3ZlclJlc3VsdC5sZXZlbElkLFxuICAgICk7XG5cbiAgICB0aGlzLmN1cnJlbnRSdW5TYXZlZCA9IHRydWU7XG4gICAgdGhpcy5oaWdobGlnaHRlZFJhbmtpbmdJZCA9IGVudHJ5LmlkO1xuICAgIHRoaXMuYnRuU2F2ZVJhbmtpbmcudGV4dENvbnRlbnQgPSAnXHUyNzEzIEd1YXJkYWRvJztcbiAgICB0aGlzLmJ0blNhdmVSYW5raW5nLmNsYXNzTGlzdC5hZGQoJ3NhdmVkJyk7XG4gICAgdGhpcy5nb1NhdmVTdGF0dXMudGV4dENvbnRlbnQgPSBgXHUwMEExUmVnaXN0cmFkbyBlbiBlbCBwdWVzdG8gIyR7cmFua30gZGVsIFJhbmtpbmcgTXVuZGlhbCFgO1xuICAgIHRoaXMuZ29TYXZlU3RhdHVzLmNsYXNzTGlzdC5yZW1vdmUoJ2Vycm9yJyk7XG4gICAgdGhpcy5nb1NhdmVTdGF0dXMuY2xhc3NMaXN0LmFkZCgnc3VjY2VzcycpO1xuICAgIHBsYXlTZngoJ3N0YXInLCB7IHZvbHVtZTogMC43NSB9KTtcbiAgfVxuXG4gIHB1YmxpYyBvcGVuUmFua2luZ01vZGFsKCk6IHZvaWQge1xuICAgIGNvbnN0IGVudHJpZXMgPSBnZXRSYW5raW5nKCk7XG4gICAgY29uc3QgaGlnaGxpZ2h0SWQgPSB0aGlzLmhpZ2hsaWdodGVkUmFua2luZ0lkID8/IGdldExhc3RTYXZlZFJhbmtpbmdJZCgpO1xuXG4gICAgY29uc3Qgcm93c0h0bWwgPSBlbnRyaWVzXG4gICAgICAubWFwKChlbnRyeSwgaWR4KSA9PiB7XG4gICAgICAgIGNvbnN0IHBvcyA9IGlkeCArIDE7XG4gICAgICAgIGNvbnN0IGlzQ3VycmVudCA9IEJvb2xlYW4oaGlnaGxpZ2h0SWQgJiYgZW50cnkuaWQgPT09IGhpZ2hsaWdodElkKTtcbiAgICAgICAgY29uc3QgbWVkYWwgPVxuICAgICAgICAgIHBvcyA9PT0gMSA/ICdcdUQ4M0VcdURENDcnIDogcG9zID09PSAyID8gJ1x1RDgzRVx1REQ0OCcgOiBwb3MgPT09IDMgPyAnXHVEODNFXHVERDQ5JyA6IGAjJHtwb3N9YDtcbiAgICAgICAgY29uc3QgcmFua0NsYXNzID1cbiAgICAgICAgICBwb3MgPT09IDEgPyAndG9wLTEnIDogcG9zID09PSAyID8gJ3RvcC0yJyA6IHBvcyA9PT0gMyA/ICd0b3AtMycgOiAnJztcbiAgICAgICAgY29uc3Qgcm93Q2xhc3MgPSBbcmFua0NsYXNzLCBpc0N1cnJlbnQgPyAnaXMtY3VycmVudCcgOiAnJ10uZmlsdGVyKEJvb2xlYW4pLmpvaW4oJyAnKTtcbiAgICAgICAgY29uc3QgeW91QmFkZ2UgPSBpc0N1cnJlbnQgPyAnPHNwYW4gY2xhc3M9XCJyYW5raW5nLXlvdS1iYWRnZVwiPlRcdTAwREE8L3NwYW4+JyA6ICcnO1xuXG4gICAgICAgIHJldHVybiBgPHRyIGNsYXNzPVwiJHtyb3dDbGFzc31cIiBkYXRhLWVudHJ5LWlkPVwiJHtlc2NhcGVIdG1sKGVudHJ5LmlkKX1cIj5cbiAgICAgICAgICA8dGQgY2xhc3M9XCJjb2wtcG9zXCI+PHNwYW4gY2xhc3M9XCJyYW5rLXBpbGxcIj4ke21lZGFsfTwvc3Bhbj48L3RkPlxuICAgICAgICAgIDx0ZCBjbGFzcz1cImNvbC1uYW1lXCI+PHNwYW4gY2xhc3M9XCJyYW5rLW5hbWUtdGV4dFwiPiR7ZXNjYXBlSHRtbChlbnRyeS5uYW1lKX08L3NwYW4+JHt5b3VCYWRnZX08L3RkPlxuICAgICAgICAgIDx0ZCBjbGFzcz1cImNvbC1udW0gY29sLW1hbmdvZXNcIj4ke2VudHJ5Lm1hbmdvZXN9PC90ZD5cbiAgICAgICAgICA8dGQgY2xhc3M9XCJjb2wtbnVtIGNvbC1uZXN0c1wiPiR7ZW50cnkubmVzdHN9PC90ZD5cbiAgICAgICAgICA8dGQgY2xhc3M9XCJjb2wtbnVtIGNvbC1sZXZlbFwiPk52LiAke2VudHJ5LmxldmVsfTwvdGQ+XG4gICAgICAgIDwvdHI+YDtcbiAgICAgIH0pXG4gICAgICAuam9pbignJyk7XG5cbiAgICB0aGlzLnJhbmtpbmdUYm9keS5pbm5lckhUTUwgPSByb3dzSHRtbDtcbiAgICB0aGlzLm1vZGFsUmFua2luZy5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcblxuICAgIGlmIChoaWdobGlnaHRJZCkge1xuICAgICAgY29uc3QgY3VycmVudFJvdyA9IHRoaXMucmFua2luZ1Rib2R5LnF1ZXJ5U2VsZWN0b3IoJ3RyLmlzLWN1cnJlbnQnKTtcbiAgICAgIGlmIChjdXJyZW50Um93ICYmIHR5cGVvZiBjdXJyZW50Um93LnNjcm9sbEludG9WaWV3ID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgIGN1cnJlbnRSb3cuc2Nyb2xsSW50b1ZpZXcoeyBibG9jazogJ2NlbnRlcicsIGJlaGF2aW9yOiAnc21vb3RoJyB9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgY2xvc2VSYW5raW5nTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbFJhbmtpbmcuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgc3luY011dGVCdXR0b24oKTogdm9pZCB7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gaXNNdXRlZCgpID8gJ1NpbGVuY2lvJyA6ICdTb25pZG8nO1xuICB9XG5cbiAgcHVibGljIHJlZnJlc2hUaXRsZVN0YXRzKCk6IHZvaWQge1xuICAgIGNvbnN0IHNhdmUgPSBnZXRTYXZlKCk7XG4gICAgaWYgKHNhdmUuY3VycmVudFJ1bkxldmVsID4gMSkge1xuICAgICAgdGhpcy5idG5QbGF5LnRleHRDb250ZW50ID0gYENvbnRpbnVhciAoTnYuICR7c2F2ZS5jdXJyZW50UnVuTGV2ZWx9KWA7XG4gICAgICB0aGlzLmJ0bk5ld1J1bi5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5idG5QbGF5LnRleHRDb250ZW50ID0gJ1x1MDBBMUp1Z2FyISc7XG4gICAgICB0aGlzLmJ0bk5ld1J1bi5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2hvd1RpdGxlKCk6IHZvaWQge1xuICAgIHRoaXMucmVmcmVzaFRpdGxlU3RhdHMoKTtcbiAgICB0aGlzLnRpdGxlU2NyZWVuLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMudWlSb290LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMubW9kYWxSZXN1bHQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5tb2RhbFJhbmtpbmcuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgc2hvd0dhbWVwbGF5KCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVTY3JlZW4uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy51aVJvb3QuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5tb2RhbFJlc3VsdC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLm1vZGFsUmFua2luZy5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBoaWRlQWxsTW9kYWxzKCk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxSZXN1bHQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5tb2RhbFJhbmtpbmcuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgaXNNb2RhbE9wZW4oKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIChcbiAgICAgICF0aGlzLnRpdGxlU2NyZWVuLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykgfHxcbiAgICAgICF0aGlzLm1vZGFsUmVzdWx0LmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykgfHxcbiAgICAgICF0aGlzLm1vZGFsUmFua2luZy5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpXG4gICAgKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVIdWQobGV2ZWw6IExldmVsQ29uZmlnLCBzdGF0ZTogR2FtZVN0YXRlU25hcHNob3QpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZExldmVsTmFtZS50ZXh0Q29udGVudCA9IGBOaXZlbCAke2xldmVsLmlkfWA7XG5cbiAgICB0aGlzLmh1ZExpdmVzLmlubmVySFRNTCA9IHRoaXMucmVuZGVySGVhcnRzSHRtbChzdGF0ZS5saXZlcywgc3RhdGUubWF4TGl2ZXMpO1xuICAgIGlmICh0aGlzLmxhc3RMaXZlc1Nob3duICE9PSBudWxsICYmIHN0YXRlLmxpdmVzIDwgdGhpcy5sYXN0TGl2ZXNTaG93bikge1xuICAgICAgdGhpcy5odWRMaXZlc0NhcmQuY2xhc3NMaXN0LnJlbW92ZSgnaHVydCcsICdoZWFsZWQnKTtcbiAgICAgIHZvaWQgdGhpcy5odWRMaXZlc0NhcmQub2Zmc2V0V2lkdGg7XG4gICAgICB0aGlzLmh1ZExpdmVzQ2FyZC5jbGFzc0xpc3QuYWRkKCdodXJ0Jyk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmxhc3RMaXZlc1Nob3duICE9PSBudWxsICYmIHN0YXRlLmxpdmVzID4gdGhpcy5sYXN0TGl2ZXNTaG93bikge1xuICAgICAgdGhpcy5odWRMaXZlc0NhcmQuY2xhc3NMaXN0LnJlbW92ZSgnaHVydCcsICdoZWFsZWQnKTtcbiAgICAgIHZvaWQgdGhpcy5odWRMaXZlc0NhcmQub2Zmc2V0V2lkdGg7XG4gICAgICB0aGlzLmh1ZExpdmVzQ2FyZC5jbGFzc0xpc3QuYWRkKCdoZWFsZWQnKTtcbiAgICB9XG4gICAgdGhpcy5sYXN0TGl2ZXNTaG93biA9IHN0YXRlLmxpdmVzO1xuXG4gICAgaWYgKHRoaXMubGFzdFBvcnRyYWl0U3RhdGUgIT09IHN0YXRlLnBvcnRyYWl0U3RhdGUpIHtcbiAgICAgIHRoaXMubGFzdFBvcnRyYWl0U3RhdGUgPSBzdGF0ZS5wb3J0cmFpdFN0YXRlO1xuICAgICAgdGhpcy5odWRQb3J0cmFpdC5zcmMgPSBQT1JUUkFJVF9BU1NFVFNbc3RhdGUucG9ydHJhaXRTdGF0ZV07XG4gICAgICB0aGlzLmh1ZFBvcnRyYWl0LmFsdCA9IFBPUlRSQUlUX0FMVFNbc3RhdGUucG9ydHJhaXRTdGF0ZV07XG4gICAgICB0aGlzLmh1ZExpdmVzQ2FyZC5kYXRhc2V0Lm1vb2QgPSBzdGF0ZS5wb3J0cmFpdFN0YXRlO1xuICAgICAgdGhpcy5odWRMaXZlc0NhcmQuY2xhc3NMaXN0LnJlbW92ZSgnbW9vZC1wb3AnKTtcbiAgICAgIHZvaWQgdGhpcy5odWRMaXZlc0NhcmQub2Zmc2V0V2lkdGg7XG4gICAgICB0aGlzLmh1ZExpdmVzQ2FyZC5jbGFzc0xpc3QuYWRkKCdtb29kLXBvcCcpO1xuICAgIH1cblxuICAgIGNvbnN0IGJhc2VXaW5kID0gbGV2ZWwud2VhdGhlciA9PT0gJ3N1bm55JyA/IDAgOiBsZXZlbC53aW5kQWNjZWw7XG4gICAgY29uc3QgaXNHdXN0ID0gc3RhdGUud2luZEd1c3RBY3RpdmU7XG4gICAgY29uc3QgZWZmZWN0aXZlV2luZCA9IGlzR3VzdCA/IDIyMCA6IGJhc2VXaW5kO1xuICAgIGNvbnN0IGFic1dpbmQgPSBNYXRoLmFicyhlZmZlY3RpdmVXaW5kKTtcbiAgICBjb25zdCBpc0NhbG0gPSAhaXNHdXN0ICYmIGFic1dpbmQgPCAwLjU7XG5cbiAgICBsZXQgd2luZFN0YXRlOiAnY2FsbScgfCAnbGlnaHQnIHwgJ21lZGl1bScgfCAnc3Ryb25nJyB8ICdndXN0JyA9ICdjYWxtJztcbiAgICBsZXQgd2luZERpcjogJ25vbmUnIHwgJ2xlZnQnIHwgJ3JpZ2h0JyA9ICdub25lJztcbiAgICBsZXQgd2luZExhYmVsID0gJ1NpbiB2aWVudG8nO1xuICAgIGxldCBhcmlhV2luZCA9ICdTaW4gdmllbnRvJztcblxuICAgIGlmIChpc0d1c3QpIHtcbiAgICAgIHdpbmRTdGF0ZSA9ICdndXN0JztcbiAgICAgIHdpbmREaXIgPSAncmlnaHQnO1xuICAgICAgd2luZExhYmVsID0gJ1JcdTAwRTFmYWdhJztcbiAgICAgIGFyaWFXaW5kID0gJ1JcdTAwRTFmYWdhIGRlIHZpZW50byBoYWNpYSBsYSBkZXJlY2hhJztcbiAgICB9IGVsc2UgaWYgKCFpc0NhbG0pIHtcbiAgICAgIHdpbmREaXIgPSBlZmZlY3RpdmVXaW5kID4gMCA/ICdyaWdodCcgOiAnbGVmdCc7XG4gICAgICBjb25zdCBkaXJXb3JkID0gd2luZERpciA9PT0gJ3JpZ2h0JyA/ICdsYSBkZXJlY2hhJyA6ICdsYSBpenF1aWVyZGEnO1xuXG4gICAgICBpZiAoYWJzV2luZCA8IDIyKSB7XG4gICAgICAgIHdpbmRTdGF0ZSA9ICdsaWdodCc7XG4gICAgICAgIHdpbmRMYWJlbCA9ICdTdWF2ZSc7XG4gICAgICB9IGVsc2UgaWYgKGFic1dpbmQgPCAzNCkge1xuICAgICAgICB3aW5kU3RhdGUgPSAnbWVkaXVtJztcbiAgICAgICAgd2luZExhYmVsID0gJ01vZGVyYWRvJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHdpbmRTdGF0ZSA9ICdzdHJvbmcnO1xuICAgICAgICB3aW5kTGFiZWwgPSAnRnVlcnRlJztcbiAgICAgIH1cbiAgICAgIGFyaWFXaW5kID0gYFZpZW50byAke3dpbmRMYWJlbC50b0xvd2VyQ2FzZSgpfSBoYWNpYSAke2RpcldvcmR9YDtcbiAgICB9XG5cbiAgICB0aGlzLmh1ZFdpbmRQaWxsLmRhdGFzZXQud2luZFN0YXRlID0gd2luZFN0YXRlO1xuICAgIHRoaXMuaHVkV2luZFBpbGwuZGF0YXNldC53aW5kRGlyID0gd2luZERpcjtcbiAgICB0aGlzLmh1ZFdpbmRQaWxsLnNldEF0dHJpYnV0ZSgnYXJpYS1sYWJlbCcsIGFyaWFXaW5kKTtcbiAgICB0aGlzLmh1ZFdpbmRQaWxsLnRpdGxlID0gYXJpYVdpbmQ7XG4gICAgdGhpcy5odWRXaW5kLnRleHRDb250ZW50ID0gd2luZExhYmVsO1xuXG4gICAgY29uc3Qga25vY2tlZCA9IHN0YXRlLm1hbmdvZXNLbm9ja2VkO1xuICAgIHRoaXMuaHVkTWFuZ29lcy50ZXh0Q29udGVudCA9IGAke2tub2NrZWR9LyR7c3RhdGUubWFuZ29lc1RvdGFsfWA7XG4gICAgdGhpcy5yZW5kZXJNYW5nb0ljb25zKGtub2NrZWQsIHN0YXRlLm1hbmdvZXNUb3RhbCwgbGV2ZWwuaWQpO1xuXG4gICAgLy8gQm90dG9tLWNlbnRlciBzdG9uZSBhbW1vIGJhclxuICAgIHRoaXMuaHVkU3RvbmVzLnRleHRDb250ZW50ID0gYHgke3N0YXRlLnN0b25lc1JlbWFpbmluZ31gO1xuICAgIHRoaXMuaHVkQW1tb1RyYXkuY2xhc3NMaXN0LnRvZ2dsZSgnbG93Jywgc3RhdGUuc3RvbmVzUmVtYWluaW5nID09PSAxKTtcbiAgICB0aGlzLmh1ZEFtbW9UcmF5LmNsYXNzTGlzdC50b2dnbGUoJ2VtcHR5Jywgc3RhdGUuc3RvbmVzUmVtYWluaW5nIDw9IDApO1xuICAgIHRoaXMuaHVkQW1tb1RyYXkuY2xhc3NMaXN0LnRvZ2dsZSgnZXhwbG9zaXZlLWFybWVkJywgc3RhdGUuZXhwbG9zaXZlQXJtZWQpO1xuICAgIHRoaXMucmVuZGVyU3RvbmVJY29ucyhzdGF0ZS5zdG9uZXNSZW1haW5pbmcsIGxldmVsLnN0b25lcywgc3RhdGUuZXhwbG9zaXZlQXJtZWQpO1xuXG4gICAgLy8gQm90dG9tLWNlbnRlciBNT0JBL0RvdGEgMi1zdHlsZSBhYmlsaXR5IHNsb3RzIChRLCBXLCBFLCBSKVxuICAgIHRoaXMucHVFeHBsb3NpdmVDb3VudC50ZXh0Q29udGVudCA9IFN0cmluZyhzdGF0ZS5wb3dlclVwcy5leHBsb3NpdmUpO1xuICAgIHRoaXMucHVXaW5kQ291bnQudGV4dENvbnRlbnQgPSBTdHJpbmcoc3RhdGUucG93ZXJVcHMud2luZCk7XG4gICAgdGhpcy5wdVNtb2tlQ291bnQudGV4dENvbnRlbnQgPSBTdHJpbmcoc3RhdGUucG93ZXJVcHMuc21va2UpO1xuICAgIHRoaXMucHVVbHRpbWF0ZUNvdW50LnRleHRDb250ZW50ID0gU3RyaW5nKHN0YXRlLnBvd2VyVXBzLnVsdGltYXRlKTtcblxuICAgIHRoaXMucHVFeHBsb3NpdmVCdG4uZGlzYWJsZWQgPVxuICAgICAgKHN0YXRlLnBvd2VyVXBzLmV4cGxvc2l2ZSA8PSAwIHx8IHN0YXRlLnN0b25lc1JlbWFpbmluZyA8PSAwKSAmJiAhc3RhdGUuZXhwbG9zaXZlQXJtZWQ7XG4gICAgdGhpcy5wdUV4cGxvc2l2ZUJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzdGF0ZS5leHBsb3NpdmVBcm1lZCk7XG5cbiAgICB0aGlzLnB1V2luZEJ0bi5kaXNhYmxlZCA9IHN0YXRlLnBvd2VyVXBzLndpbmQgPD0gMCAmJiAhc3RhdGUud2luZEd1c3RBY3RpdmU7XG4gICAgdGhpcy5wdVdpbmRCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc3RhdGUud2luZEd1c3RBY3RpdmUpO1xuXG4gICAgdGhpcy5wdVNtb2tlQnRuLmRpc2FibGVkID0gc3RhdGUucG93ZXJVcHMuc21va2UgPD0gMCAmJiAhc3RhdGUuc21va2VBY3RpdmU7XG4gICAgdGhpcy5wdVNtb2tlQnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHN0YXRlLnNtb2tlQWN0aXZlKTtcbiAgICBpZiAoc3RhdGUuc21va2VBY3RpdmUgJiYgc3RhdGUuc21va2VSZW1haW5pbmcgPiAwKSB7XG4gICAgICB0aGlzLnB1U21va2VUaW1lci50ZXh0Q29udGVudCA9IGAke3N0YXRlLnNtb2tlUmVtYWluaW5nfXNgO1xuICAgICAgdGhpcy5wdVNtb2tlVGltZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucHVTbW9rZVRpbWVyLnRleHRDb250ZW50ID0gJyc7XG4gICAgICB0aGlzLnB1U21va2VUaW1lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICB0aGlzLnB1VWx0aW1hdGVCdG4uZGlzYWJsZWQgPSBzdGF0ZS5wb3dlclVwcy51bHRpbWF0ZSA8PSAwICYmICFzdGF0ZS51bHRpbWF0ZUFjdGl2ZTtcbiAgICB0aGlzLnB1VWx0aW1hdGVCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc3RhdGUudWx0aW1hdGVBY3RpdmUpO1xuICB9XG5cbiAgcHVibGljIHNob3dSZXN1bHQocmVzdWx0OiBMZXZlbFJlc3VsdCk6IHZvaWQge1xuICAgIHRoaXMucmVzdWx0VGl0bGUuY2xhc3NMaXN0LnRvZ2dsZSgnZ2FtZW92ZXInLCByZXN1bHQuaXNHYW1lT3Zlcik7XG4gICAgdGhpcy5yZXN1bHRDYXJkLmNsYXNzTGlzdC50b2dnbGUoJ2dhbWVvdmVyLWNhcmQnLCByZXN1bHQuaXNHYW1lT3Zlcik7XG5cbiAgICBpZiAocmVzdWx0LmlzR2FtZU92ZXIpIHtcbiAgICAgIHRoaXMuY3VycmVudEdhbWVPdmVyUmVzdWx0ID0gcmVzdWx0O1xuICAgICAgdGhpcy5jdXJyZW50UnVuU2F2ZWQgPSBmYWxzZTtcblxuICAgICAgdGhpcy5yZXN1bHRUaXRsZS50ZXh0Q29udGVudCA9ICdcdTAwQTFGSU4gREUgTEEgUEFSVElEQSEnO1xuICAgICAgdGhpcy5yZXN1bHRTdWJ0aXRsZS50ZXh0Q29udGVudCA9XG4gICAgICAgIHJlc3VsdC5sb3NzUmVhc29uID09PSAnd2FzcF9zdGluZydcbiAgICAgICAgICA/ICdcdTAwQTFMYXMgYXZpc3BhcyB0ZSBwaWNhcm9uIHkgdGUgcXVlZGFzdGUgc2luIHZpZGFzISdcbiAgICAgICAgICA6ICdUZSBxdWVkYXN0ZSBzaW4gcGllZHJhcyB5IHBlcmRpc3RlIHR1IFx1MDBGQWx0aW1hIHZpZGEuJztcblxuICAgICAgdGhpcy5yZXN1bHRTdGFycy5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMucmVzdWx0TGl2ZXMuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnJlc3VsdEJyZWFrZG93bi5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuZ2FtZW92ZXJQYW5lbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcblxuICAgICAgdGhpcy5nb1RvdGFsTWFuZ29lcy50ZXh0Q29udGVudCA9IFN0cmluZyhyZXN1bHQudG90YWxSdW5NYW5nb2VzKTtcbiAgICAgIHRoaXMuZ29Ub3RhbE5lc3RzLnRleHRDb250ZW50ID0gU3RyaW5nKHJlc3VsdC50b3RhbFJ1bk5lc3RzKTtcbiAgICAgIHRoaXMuZ29MZXZlbFJlYWNoZWQudGV4dENvbnRlbnQgPSBgTml2ZWwgJHtyZXN1bHQubGV2ZWxJZH1gO1xuICAgICAgdGhpcy5nb0xpdmVzQ2hpcC5pbm5lckhUTUwgPSBgPHNwYW4gY2xhc3M9XCJoZWFydHMtcm93XCI+JHt0aGlzLnJlbmRlckhlYXJ0c0h0bWwoMCwgcmVzdWx0Lm1heExpdmVzKX08L3NwYW4+PHNwYW4+MCB2aWRhczwvc3Bhbj5gO1xuXG4gICAgICB0aGlzLmdvUGxheWVyTmFtZUlucHV0LnZhbHVlID0gJyc7XG4gICAgICB0aGlzLmdvUGxheWVyTmFtZUlucHV0LmRpc2FibGVkID0gZmFsc2U7XG4gICAgICB0aGlzLmJ0blNhdmVSYW5raW5nLmRpc2FibGVkID0gZmFsc2U7XG4gICAgICB0aGlzLmJ0blNhdmVSYW5raW5nLnRleHRDb250ZW50ID0gJ0d1YXJkYXInO1xuICAgICAgdGhpcy5idG5TYXZlUmFua2luZy5jbGFzc0xpc3QucmVtb3ZlKCdzYXZlZCcpO1xuICAgICAgdGhpcy5nb1NhdmVTdGF0dXMudGV4dENvbnRlbnQgPSAnJztcbiAgICAgIHRoaXMuZ29TYXZlU3RhdHVzLmNsYXNzTGlzdC5yZW1vdmUoJ2Vycm9yJywgJ3N1Y2Nlc3MnKTtcblxuICAgICAgdGhpcy5idG5OZXh0TGV2ZWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmJ0blJlcGxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuYnRuUmVzdGFydFJ1bi5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuYnRuUmVzdGFydFJ1bi50ZXh0Q29udGVudCA9ICdKdWdhciBkZSBudWV2byc7XG4gICAgICB0aGlzLmJ0blJlc3VsdFJhbmtpbmcuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmJ0blJlc3VsdE1lbnUudGV4dENvbnRlbnQgPSAnTWVuXHUwMEZBJztcblxuICAgICAgdGhpcy5tb2RhbFJlc3VsdC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLmN1cnJlbnRHYW1lT3ZlclJlc3VsdCA9IG51bGw7XG4gICAgdGhpcy5nYW1lb3ZlclBhbmVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMucmVzdWx0QnJlYWtkb3duLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgaWYgKHJlc3VsdC53b24pIHtcbiAgICAgIHRoaXMucmVzdWx0VGl0bGUudGV4dENvbnRlbnQgPSBgXHUwMEExTml2ZWwgJHtyZXN1bHQubGV2ZWxJZH0gQ29tcGxldGFkbyFgO1xuICAgICAgdGhpcy5yZXN1bHRTdWJ0aXRsZS50ZXh0Q29udGVudCA9XG4gICAgICAgIHJlc3VsdC5zdGFycyA9PT0gM1xuICAgICAgICAgID8gJ1x1MDBBMVB1bnRlclx1MDBFRGEgcGVyZmVjdGEhIFByZXBcdTAwRTFyYXRlIHBhcmEgdW4gcmV0byBtYXlvci4nXG4gICAgICAgICAgOiByZXN1bHQuc3RhcnMgPT09IDJcbiAgICAgICAgICAgID8gJ1x1MDBBMU11eSBidWVuIHRpcm8hIEludGVudGEgYWhvcnJhciBtXHUwMEUxcyBwaWVkcmFzIHBhcmEgM1x1MjYwNS4nXG4gICAgICAgICAgICA6ICdcdTAwQTFMbyBsb2dyYXN0ZSEgQWZpbmEgdHUgYXJjbyBwYXJhIGNvbnNlZ3VpciBtXHUwMEUxcyBlc3RyZWxsYXMuJztcbiAgICAgIHRoaXMucmVzdWx0U3RhcnMuaW5uZXJIVE1MID0gWzEsIDIsIDNdXG4gICAgICAgIC5tYXAoKG4pID0+IGA8c3BhbiBjbGFzcz1cIiR7biA8PSByZXN1bHQuc3RhcnMgPyAnbGl0JyA6ICcnfVwiPlx1MjYwNTwvc3Bhbj5gKVxuICAgICAgICAuam9pbignJyk7XG4gICAgICB0aGlzLnJlc3VsdFN0YXJzLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5yZXN1bHRMaXZlcy5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5yZXN1bHRUaXRsZS50ZXh0Q29udGVudCA9IGBcdTAwQTFTaW4gUGllZHJhcyEgKE5pdmVsICR7cmVzdWx0LmxldmVsSWR9KWA7XG4gICAgICB0aGlzLnJlc3VsdFN1YnRpdGxlLnRleHRDb250ZW50ID0gYEZhbHRhcm9uICR7cmVzdWx0Lm1hbmdvZXNSZW1haW5pbmd9ICR7XG4gICAgICAgIHJlc3VsdC5tYW5nb2VzUmVtYWluaW5nID09PSAxID8gJ21hbmdvJyA6ICdtYW5nb3MnXG4gICAgICB9IHBvciBkZXJyaWJhci4gUGVyZGlzdGUgMSB2aWRhLmA7XG4gICAgICB0aGlzLnJlc3VsdFN0YXJzLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgY29uc3QgbGl2ZXNMYWJlbCA9XG4gICAgICAgIHJlc3VsdC5saXZlc1JlbWFpbmluZyA9PT0gMVxuICAgICAgICAgID8gJ1x1MDBBMVRlIHF1ZWRhIDEgdmlkYSEnXG4gICAgICAgICAgOiBgVGUgcXVlZGFuICR7cmVzdWx0LmxpdmVzUmVtYWluaW5nfSB2aWRhc2A7XG4gICAgICB0aGlzLnJlc3VsdExpdmVzLmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cImhlYXJ0cy1yb3dcIj4ke3RoaXMucmVuZGVySGVhcnRzSHRtbChyZXN1bHQubGl2ZXNSZW1haW5pbmcsIHJlc3VsdC5tYXhMaXZlcyl9PC9zcGFuPjxzcGFuPiR7bGl2ZXNMYWJlbH08L3NwYW4+YDtcbiAgICAgIHRoaXMucmVzdWx0TGl2ZXMuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgY29uc3QgbmVzdHNTdW1tYXJ5ID1cbiAgICAgIHJlc3VsdC5uZXN0c1RvdGFsID4gMCA/IGAke3Jlc3VsdC5uZXN0c0Rlc3Ryb3llZH0gLyAke3Jlc3VsdC5uZXN0c1RvdGFsfWAgOiAnMCc7XG5cbiAgICBjb25zdCByb3dzOiBzdHJpbmdbXSA9IFtcbiAgICAgIGA8ZGl2IGNsYXNzPVwic2NvcmUtcm93XCI+PHNwYW4+TWFuZ29zIGRlcnJpYmFkb3M8L3NwYW4+PHNwYW4+JHtyZXN1bHQubWFuZ29lc0tub2NrZWR9IC8gJHtyZXN1bHQubWFuZ29lc1RvdGFsfTwvc3Bhbj48L2Rpdj5gLFxuICAgICAgYDxkaXYgY2xhc3M9XCJzY29yZS1yb3dcIj48c3Bhbj5OaWRvcyBkZXN0cnVpZG9zPC9zcGFuPjxzcGFuPiR7bmVzdHNTdW1tYXJ5fTwvc3Bhbj48L2Rpdj5gLFxuICAgIF07XG4gICAgdGhpcy5yZXN1bHRCcmVha2Rvd24uaW5uZXJIVE1MID0gcm93cy5qb2luKCcnKTtcblxuICAgIHRoaXMuYnRuTmV4dExldmVsLnRleHRDb250ZW50ID0gYE5pdmVsICR7cmVzdWx0LmxldmVsSWQgKyAxfSBcdTIxOTJgO1xuICAgIHRoaXMuYnRuTmV4dExldmVsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFyZXN1bHQud29uKTtcbiAgICB0aGlzLmJ0blJlc3RhcnRSdW4uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5idG5SZXN1bHRSYW5raW5nLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuYnRuUmVwbGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuYnRuUmVwbGF5LnRleHRDb250ZW50ID0gcmVzdWx0LndvbiA/ICdSZXBldGlyJyA6ICdSZWludGVudGFyJztcbiAgICB0aGlzLmJ0blJlc3VsdE1lbnUudGV4dENvbnRlbnQgPSAnSW5pY2lvJztcblxuICAgIHRoaXMubW9kYWxSZXN1bHQuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjs7O0FDQVosTUFBTSxZQUFZOzs7QUNFbEIsTUFBTSxjQUFjO0FBQ3BCLE1BQU0sZUFBZTtBQUNyQixNQUFNLFdBQVc7QUFDakIsTUFBTSxXQUFXO0FBQ2pCLE1BQU0saUJBQWlCO0FBQ3ZCLE1BQU0saUJBQWlCO0FBRTlCLE1BQU0sY0FBYyxXQUFXO0FBQy9CLE1BQU0sbUJBQW1CLE9BQU87QUFFaEMsV0FBUyxVQUFVLEtBQWEsS0FBcUI7QUFDbkQsV0FBTyxNQUFNLEtBQUssT0FBTyxLQUFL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Y0FBTSxTQUFTLG1CQUFtQjtBQUNsQyxjQUFNLGFBQWEsSUFBSSxPQUFPO0FBQzlCLFlBQUksS0FBSyxJQUFJLFdBQVcsTUFBTSxPQUFPLFVBQVUsSUFBSSxNQUFPO0FBQ3hELHFCQUFXLE1BQU0sUUFBUSxVQUFVO0FBQUEsUUFDckM7QUFDQSxZQUNFLFdBQVcsTUFBTSxVQUFVLE9BQU8sZUFDbEMsV0FBVyxNQUFNLFdBQVcsT0FBTyxjQUNuQztBQUNBLHFCQUFXLE1BQU0sT0FBTyxPQUFPLGFBQWEsT0FBTyxZQUFZO0FBQUEsUUFDakU7QUFDQSxtQkFBVyxNQUFNLGFBQWE7QUFBQSxNQUNoQztBQUFBLElBQ0YsQ0FBQztBQUVELFVBQU0sU0FBcUI7QUFBQSxNQUN6QixJQUFJLFFBQVE7QUFDVixlQUFPLFVBQVUsaUJBQWlCO0FBQUEsTUFDcEM7QUFBQSxNQUNBLElBQUksTUFBTSxJQUFJO0FBQUEsTUFFZDtBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsRUFBRSxDQUFDO0FBQ2xELGNBQU0sS0FBSyxVQUFVO0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixvQkFBVSxlQUFlLEVBQUU7QUFBQSxRQUM3QjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFFBQVE7QUFDTixrQkFBVSxVQUFVLElBQUk7QUFBQSxNQUMxQjtBQUFBLE1BQ0EsU0FBUztBQUNQLGtCQUFVLFVBQVUsS0FBSztBQUFBLE1BQzNCO0FBQUEsTUFDQSxXQUFXLFNBQWlCO0FBQzFCLFdBQUcsYUFBYTtBQUNoQixrQkFBVSxVQUFVLFNBQVMsV0FBVyxLQUFLO0FBQUEsTUFDL0M7QUFBQSxNQUNBLFNBQVMsSUFBWSxJQUFZO0FBQy9CLGVBQU8sVUFBVSxTQUFTLElBQUksRUFBRTtBQUFBLE1BQ2xDO0FBQUEsTUFDQSxXQUFXLE1BQW1CO0FBQzVCLGVBQU8sVUFBVSxXQUFXLElBQUk7QUFBQSxNQUNsQztBQUFBLE1BQ0EsbUJBQW1CO0FBQ2pCLGVBQU8sVUFBVSxpQkFBaUI7QUFBQSxNQUNwQztBQUFBLE1BQ0Esb0JBQW9CO0FBQ2xCLGVBQU8sVUFBVSxrQkFBa0I7QUFBQSxNQUNyQztBQUFBLE1BQ0EsU0FBUyxPQUFlO0FBQ3RCLGtCQUFVLFNBQVMsS0FBSztBQUFBLE1BQzFCO0FBQUEsTUFDQSxjQUFjO0FBQ1osZUFBTyxtQkFBbUI7QUFBQSxNQUM1QjtBQUFBLElBQ0Y7QUFFQSxXQUFPLE9BQU87QUFBQSxFQUNoQjtBQUVBLE9BQUssVUFBVTsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJsb2FkZWQiLCAibG9hZGVkIiwgImxvY2FsWCIsICJsb2NhbFkiLCAiUGhhc2VyIiwgImxhYmVsIiwgImhhbmRQb3MiLCAiZGlzdCIsICJwdWxsUmF0aW8iLCAiUGhhc2VyIl0KfQo=
