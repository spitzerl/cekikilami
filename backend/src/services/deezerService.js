import { BOT_TRACKS, CURATED_GENRES, GENRE_QUERIES } from '../data/botCatalog.js';
import { DEEZER } from '../config/game.js';
import { normalizeTitle, shuffle, uniqueBy } from '../utils/normalize.js';
import { trackKey } from '../utils/tracks.js';
import { requireAudioUrl, requireCoverUrl } from '../security/media.js';
import { detectAudioExtension, saveUpload } from './uploadService.js';

const cache = new Map();
const recentBotTracks = new Map();

function normalizeTrack(track) {
  if (!track?.preview) return null;
  try {
    // Deezer still returns some CDN URLs in plain HTTP; upgrade before the
    // HTTPS-only allowlist check.
    const preview = String(track.preview).replace(/^http:\/\//i, 'https://');
    const cover = track.album?.cover_medium
      ? String(track.album.cover_medium).replace(/^http:\/\//i, 'https://')
      : null;

    return {
      id: track.id,
      title: typeof track.title === 'string' ? track.title : 'Titre inconnu',
      artist: track.artist?.name || 'Inconnu',
      file_path: requireAudioUrl(preview, 'preview'),
      cover_url: cover ? requireCoverUrl(cover, 'cover') : null,
    };
  } catch {
    return null;
  }
}

async function fetchJson(url) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(DEEZER.timeoutMs),
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`Deezer a répondu ${response.status}`);
  }

  const contentLength = Number(response.headers.get('content-length') || 0);
  if (contentLength > 1_000_000) {
    throw new Error('Réponse Deezer trop volumineuse');
  }

  const text = await response.text();
  if (text.length > 1_000_000) {
    throw new Error('Réponse Deezer trop volumineuse');
  }

  return JSON.parse(text);
}

function readCache(key) {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }
  return entry.value;
}

function writeCache(key, value) {
  if (cache.size >= DEEZER.cacheMaxEntries) {
    const firstKey = cache.keys().next().value;
    if (firstKey !== undefined) cache.delete(firstKey);
  }
  cache.set(key, { value, expiresAt: Date.now() + DEEZER.cacheTtlMs });
}

function pruneRecentBotTracks(now = Date.now()) {
  for (const [key, expiresAt] of recentBotTracks) {
    if (expiresAt <= now) recentBotTracks.delete(key);
  }
}

function isRecentBotTrack(track) {
  const key = trackKey(track);
  if (!key) return false;

  const expiresAt = recentBotTracks.get(key);
  if (!expiresAt) return false;
  if (expiresAt <= Date.now()) {
    recentBotTracks.delete(key);
    return false;
  }
  return true;
}

// Remember which tracks bots already submitted so later sessions do not loop
// on the same handful of songs. The history is bounded and expires.
export function rememberBotTracks(tracks) {
  const expiresAt = Date.now() + DEEZER.botHistoryTtlMs;
  pruneRecentBotTracks();

  for (const track of tracks) {
    const key = trackKey(track);
    if (!key) continue;
    recentBotTracks.delete(key);
    recentBotTracks.set(key, expiresAt);
  }

  while (recentBotTracks.size > DEEZER.botHistoryMaxEntries) {
    const oldestKey = recentBotTracks.keys().next().value;
    if (oldestKey === undefined) break;
    recentBotTracks.delete(oldestKey);
  }
}

export function clearBotTrackHistory() {
  recentBotTracks.clear();
}

export async function searchTracks(query = '', { limit = 25 } = {}) {
  const trimmed = typeof query === 'string' ? query.trim().slice(0, 100) : '';
  const url = trimmed
    ? `https://api.deezer.com/search?q=${encodeURIComponent(trimmed)}&limit=${limit}`
    : `https://api.deezer.com/chart/0/tracks?limit=${limit}`;
  const cacheKey = `search:${url}`;
  const cached = readCache(cacheKey);
  if (cached) return cached;

  const payload = await fetchJson(url);
  const tracks = (Array.isArray(payload?.data) ? payload.data : [])
    .map(normalizeTrack)
    .filter(Boolean)
    .map(({ id, title, artist, file_path, cover_url }) => ({
      id,
      title,
      artist,
      preview: file_path,
      cover: cover_url,
    }));

  writeCache(cacheKey, tracks);
  return tracks;
}

export async function downloadTrackPreview(previewUrl) {
  const safeUrl = requireAudioUrl(previewUrl, 'preview');
  const response = await fetch(safeUrl, {
    signal: AbortSignal.timeout(DEEZER.timeoutMs),
    headers: { Accept: 'audio/mpeg, audio/*;q=0.9' },
  });

  if (!response.ok) {
    throw new Error(`Deezer audio a répondu ${response.status}`);
  }

  const contentLength = Number(response.headers.get('content-length') || 0);
  if (contentLength > DEEZER.previewMaxBytes) {
    throw new Error('Extrait Deezer trop volumineux');
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.length === 0 || buffer.length > DEEZER.previewMaxBytes) {
    throw new Error('Extrait Deezer invalide');
  }
  return buffer;
}

// Deezer preview links are short-lived signed URLs; copy the audio locally so
// a game session can keep playing long after the search that produced it.
export async function saveTrackPreview(previewUrl) {
  const buffer = await downloadTrackPreview(previewUrl);
  const extension = await detectAudioExtension(buffer);
  if (!extension) {
    throw new Error('Format de l’extrait Deezer non supporté');
  }
  return saveUpload(buffer, extension);
}

