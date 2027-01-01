const MAX_RANKING_ENTRIES = 50;
const RANKING_API_PATH = '/api/ranking';

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: JSON_HEADERS,
  });
}

function sanitizePlayerName(raw) {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 12)
    .toUpperCase();
}

function sanitizeInt(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.floor(n)));
}

function mapRow(row) {
  return {
    id: String(row.id),
    name: String(row.name),
    mangoes: Number(row.mangoes),
    nests: Number(row.nests),
    level: Number(row.level),
    createdAt: Number(row.createdAt),
    isSeed: Boolean(row.isSeed),
  };
}

async function fetchTopRankings(db) {
  const { results } = await db
    .prepare(
      `SELECT id, name, mangoes, nests, level, created_at AS createdAt, is_seed AS isSeed
       FROM rankings
       ORDER BY mangoes DESC, nests DESC, level DESC, created_at DESC
       LIMIT ?1`
    )
    .bind(MAX_RANKING_ENTRIES)
    .all();

  return (results || []).map(mapRow);
}

async function handleGetRanking(env) {
  const entries = await fetchTopRankings(env.DB);
  return jsonResponse({ entries });
}

async function handlePostRanking(request, env) {
  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'JSON inválido.' }, 400);
  }

  if (!body || typeof body !== 'object') {
    return jsonResponse({ error: 'Cuerpo de solicitud inválido.' }, 400);
  }

  const name = sanitizePlayerName(body.name);
  if (!name) {
    return jsonResponse({ error: 'Escribe tu nombre (máx. 12 letras).' }, 400);
  }

  const mangoes = sanitizeInt(body.mangoes, 0, 100000, 0);
  const nests = sanitizeInt(body.nests, 0, 100000, 0);
  const level = sanitizeInt(body.level, 1, 10000, 1);
  const createdAt = Date.now();
  const id = `p-${createdAt}-${crypto.randomUUID().slice(0, 8)}`;

  await env.DB
    .prepare(
      `INSERT INTO rankings (id, name, mangoes, nests, level, created_at, is_seed)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, 0)`
    )
    .bind(id, name, mangoes, nests, level, createdAt)
    .run();

  const rankRow = await env.DB
    .prepare(
      `SELECT COUNT(*) + 1 AS rank
       FROM rankings
       WHERE mangoes > ?1
          OR (mangoes = ?1 AND nests > ?2)
          OR (mangoes = ?1 AND nests = ?2 AND level > ?3)
          OR (mangoes = ?1 AND nests = ?2 AND level = ?3 AND created_at > ?4)`
    )
    .bind(mangoes, nests, level, createdAt)
    .first();

  const list = await fetchTopRankings(env.DB);
  const entry = {
    id,
    name,
    mangoes,
    nests,
    level,
    createdAt,
    isSeed: false,
  };
  const rank = Number(rankRow?.rank) || list.findIndex((item) => item.id === id) + 1 || list.length + 1;

  console.log(
    JSON.stringify({
      event: 'ranking_saved',
      id,
      mangoes,
      nests,
      level,
      rank,
    })
  );

  return jsonResponse({ entry, rank, list }, 201);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === RANKING_API_PATH) {
      if (request.method === 'OPTIONS') {
        return new Response(null, { status: 204, headers: JSON_HEADERS });
      }

      try {
        if (request.method === 'GET') {
          return await handleGetRanking(env);
        }
        if (request.method === 'POST') {
          return await handlePostRanking(request, env);
        }
        return jsonResponse({ error: 'Método no permitido.' }, 405);
      } catch (err) {
        console.error(
          JSON.stringify({
            event: 'ranking_api_error',
            method: request.method,
            path: url.pathname,
            message: err instanceof Error ? err.message : String(err),
          })
        );
        return jsonResponse({ error: 'Error interno del servidor.' }, 500);
      }
    }

    if (url.pathname.startsWith('/api/')) {
      return jsonResponse({ error: 'Endpoint no encontrado.' }, 404);
    }

    return env.ASSETS.fetch(request);
  },
};
