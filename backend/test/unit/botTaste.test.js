import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOT_NAMES_POOL,
  GENRE_KEYS,
  assignBotGenres,
} from '../../src/data/botCatalog.js';
import {
  clearDeezerCache,
  getBotGenres,
  getBotTracks,
  rememberBotTracks,
} from '../../src/services/deezerService.js';
import { allocateDistinctTracks, trackKey } from '../../src/utils/tracks.js';

test('bots get a valid and distinct musical genre', () => {
  const bots = BOT_NAMES_POOL.slice(0, 10).map((name) => ({ name }));
  const assigned = assignBotGenres(bots);

  assert.equal(new Set(assigned.map(({ genre }) => genre.key)).size, bots.length);
  for (const { genre } of assigned) assert.ok(GENRE_KEYS.includes(genre.key));
});

test('bot genres are not tied to the bot name', () => {
  const bots = Array.from({ length: 5 }, () => ({ name: 'Bot 1' }));
  const assigned = assignBotGenres(bots);

  assert.equal(new Set(assigned.map(({ genre }) => genre.key)).size, bots.length);
});

test('Deezer genres are merged with the curated catalog', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    const target = String(url);
    if (target === 'https://api.deezer.com/genre') {
      return new Response(JSON.stringify({
        data: [
          { id: 0, name: 'Tous' },
          { id: 457, name: 'Livres audio' },
          { id: 52, name: 'Chanson française' },
          { id: 132, name: 'Pop' },
        ],
      }), { status: 200, headers: { 'content-type': 'application/json' } });
    }
    throw new Error(`Unexpected fetch: ${target}`);
  };

  try {
    clearDeezerCache();
    const genres = await getBotGenres();
    const keys = genres.map(({ key }) => key);
    const labels = genres.map(({ label }) => label);

    assert.ok(keys.includes('metal'));
    assert.ok(keys.includes('deezer:52'));
    assert.ok(labels.includes('Chanson française'));
    assert.ok(!keys.includes('deezer:0'));
    assert.ok(!keys.includes('deezer:457'));
    assert.ok(!keys.includes('deezer:132'));
  } finally {
    globalThis.fetch = originalFetch;
    clearDeezerCache();
  }
});

test('distinct track allocation never repeats a track between bots', () => {
  const groups = [
    {
      bot: { id: 1 },
      tracks: [
        { title: 'Alpha', artist: 'Artist A' },
        { title: 'Beta', artist: 'Artist A' },
        { title: 'Gamma', artist: 'Artist A' },
      ],
    },
    {
      bot: { id: 2 },
      tracks: [
        { title: 'Alpha', artist: 'Artist A' },
        { title: 'Delta', artist: 'Artist B' },
        { title: 'Epsilon', artist: 'Artist B' },
      ],
    },
  ];

  const result = allocateDistinctTracks(groups, 2);
  const keys = result.flatMap(({ tracks }) => tracks.map(trackKey));

  assert.deepEqual(result[0].tracks.map(({ title }) => title), ['Alpha', 'Beta']);
  assert.deepEqual(result[1].tracks.map(({ title }) => title), ['Delta', 'Epsilon']);
  assert.equal(new Set(keys).size, keys.length);
});

test('bot tracks skip songs already used by recent sessions', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({
    data: [
      {
        id: 1,
        title: 'Recent Song',
        artist: { name: 'Artist A' },
        preview: 'https://cdns-preview-e.dzcdn.net/stream/recent.mp3',
        album: { cover_medium: 'https://e-cdns-images.dzcdn.net/images/cover/recent.jpg' },
      },
      {
        id: 2,
        title: 'Fresh Song',
        artist: { name: 'Artist B' },
        preview: 'https://cdns-preview-e.dzcdn.net/stream/fresh.mp3',
        album: { cover_medium: 'https://e-cdns-images.dzcdn.net/images/cover/fresh.jpg' },
      },
    ],
  }), { status: 200, headers: { 'content-type': 'application/json' } });

  try {
    clearDeezerCache();
    const first = await getBotTracks('pop', 1);
    assert.equal(first.length, 1);
    rememberBotTracks(first);

    const second = await getBotTracks('pop', 1);
    assert.equal(second.length, 1);
    assert.notEqual(trackKey(second[0]), trackKey(first[0]));
  } finally {
    globalThis.fetch = originalFetch;
    clearDeezerCache();
  }
});
