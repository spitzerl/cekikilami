import test, { after, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  auth,
  closeTestServer,
  createSession,
  createTestServer,
  joinSession,
  resetDatabase,
  testAudioBuffer,
  testTinyAudioBuffer,
} from '../helpers/app.js';
import pool from '../../src/config/database.js';
import { APP_VERSION } from '../../src/config/version.js';
import Player from '../../src/models/Player.js';
import { clearDeezerCache } from '../../src/services/deezerService.js';

let context;

before(async () => {
  context = await createTestServer();
});

after(async () => {
  await closeTestServer(context);
});

beforeEach(async () => {
  await resetDatabase();
});

test('session codes keep the expected format', async () => {
  const created = await createSession(context.request, 'Host');
  assert.match(created.session.code, /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/);
});

test('the API and health endpoints expose the current beta version', async () => {
  const version = await context.request.get('/api/version').expect(200);
  assert.equal(version.body.version, APP_VERSION);
  assert.equal(version.body.channel, 'beta');

  const health = await context.request.get('/health').expect(200);
  assert.equal(health.body.ok, true);
  assert.equal(health.body.version, APP_VERSION);
});

test('configuration values are bounded server-side', async () => {
  const created = await createSession(context.request, 'Host');
  const code = created.session.code;

  for (const payload of [
    { maxPlayers: 3 },
    { maxPlayers: 17 },
    { maxMusicsPerPlayer: 0 },
    { maxMusicsPerPlayer: 6 },
    { selectionDuration: 5 },
    { selectionDuration: 301 },
    { extractDuration: 5 },
    { votingDuration: 300 },
    { showAnswers: 'yes' },
    { scoringMode: 'unknown' },
    { showScoreboard: 'yes' },
    { trackInfoMode: 'sometimes' },
  ]) {
    await context.request
      .post(`/api/sessions/${code}/config`)
      .set(auth(created.token))
      .send(payload)
      .expect(400);
  }

  const valid = await context.request
    .post(`/api/sessions/${code}/config`)
    .set(auth(created.token))
    .send({
      maxPlayers: 4,
      maxMusicsPerPlayer: 5,
      selectionDuration: 300,
      extractDuration: 30,
      votingDuration: 60,
      scoringMode: 'detective',
      showScoreboard: false,
      trackInfoMode: 'before',
    })
    .expect(200);
  assert.equal(valid.body.session.max_players, 4);
  assert.equal(valid.body.session.max_musics_per_player, 5);
  assert.equal(valid.body.session.scoring_mode, 'detective');
  assert.equal(valid.body.session.show_scoreboard, false);
  assert.equal(valid.body.session.track_info_mode, 'before');
});

test('maxPlayers cannot fall below the current player count', async () => {
  const created = await createSession(context.request, 'Host');
  for (let index = 0; index < 4; index += 1) {
    await joinSession(context.request, created.session.code, `Guest${index}`);
  }

  await context.request
    .post(`/api/sessions/${created.session.code}/config`)
    .set(auth(created.token))
    .send({ maxPlayers: 4 })
    .expect(409);
});

test('the global session cap rejects new rooms', async () => {
  for (let index = 0; index < 5; index += 1) {
    await createSession(context.request, `Host${index}`);
  }

  await context.request
    .post('/api/sessions')
    .send({ hostName: 'Overflow' })
    .expect(503);
});

test('phase guards reject impossible transitions', async () => {
  const created = await createSession(context.request, 'Host');
  await context.request
    .post(`/api/sessions/${created.session.code}/start-voting`)
    .set(auth(created.token))
    .expect(409);
  await context.request
    .post(`/api/sessions/${created.session.code}/start-round`)
    .set(auth(created.token))
    .expect(409);
  await context.request
    .post(`/api/sessions/${created.session.code}/advance-round`)
    .set(auth(created.token))
    .expect(409);
  await context.request
    .post(`/api/sessions/${created.session.code}/finish`)
    .set(auth(created.token))
    .expect(409);
});

