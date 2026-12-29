(() => {
 const q=(s,n=document)=>n.querySelector(s),all=(s,n=document)=>Array.from(n.querySelectorAll(s));
 const root=q('.portfolio'),pin=q('.pin'),promise=q('.promise'),art=q('#taste'),reel=q('.reel'),pieces=all('.workpiece');
 const pause=q('.walk .rest'),next=q('.next-step'),dialog=q('#artwork'),body=q('.art-body');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'), compact=matchMedia('(max-width:760px)');
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>clamp(x)**2*(3-2*clamp(x));
 const n=pieces.length,mod=x=>((x%n)+n)%n;
 let estimate=0,offset=0,paused=!!navigator.connection?.saveData,pinned=false,selected=-1,frame=0;
 const marker=document.createElement('span');
 marker.className='scrub-target';root.prepend(marker);
 function mode(){
   pinned=!reduce.matches&&innerHeight>=570&&innerWidth>=320;
   root.classList.toggle('pinned',pinned);
   root.classList.add('enriched');
   marker.id=pinned?'taste':'';
   art.id=pinned?'visual-art':'taste';
   if(!pinned){
     for(const el of [promise,art,pin,root,q('.circuit')])el.removeAttribute('style');
     promise.classList.remove('offstage');
     art.inert=false;
   }
   schedule();
 }
 function setPaused(){
  root.classList.toggle('paused',paused);
  pause.title=paused?'Play animation':'Pause animation';
  pause.setAttribute('aria-label',pause.title);
  schedule();
 }
 pause.onclick=()=>{paused=!paused;setPaused()};
 function play(video,on){
   if(on){
    if(!video.hasAttribute('src')){
      video.addEventListener('playing',()=>video.classList.add('playing'));
      video.src=video.dataset.src;
    }
    if(video.paused)video.play().catch(()=>{});
   }else if(!video.paused)video.pause();
 }
 const title=piece=>q('figcaption',piece).firstChild.textContent;
 function layout(){
  frame=0;
  const vh=innerHeight,r=root.getBoundingClientRect(),gr=art.getBoundingClientRect();
  const bar=parseFloat(getComputedStyle(root).getPropertyValue('--bar'));
  const unit=r.height/4.1;
  const p=pinned?(bar-r.top)/unit:1;
  const phase=ease((p-.16)/.68);
  const active=gr.top<vh*.88&&gr.bottom>vh*.16;
  if(pinned){
   promise.classList.toggle('offstage',phase>=.99);
   root.style.setProperty('--pad','calc(var(--gutter) * '+(1-phase)+')');
   root.style.setProperty('--radius',(1-phase)*13+'px');
   promise.style.opacity=1-ease((p-.08)/.53);
   q('.circuit').style.transform='scale('+(1+.35*phase)+')';
   q('.slogan').style.transform='translateY('+(-60*phase)+'px) scale('+(1-.16*phase)+')';
   art.style.opacity=ease((p-.34)/.49);
   art.inert=phase<.53;
   const dest=phase<.53?'#taste':'#intro';
   if(next.getAttribute('href')!==dest){
    next.setAttribute('href',dest);
    next.firstChild.nodeValue=dest==='#taste'?'See the work ':'Buyer example ';
   }
  }else q('.slogan').style.transform='';
  // Leave native scrolling intact. The buttons and swipe gestures move the same circular track.
  estimate=pinned?clamp((p-1)/1.98)*(n-1):0;
  if(p<.15)offset=0;
  const position=mod(estimate+offset);
  const idx=mod(Math.round(position));
  if(idx!==selected){
   selected=idx;
   q('.which').replaceChildren(Object.assign(document.createElement('small'),{textContent:'0'+(idx+1)+' / 0'+n+(pieces[idx].classList.contains('machine')?'  ·  Alex Vacca’s data':'')}),document.createTextNode(title(pieces[idx])));
  }

  pieces.forEach((card,i)=>{
   let d=mod(i-position+n/2)-n/2;
   let a=Math.abs(d);
   const shift=compact.matches?98:105;
   const twist=(compact.matches?18:23)*Math.max(-1,Math.min(1,d));
   card.style.zIndex=Math.round(100-20*a);
   card.style.opacity=clamp(1.07-.25*a)*clamp((3.45-a)*2);
   card.style.transform='translate(-50%,-50%) translate3d('+(d*shift*phase)+'%,'+((1-phase)*32+Math.min(a,2)*2)+'%,'+(-95*a*phase)+'px) rotateY('+(-twist*phase+38*(1-phase))+'deg) rotateZ('+(-d*(1-phase)*6)+'deg) scale('+((.45+.55*phase)*(1-.05*Math.min(a,2)))+')';
   const link=q('.inspect',card);
   link.tabIndex=idx===i?0:-1;
   const video=q('video',card);
   if(video)play(video,active&&phase>.74&&a<.53&&pinned&&!paused&&!document.hidden&&!dialog.open);
  });
  const rig=q('.recording .rig'), scene=q('.buyer').getBoundingClientRect();
  if(!reduce.matches){
    const t=ease((vh-scene.top)/(vh+scene.height));
    rig.style.setProperty('--turn',(-60+t*62)+'deg');
    rig.style.setProperty('--separation',.25+Math.sin(t*Math.PI)*.82);
    const chart=q('.chart');
    chart.style.setProperty('--cut',(100-100*ease((vh-chart.getBoundingClientRect().top)/(.53*vh)))+'%');
    for(const card of all('.honors article')){
     card.style.setProperty('--fan',36*ease((card.getBoundingClientRect().top/vh-.59)/.53)+'deg');
    }
   }else{
    q('.chart').style.removeProperty('--cut');
    for(const card of all('.honors article'))card.style.removeProperty('--fan');
   }
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(layout)}
 let tween=0;
 function step(dir){
  cancelAnimationFrame(tween);
  const from=offset,change=Math.round(estimate+from)+dir-estimate-from;
  const start=performance.now();
  function turn(now){
   const t=reduce.matches?1:clamp((now-start)/395);
   offset=from+change*ease(t);
   schedule();
   if(t<1)tween=requestAnimationFrame(turn);
   else offset=mod(offset);
  }
  turn(start);
 }
 q('.prev-work').onclick=()=>step(-1);
 q('.next-work').onclick=()=>step(1);
 art.addEventListener('keydown',e=>{
   if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}
 });
 let x0=0,y0=0;
 reel.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
 reel.addEventListener('touchend',e=>{
   const dx=e.changedTouches[0].clientX-x0;
   if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-y0)*1.5)step(dx>0?-1:1);
 },{passive:true});
 function inspect(piece){
  q('#art-title').textContent=title(piece);
  const img=q('img',piece),video=q('video',piece),extra=q('.other-page',piece);
  body.classList.remove('big');
  body.replaceChildren();
  if(video){
   const player=document.createElement('video');player.src=video.dataset.src;player.poster=img.src;
   player.muted=true;player.controls=true;player.playsInline=true;player.loop=true;player.autoplay=!paused&&!reduce.matches;
   player.setAttribute('aria-label',title(piece));body.append(player);
  }else{
   const first=new Image();first.src=img.src;first.alt=img.alt;body.append(first);
   if(extra){const second=new Image();second.src=extra.href;second.alt='GTM predictions 7 to 12';body.append(second)}
  }
  q('p',dialog).textContent=img.alt;
  dialog.showModal();dialog.scrollTop=0;schedule();
 }
 body.addEventListener('click',e=>{if(e.target.tagName==='IMG')body.classList.toggle('big')});
 if(dialog.showModal)pieces.forEach((piece,i)=>{
   q('.inspect',piece).addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey)return;
    e.preventDefault();inspect(piece)
   });
   const page=q('.other-page',piece);if(page)page.tabIndex=-1;
 });
 dialog.addEventListener('click',e=>{if(e.target===dialog||e.target.closest('button'))dialog.close()});
 dialog.addEventListener('close',()=>{body.replaceChildren();schedule()});
 const roster=q('.live-team .roster');
 all('.browse-team button').forEach((btn,i)=>btn.onclick=()=>{
  const delta=roster.children[1]?.offsetLeft-roster.children[0]?.offsetLeft || roster.offsetWidth;
  const end=roster.scrollWidth-roster.clientWidth;
  const left=i?(roster.scrollLeft>=end-2?0:roster.scrollLeft+delta):(roster.scrollLeft<2?end:roster.scrollLeft-delta);
  roster.scrollTo({left,behavior:reduce.matches?'instant':'smooth'});
 });
 document.addEventListener('visibilitychange',schedule);
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',mode);
 reduce.addEventListener('change',mode);document.fonts.ready.then(schedule);
 setPaused();mode();
})();
