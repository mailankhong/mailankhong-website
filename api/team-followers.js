/* Vercel serves only public aggregate and profile fields. A delayed but complete
   result carries its own warning. A malformed response never replaces the page. */
import '../assets/js/board-data.js';
export default async function handler(req, res) {
  res.setHeader('Cache-Control','no-store');
  if (!['GET','HEAD'].includes(req.method)) {
    res.setHeader('Allow','GET, HEAD');
    return res.status(405).json({error:'GET only'});
  }
  try {
    const r=await fetch('https://leaderboard.frontal.so/api/leaderboard',{headers:{accept:'application/json'},signal:AbortSignal.timeout(7000)});
    if (!r.ok) throw Error('No response');
    const body=globalThis.readFrontalBoard(await r.json());
    res.setHeader('Cache-Control',body.delayed?'public, s-maxage=300':'public, s-maxage=1800, stale-while-revalidate=300');
    return res.status(200).json(body);
  } catch {
    return res.status(502).json({error:'Leaderboard unavailable'});
  }
}
