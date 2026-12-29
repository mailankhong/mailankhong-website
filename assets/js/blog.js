(() => {
 const journal=document.querySelector('.journal'),list=journal.querySelector('.entries');
 const search=journal.querySelector('input'),filters=journal.querySelector('[role=group]');
 const status=journal.querySelector('[role=status]'),empty=journal.querySelector('.empty');
 const normal=s=>s.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 const articles=[...list.children].map(card=>[card,normal(card.textContent+' '+card.querySelector('a').getAttribute('href'))]);
 const buttons=[...filters.children];
 const p=new URLSearchParams(location.search);
 let topic=buttons.find(b=>b.textContent===p.get('topic'))||buttons[0];
 search.value=p.get('q')||'';
 function update(save){
  const words=normal(search.value).split(' ').filter(Boolean);
  for(const b of buttons)b.setAttribute('aria-pressed',String(topic===b));
  let count=0;
  for(const [item,body] of articles){
   item.hidden=(topic!==buttons[0]&&topic.textContent!==item.dataset.topic)||!words.every(w=>body.includes(w));
   if(!item.hidden)count++;
  }
  status.textContent=count+(count===1?' article':' articles');
  empty.hidden=!!count;
  list.classList.toggle('filtered',!!words.length||topic!==buttons[0]);
  if(save&&location.protocol!=='file:'){
   const url=new URL(location.href);
   if(search.value.trim())url.searchParams.set('q',search.value.trim());else url.searchParams.delete('q');
   if(topic!==buttons[0])url.searchParams.set('topic',topic.textContent);else url.searchParams.delete('topic');
   history.replaceState(null,'',url);
  }
 }
 search.parentElement.hidden=filters.hidden=false;
 buttons.forEach(b=>b.onclick=()=>{topic=b;update(true)});
 search.addEventListener('input',()=>update(true));
 empty.querySelector('button').onclick=()=>{topic=buttons[0];search.value='';update(true);search.focus()};
 update(false);
})();