test('joining is refused once a game has started', async () => {
  const created = await createSession(context.request, 'Host');
  await context.request
    .post(`/api/sessions/${created.session.code}/start-selection`)
    .set(auth(created.token))
    .expect(200);

  await context.request
    .post(`/api/sessions/${created.session.code}/join`)
    .send({ playerName: 'LateGuest' })
    .expect(409);
});

test('bots stay online when connection statuses are reset at boot', async () => {
  const created = await createSession(context.request, 'Host');
  await context.request
    .post(`/api/sessions/${created.session.code}/bots`)
    .set(auth(created.token))
    .expect(200);

  await Player.resetConnectionStatuses();

  const result = await pool.query(
    `SELECT p.is_bot, p.is_connected
     FROM players p
     JOIN sessions s ON s.id = p.session_id
     WHERE s.code = $1
     ORDER BY p.id`,
    [created.session.code]
  );
  const host = result.rows.find((row) => !row.is_bot);
  const bot = result.rows.find((row) => row.is_bot);
  assert.equal(host.is_connected, false);
  assert.equal(bot.is_connected, true);
});

test('bot generation is bounded and uses the cached Deezer helper', async () => {
  const created = await createSession(context.request, 'Host');
  const botState = await context.request
    .post(`/api/sessions/${created.session.code}/bots`)
    .set(auth(created.token))
    .expect(200);
  const bot = botState.body.players.find((player) => player.is_bot);
  assert.ok(bot);

  await context.request
    .post(`/api/sessions/${created.session.code}/config`)
    .set(auth(created.token))
    .send({ maxMusicsPerPlayer: 1 })
    .expect(200);

  const originalFetch = globalThis.fetch;
  let searchCalls = 0;
  globalThis.fetch = async (url) => {
    if (String(url).startsWith('https://api.deezer.com/')) {
      searchCalls += 1;
      return new Response(JSON.stringify({
        data: [{
          id: 123,
          title: 'Bot Track',
          artist: { name: 'Bot Artist' },
          preview: 'https://cdns-preview-e.dzcdn.net/stream/bot.mp3',
          album: { cover_medium: 'https://e-cdns-images.dzcdn.net/images/cover/bot.jpg' },
        }],
      }), { status: 200, headers: { 'content-type': 'application/json' } });
    }
    return new Response(testAudioBuffer(), {
      status: 200,
      headers: { 'content-type': 'audio/mpeg' },
    });
  };

  try {
    clearDeezerCache();
    await context.request
      .post(`/api/sessions/${created.session.code}/start-selection`)
      .set(auth(created.token))
      .expect(200);
    assert.ok(searchCalls <= 2);
  } finally {
    globalThis.fetch = originalFetch;
    clearDeezerCache();
  }

  const result = await pool.query('SELECT COUNT(*)::INTEGER AS count FROM musics WHERE player_id = $1', [bot.id]);
  assert.equal(result.rows[0].count, 1);
});

test('bots never submit the same track twice in a session', async () => {
  const created = await createSession(context.request, 'Host');
  for (let index = 0; index < 2; index += 1) {
    await context.request
      .post(`/api/sessions/${created.session.code}/bots`)
      .set(auth(created.token))
      .expect(200);
  }

  await context.request
    .post(`/api/sessions/${created.session.code}/config`)
    .set(auth(created.token))
    .send({ maxMusicsPerPlayer: 2 })
    .expect(200);

  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    if (String(url).startsWith('https://api.deezer.com/')) {
      return new Response(JSON.stringify({
        data: Array.from({ length: 5 }, (_, index) => ({
          id: index + 1,
          title: `Shared Catalog ${index + 1}`,
          artist: { name: 'Shared Artist' },
          preview: `https://cdns-preview-e.dzcdn.net/stream/shared-${index + 1}.mp3`,
          album: { cover_medium: 'https://e-cdns-images.dzcdn.net/images/cover/shared.jpg' },
        })),
      }), { status: 200, headers: { 'content-type': 'application/json' } });
    }
    return new Response(testAudioBuffer(), {
      status: 200,
      headers: { 'content-type': 'audio/mpeg' },
    });
  };

  try {
    clearDeezerCache();
    await context.request
      .post(`/api/sessions/${created.session.code}/start-selection`)
      .set(auth(created.token))
      .expect(200);
  } finally {
    globalThis.fetch = originalFetch;
    clearDeezerCache();
  }

  const result = await pool.query(
    `SELECT m.title
     FROM musics m
     JOIN players p ON p.id = m.player_id
     JOIN sessions s ON s.id = m.session_id
     WHERE s.code = $1 AND p.is_bot`,
    [created.session.code]
  );
  assert.equal(result.rows.length, 4);
  assert.equal(new Set(result.rows.map((row) => row.title)).size, 4);
});

