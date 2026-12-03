import { normalizeTitle } from './normalize.js';

export function trackKey(track) {
  const title = normalizeTitle(track?.title);
  if (!title) return '';
  return `${title}::${normalizeTitle(track?.artist)}`;
}

// Give every bot up to `limit` tracks without reusing a track that another bot
// already picked. Picks happen in rounds so a single bot with a long candidate
// list cannot starve the others.
export function allocateDistinctTracks(groups, limit) {
  const used = new Set();
  const allocations = groups.map((group) => ({
    ...group,
    tracks: Array.isArray(group.tracks) ? group.tracks : [],
    picked: [],
    cursor: 0,
  }));

  let progressed = true;
  while (progressed) {
    progressed = false;
    for (const allocation of allocations) {
      if (allocation.picked.length >= limit) continue;

      while (allocation.cursor < allocation.tracks.length) {
        const track = allocation.tracks[allocation.cursor];
        allocation.cursor += 1;
        const key = trackKey(track);
        if (!key || used.has(key)) continue;

        used.add(key);
        allocation.picked.push(track);
        progressed = true;
        break;
      }
    }
  }

  return allocations.map(({ picked, cursor, ...group }) => ({ ...group, tracks: picked }));
}
