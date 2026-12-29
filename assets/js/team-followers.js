(() => {
  const script=document.currentScript;
  const source=location.protocol==='file:'?'https://leaderboard.frontal.so/api/leaderboard':'/api/team-followers';
  if (!window.readFrontalBoard || !script) return;
  const find=s=>Array.from(document.querySelectorAll(s));
  const fmt=n=>n.toLocaleString('en-US');
  const compact=n=>n<1000?fmt(n):String(Math.round(n/100)/10)+'K';
  const label=(k,v)=>find('[data-lb="'+k+'"]').forEach(el=>el.textContent=v);
  const local=new Map();
  find('[data-profile]').forEach(card=>local.set(card.dataset.profile,card.cloneNode(true)));
  let latest=Date.parse(script.dataset.checked), busy=false;
  function refreshImage(img,person){
    if (!img || !person.avatarUrl || img.dataset.originalPath===new URL(person.avatarUrl).pathname) return;
    const fallback=img.getAttribute('src');
    img.referrerPolicy='no-referrer';
    img.onerror=()=>{img.onerror=null;if(fallback)img.src=fallback;else img.hidden=true};
    img.src=person.avatarUrl;
  }
  function card(person){
    const saved=local.get(person.username);
    const sameName=saved?.querySelector('.roster-name')?.textContent===person.name;
    const row=sameName?saved.cloneNode(true):document.createElement('a');
    if (!row.className){
      row.className='member';
      row.dataset.profile=person.username;
      row.innerHTML='<span class="portrait"><span></span><img alt="" loading="lazy"></span><span class="roster-name"></span><span class="roster-count"></span>';
      if(!person.avatarUrl)row.querySelector('img').hidden=true;
      row.querySelector('.portrait span').textContent=person.name.split(' ').map(a=>a[0]).slice(0,2).join('');
    }
    row.href='https://www.linkedin.com/in/'+encodeURIComponent(person.username)+'/';
    row.target='_blank';row.rel='noopener';
    row.querySelector('.roster-name').textContent=person.name;
    row.querySelector('.roster-count').textContent=compact(person.followers);
    refreshImage(row.querySelector('.portrait img'),person);
    return row;
  }
  let rosterVersion='';
  function update(d) {
    if (Date.parse(d.checked)<latest) return;
    const version=JSON.stringify(d.people);
    const groups=version===rosterVersion?[]:find('[data-roster]').map(grid=>{
      const limit=Number(grid.dataset.roster)||d.people.length;
      return [grid,d.people.slice(0,limit).map(card)];
    });
    const date=new Date(d.checked);
    const time=date.toLocaleString('en-GB',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'UTC'});
    const period=new Date(d.month+'-01T12:00Z').toLocaleString('en-US',{month:'long',year:'numeric',timeZone:'UTC'});
    const profile=d.people.find(x=>x.username==='mai-lan-khong');
    if(profile)find('[data-mai-portrait]').forEach(img=>refreshImage(img,profile));
    for (const [grid,rows] of groups) {
      const current=grid.contains(document.activeElement)?document.activeElement.dataset.profile:null;
      grid.replaceChildren(...rows);
      if(current)rows.find(r=>r.dataset.profile===current)?.focus({preventScroll:true});
    }
    rosterVersion=version;
    label('team',fmt(d.team.followers));label('profiles',d.team.profiles);label('shown',Math.min(9,d.people.length));label('period',period);
    for(const k of Object.keys(d.stats))label(k,fmt(d.stats[k]));
    label('status',(d.delayed?'Updates delayed · Last check ':'Checked ')+time+' UTC');
    latest=Date.parse(d.checked);
  }
  async function load(){
    if (busy) return;
    busy=true;
    try{
      const response=await fetch(source,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(10000)});
      if (!response.ok) throw Error();
      const d=window.readFrontalBoard(await response.json());
      update(d);
    }catch{
      label('status','Saved figures · Last check '+new Date(latest).toLocaleString('en-GB',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'UTC'})+' UTC');
    }finally{busy=false}
  }
  load();
  setInterval(()=>{if(!document.hidden)load()}, 30*60*1000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()});
})();