test('bots vote as soon as the ballot opens', async () => {
  const created = await createSession(context.request, 'Host');
  const botState = await context.request
    .post(`/api/sessions/${created.session.code}/bots`)
    .set(auth(created.token))
    .expect(200);
  const bot = botState.body.players.find((player) => player.is_bot);
  assert.ok(bot);

  await context.request
    .post(`/api/sessions/${created.session.code}/config`)
    .set(auth(created.token))
    .send({ maxMusicsPerPlayer: 1 })
    .expect(200);

  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    if (String(url).startsWith('https://api.deezer.com/')) {
      return new Response(JSON.stringify({
        data: [{
          id: 123,
          title: 'Bot Track',
          artist: { name: 'Bot Artist' },
          preview: 'https://cdns-preview-e.dzcdn.net/stream/bot.mp3',
          album: { cover_medium: 'https://e-cdns-images.dzcdn.net/images/cover/bot.jpg' },
        }],
      }), { status: 200, headers: { 'content-type': 'application/json' } });
    }
    return new Response(testTinyAudioBuffer(), {
      status: 200,
      headers: { 'content-type': 'audio/mpeg' },
    });
  };

  try {
    clearDeezerCache();
    await context.request
      .post(`/api/sessions/${created.session.code}/start-selection`)
      .set(auth(created.token))
      .expect(200);

    await context.request
      .post(`/api/sessions/${created.session.code}/musics`)
      .set(auth(created.token))
      .send({
        title: 'Host Track',
        artist: 'Host Artist',
        deezerPreviewUrl: 'https://cdns-preview-e.dzcdn.net/stream/host.mp3',
      })
      .expect(201);

    await context.request
      .post(`/api/sessions/${created.session.code}/start-voting`)
      .set(auth(created.token))
      .expect(200);
    await context.request
      .post(`/api/sessions/${created.session.code}/start-round`)
      .set(auth(created.token))
      .expect(200);

    const voting = await context.request
      .post(`/api/sessions/${created.session.code}/advance-round`)
      .set(auth(created.token))
      .expect(200);

    assert.equal(voting.body.session.voting_status, 'voting');
    assert.equal(voting.body.voteProgress.cast, 1);

    const votes = await pool.query(
      `SELECT voter_id FROM votes
       WHERE session_id = (SELECT id FROM sessions WHERE code = $1)
         AND music_id = $2`,
      [created.session.code, voting.body.currentMusic.id]
    );
    assert.ok(votes.rows.some((row) => row.voter_id === bot.id));
  } finally {
    globalThis.fetch = originalFetch;
    clearDeezerCache();
  }
});

test('the reaper removes expired sessions', async () => {
  const created = await createSession(context.request, 'ExpiringHost');
  await pool.query(
    "UPDATE sessions SET expires_at = NOW() - INTERVAL '1 second' WHERE code = $1",
    [created.session.code]
  );

  await context.gameService.reapExpiredSessions();

  const result = await pool.query('SELECT COUNT(*)::INTEGER AS count FROM sessions WHERE code = $1', [
    created.session.code,
  ]);
  assert.equal(result.rows[0].count, 0);
});
