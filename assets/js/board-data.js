/* One contract for the Vercel endpoint, static build and local preview. */
(function(root) {
  function photo(url) {
    try {
      const u = new URL(url);
      if (u.protocol === 'https:' && u.hostname === 'media.licdn.com' && !u.username && !u.password && !u.port && u.pathname.startsWith('/dms/image/')) return u.href;
    } catch {}
    return '';
  }
  function parse(data) {
    const raw = Array.isArray(data.entries);
    const rows = raw ? data.entries : data.people;
    const updated = raw ? data.updates?.lastSuccessfulCheck : data.checked;
    const timestamp = Date.parse(updated);
    if (!Array.isArray(rows) || !rows.length || !Number.isFinite(timestamp) || timestamp > Date.now()+300000) throw Error('Invalid leaderboard');
    const seen = new Set();
    let sum = 0;
    const people = rows.map(x=>{
      const {username,name}=x;
      const n = raw ? x.currentFollowers : x.followers;
      if (typeof username!=='string' || !/^[a-z0-9][a-z0-9_-]{0,99}$/i.test(username) || seen.has(username.toLowerCase()) ||
          typeof name!=='string' || !name.trim() || !Number.isSafeInteger(n) || n<1) throw Error('Invalid profile');
      seen.add(username.toLowerCase()); sum+=n;
      return {username,name:name.trim(),followers:n,avatarUrl:photo(x.avatarUrl)};
    }).sort((a,b)=>b.followers-a.followers||a.username.localeCompare(b.username));
    if (!Number.isSafeInteger(sum) || sum !== (raw?data.metrics?.teamFollowers:data.team?.followers)) throw Error('Incomplete snapshot');
    let delayed = raw ? data.updates.stale!==false || !Array.isArray(data.updates.staleMembers) || data.updates.staleMembers.length>0 : data.delayed!==false;
    if (Date.now()-timestamp>86400000) delayed=true;
    const metrics=raw?data.metrics:data.stats;
    const stats={};
    for (const k of ['monthPosts','totalReactions','totalComments']) {
      if(!Number.isSafeInteger(metrics?.[k]) || metrics[k]<0) throw Error('Missing monthly metric');
      stats[k]=metrics[k];
    }
    const month=raw?data.contest?.id:data.month;
    if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(month))throw Error('Missing month');
    return {checked:new Date(timestamp).toISOString(),delayed,month,stats,people,team:{followers:sum,profiles:people.length},
      members:Object.fromEntries(people.map(p=>[p.username,p.followers])),source:'leaderboard.frontal.so'};
  }
  if(typeof module==='object'&&module.exports)module.exports=parse;
  root.readFrontalBoard=parse;
})(globalThis);