async function getDeezerGenreArtists(id) {
  const cacheKey = `deezer:genre:${id}:artists`;
  const cached = readCache(cacheKey);
  if (cached) return cached;

  const payload = await fetchJson(`https://api.deezer.com/genre/${id}/artists?limit=25`);
  const artists = (Array.isArray(payload?.data) ? payload.data : [])
    .map((artist) => artist?.name)
    .filter((name) => typeof name === 'string' && name.trim().length > 0);

  writeCache(cacheKey, artists);
  return artists;
}

export async function getDeezerGenres() {
  const cacheKey = 'deezer:genres';
  const cached = readCache(cacheKey);
  if (cached) return cached;

  const payload = await fetchJson('https://api.deezer.com/genre');
  const genres = (Array.isArray(payload?.data) ? payload.data : [])
    .filter((genre) => (
      genre
      && genre.id !== 0 // "Tous" is an aggregate, not a taste.
      && genre.id !== 457 // "Livres audio" is not music.
      && typeof genre.name === 'string'
      && genre.name.trim().length > 0
    ))
    .map((genre) => ({
      key: `deezer:${genre.id}`,
      label: genre.name,
      id: genre.id,
      source: 'deezer',
    }));

  writeCache(cacheKey, genres);
  return genres;
}

// Curated genres bring finer-grained tastes; Deezer's public list adds the
// broader categories it exposes (chanson française, blues, musiques du monde…).
export async function getBotGenres() {
  try {
    const deezerGenres = await getDeezerGenres();
    const curatedLabels = new Set(
      CURATED_GENRES.map((genre) => genre.label.trim().toLowerCase())
    );
    const extraGenres = deezerGenres.filter(
      (genre) => !curatedLabels.has(genre.label.trim().toLowerCase())
    );
    return [...CURATED_GENRES, ...extraGenres];
  } catch (error) {
    console.warn('Genres Deezer indisponibles:', error.message);
    return CURATED_GENRES;
  }
}

async function resolveGenreArtists(genre) {
  if (Array.isArray(genre?.artists) && genre.artists.length > 0) {
    return genre.artists;
  }
  if (genre?.source === 'deezer' && genre.id) {
    try {
      return await getDeezerGenreArtists(genre.id);
    } catch (error) {
      console.warn(`Deezer indisponible pour le genre ${genre.label}:`, error.message);
      return [];
    }
  }
  return GENRE_QUERIES[genre] || [];
}

export async function getBotTracks(
  genre,
  limit,
  deadline = Infinity,
  { buffer = 0 } = {}
) {
  const artists = shuffle(await resolveGenreArtists(genre));
  const maxResults = Math.max(1, limit + buffer);
  const tracks = [];

  const isAcceptable = (track) => Boolean(trackKey(track)) && !isRecentBotTrack(track);

  for (const artist of artists.slice(0, 2)) {
    if (tracks.length >= maxResults || Date.now() >= deadline) break;
    try {
      const results = await searchTracks(artist, { limit: 25 });
      const candidates = shuffle(results)
        .map((track) => ({
          title: track.title,
          artist: track.artist,
          file_path: track.preview,
          cover_url: track.cover,
        }))
        .filter((track) => track.file_path && isAcceptable(track));
      tracks.push(...candidates);
    } catch (error) {
      console.warn(`Deezer indisponible pour le bot (${artist}):`, error.message);
    }
  }

  const unique = uniqueBy(tracks, trackKey).slice(0, maxResults);

  if (unique.length < maxResults) {
    // Prefer tracks that were not used recently. If the small offline catalog
    // is exhausted, allow it to cycle rather than leaving bots without music.
    for (const allowRecent of [false, true]) {
      for (const fallback of shuffle(BOT_TRACKS)) {
        if (unique.length >= maxResults) break;
        if (!allowRecent && isRecentBotTrack(fallback)) continue;
        const key = trackKey(fallback);
        if (!key) continue;
        if (unique.some((track) => trackKey(track) === key)) continue;
        try {
          unique.push({
            title: fallback.title,
            artist: fallback.artist,
            file_path: requireAudioUrl(fallback.file_path, 'filePath'),
            cover_url: null,
          });
        } catch {
          // Ignore an invalid catalog entry.
        }
      }
      if (unique.length >= maxResults) break;
    }
  }

  return unique.slice(0, maxResults);
}

export function buildBlindTestOptions(correctTrack, allTracks = []) {
  const correctTitle = normalizeTitle(correctTrack.title);
  const candidates = [];

  for (const track of allTracks) {
    if (track.id === correctTrack.id) continue;
    if (normalizeTitle(track.title) === correctTitle) continue;
    candidates.push({ title: track.title, artist: track.artist });
  }
  for (const track of BOT_TRACKS) {
    if (normalizeTitle(track.title) === correctTitle) continue;
    candidates.push({ title: track.title, artist: track.artist });
  }

  const options = uniqueBy(
    shuffle(candidates),
    (option) => normalizeTitle(option.title)
  ).slice(0, 3);

  options.push({ title: correctTrack.title, artist: correctTrack.artist });
  return shuffle(options);
}

export async function mapWithConcurrency(items, limit, callback) {
  const results = new Array(items.length);
  let cursor = 0;

  async function worker() {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      results[index] = await callback(items[index], index);
    }
  }

  const workers = Array.from({ length: Math.min(limit, items.length) }, () => worker());
  await Promise.all(workers);
  return results;
}

export function clearDeezerCache() {
  cache.clear();
  clearBotTrackHistory();
}
