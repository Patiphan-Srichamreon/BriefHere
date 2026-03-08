/* ============================================================
   BriefHere — unsplash.js
   Unsplash API: search · cache · deduplication
   Loaded before app.js — exposes searchUnsplash()
   ============================================================ */

/* ── Cache config ──────────────────────────────────────────── */
const CACHE_KEY_PREFIX = 'uc_';
const CACHE_MAX_KEYS   = 20;

/* ── Unsplash API base ─────────────────────────────────────── */
const UNSPLASH_API = 'https://api.unsplash.com';

/* ══════════════════════════════════════════════════════════════
   PUBLIC — searchUnsplash(keyword, bustCache?)
   Returns an array of up to CONFIG.IMAGES_REQUESTED unique photos.
   Throws on network failure or non-OK HTTP status.
   ══════════════════════════════════════════════════════════════ */

async function searchUnsplash(keyword, bustCache = false, page = 1) {
  if (!keyword || !keyword.trim()) {
    throw new Error('empty keyword');
  }

  const key     = keyword.trim().toLowerCase();
  const cacheId = page > 1 ? `${key}_p${page}` : key;

  /* ── 1. Check cache first (unless shuffle requested bust) ── */
  if (!bustCache) {
    const cached = getCached(cacheId);
    if (cached) {
      trackEvent('cache_hit', {
        keyword,
        cache_age_minutes: getCacheAgeMinutes(cacheId),
      });
      return cached;
    }
  }

  /* ── 2. Fetch from Unsplash API with timeout ─────────────── */
  const controller = new AbortController();
  const timeout    = setTimeout(() => controller.abort(), CONFIG.API_TIMEOUT_MS);

  let response;
  try {
    response = await fetch(
      `${UNSPLASH_API}/search/photos` +
      `?query=${encodeURIComponent(key)}` +
      `&per_page=${CONFIG.IMAGES_REQUESTED}` +
      `&page=${page}` +
      `&orientation=squarish`,
      {
        headers: { Authorization: `Client-ID ${CONFIG.UNSPLASH_ACCESS_KEY}` },
        signal: controller.signal,
      }
    );
  } catch (err) {
    const isTimeout = err.name === 'AbortError';
    const error     = new Error(isTimeout ? 'timeout' : 'network_error');
    error.status    = 0;
    throw error;
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    const error  = new Error(`http_${response.status}`);
    error.status = response.status;
    throw error;
  }

  /* ── 3. Parse + deduplicate ──────────────────────────────── */
  const data    = await response.json();
  const results = deduplicate(data.results || []);

  if (results.length === 0) {
    throw new Error('no_results');
  }

  /* ── 4. Store in cache ───────────────────────────────────── */
  setCache(cacheId, results);

  trackEvent('moodboard_generated', {
    keyword_used: keyword,
    image_count:  Math.min(results.length, CONFIG.IMAGES_DISPLAYED),
    cache_hit:    false,
  });

  return results;
}

/* ══════════════════════════════════════════════════════════════
   DEDUPLICATION
   ══════════════════════════════════════════════════════════════ */

function deduplicate(photos) {
  const seen   = new Set();
  const unique = [];

  for (const photo of photos) {
    const key = photo.id + photo.urls.regular;
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(photo);
  }

  return unique;
}

/* ══════════════════════════════════════════════════════════════
   CACHE — localStorage with 30-min TTL, max 20 entries
   ══════════════════════════════════════════════════════════════ */

function cacheKey(keyword) {
  return CACHE_KEY_PREFIX + keyword.toLowerCase().replace(/\s+/g, '_');
}

function getCached(keyword) {
  try {
    const raw = localStorage.getItem(cacheKey(keyword));
    if (!raw) return null;
    const { results, timestamp } = JSON.parse(raw);
    if (Date.now() - timestamp > CONFIG.CACHE_TTL_MS) {
      localStorage.removeItem(cacheKey(keyword));
      return null;
    }
    return results;
  } catch {
    return null;
  }
}

function setCache(keyword, results) {
  try {
    // Evict oldest entries when at capacity
    const allKeys = Object.keys(localStorage)
      .filter(k => k.startsWith(CACHE_KEY_PREFIX));

    if (allKeys.length >= CACHE_MAX_KEYS) {
      // Find and remove the oldest entry by timestamp
      let oldest     = Infinity;
      let oldestKey  = allKeys[0];

      for (const k of allKeys) {
        try {
          const { timestamp } = JSON.parse(localStorage.getItem(k));
          if (timestamp < oldest) { oldest = timestamp; oldestKey = k; }
        } catch { oldestKey = k; break; }
      }
      localStorage.removeItem(oldestKey);
    }

    localStorage.setItem(
      cacheKey(keyword),
      JSON.stringify({ results, timestamp: Date.now() })
    );
  } catch {
    // localStorage may be full or blocked — silently skip
  }
}

function getCacheAgeMinutes(keyword) {
  try {
    const raw = localStorage.getItem(cacheKey(keyword));
    if (!raw) return 0;
    const { timestamp } = JSON.parse(raw);
    return Math.round((Date.now() - timestamp) / 60000);
  } catch {
    return 0;
  }
}
