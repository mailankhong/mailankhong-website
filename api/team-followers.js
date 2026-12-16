// GET /api/team-followers: the LinkedIn follower counts of the Frontal team, read from the team
// leaderboard (leaderboard.frontal.so, which re-reads every member's follower count once a day).
// The visitor's browser only talks to this site; this function asks the leaderboard itself and passes on
// nothing about the visitor. Vercel's edge keeps a good answer for an hour (per region, best effort) and
// keeps serving it for a while if the leaderboard is down; a cold cache with the leaderboard down gives a 502,
// and the pages then keep the numbers written in their HTML.
// /assets/js/team-followers.js applies the answer to the page as one snapshot.
const SOURCE = 'https://leaderboard.frontal.so/api/leaderboard';
const GOOD = 'public, s-maxage=3600, stale-while-revalidate=86400, stale-if-error=604800';

function snapshot(data) {
  if (!data || typeof data !== 'object') throw new Error('not an object');
  const u = data.updates;
  if (!u || u.stale !== false) throw new Error('the leaderboard marks its data stale');
  if (!Array.isArray(u.staleMembers) || u.staleMembers.length !== 0) throw new Error('members with stale counts');
  const entries = data.entries;
  if (!Array.isArray(entries) || entries.length === 0) throw new Error('no members');
  const members = Object.create(null);
  const seen = new Set();
  let followers = 0;
  for (const e of entries) {
    const user = e && e.username;
    const n = e && e.currentFollowers;
    if (typeof user !== 'string' || !user || seen.has(user) || user === '__proto__') {
      throw new Error('a missing or repeated username');
    }
    if (typeof n !== 'number' || !Number.isSafeInteger(n) || n <= 0) throw new Error('a member without a follower count');
    seen.add(user);
    members[user] = n;
    followers += n;
  }
  // the leaderboard's own team total must agree with its member rows, or the list is not complete
  const total = data.metrics && data.metrics.teamFollowers;
  if (!Number.isSafeInteger(followers) || total !== followers) throw new Error('member rows and team total disagree');
  return { team: { followers, profiles: entries.length }, members: { ...members }, source: 'leaderboard.frontal.so' };
}

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    res.setHeader('Cache-Control', 'no-store');
    return res.status(405).json({ error: 'GET only' });
  }
  try {
    const r = await fetch(SOURCE, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(5000) });
    if (!r.ok) throw new Error('leaderboard answered ' + r.status);
    const body = snapshot(await r.json());
    res.setHeader('Cache-Control', GOOD);
    return res.status(200).json(body);
  } catch (err) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(502).json({ error: 'leaderboard unavailable' });
  }
}
