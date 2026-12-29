(() => {
  const q=(s,n=document)=>n.querySelector(s), all=(s,n=document)=>[...n.querySelectorAll(s)];
  const clamp=x=>Math.min(1,Math.max(0,x));
  const ease=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u)};
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const studio=q('.studio'), stage=q('.stage'), screen=q('.screen'), film=q('.footage'), video=q('.footage video');
  const box=q('#viewer');
  if(box?.showModal){
    document.addEventListener('click',ev=>{
      const a=ev.target.closest('a.captured');
      if(!a||ev.button!==0||ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey)return;
      ev.preventDefault();
      const shot=q('.capture',a).cloneNode();shot.loading='eager';shot.className='full-header';
      const link=document.createElement('a');
      link.href=a.href;link.target='_blank';link.rel='noopener';link.className='outlink';
      link.textContent='View '+q('.roster-name',a).textContent+' on LinkedIn ↗';
      const text=document.createElement('p');text.className='headline-text';
      text.textContent=shot.alt.split(' on LinkedIn. ').pop();
      const frame=q('.view-scroll',box);frame.replaceChildren(shot,text,link);box.showModal();frame.scrollTo(0,0);
    });
  }
  const moving=all('.intro-pair,.choices article,.proof-grid>.example,.fieldnotes article,.rank-grid article,.team-block .member,.guide-grid,.gtm-split,.month-stats>div,.publications>a,.opening-book figure,.stories .ledger>div,.team-lead,.records a,.stories .questions h2');
  const cards=all('#proof .proof-grid>.example');
  const mountain=q('#before figure img');
  let dirty=true,running=false,paused=false,visible=false,rolling=false;
  let h=0,progress=0,playing=false;
  let title,press,sheets,verses,meter,count,anchor,rest;
  const mobileFilm=matchMedia('(max-width:760px)');
  function setPause(flag){
    paused=flag;
    studio.classList.toggle('paused',flag);
    rest.title=flag?'Play animation':'Pause animation';
    rest.setAttribute('aria-label',rest.title);
  }
  function playback(){
    if(!video)return;
    const play=visible && progress<.83 && !paused && !reduce.matches && !document.hidden;
    if(play===playing)return;
    playing=play;
    if(!play){video.pause();return}
    if(!video.hasAttribute('src')){
      video.muted=true;
      video.src='assets/film/interview'+(mobileFilm.matches?'-mobile':'')+'.mp4';
    }
    video.play().catch(error=>{
      if(error.name!=='AbortError'&&playing){playing=false;setPause(true)}
    });
  }
  if(studio){
    title=q('.opening-line');press=q('.depth');sheets=all('.plane');verses=all('.verse>div');meter=q('.meter i');count=q('.counter');anchor=q('.explore');rest=q('.rest');
    rest.onclick=()=>{setPause(!paused);playback()};
    video.addEventListener('playing',()=>film.classList.add('ready'));
    video.addEventListener('error',()=>film.classList.remove('ready'));
    mobileFilm.addEventListener('change',()=>{
      playing=false;video.pause();film.classList.remove('ready');video.removeAttribute('src');video.load();schedule();
    });
    if(navigator.connection?.saveData)setPause(true);
  }
  function size(){
    if(!studio)return;

    const small=innerWidth<=760;
    rolling=!reduce.matches && (small?innerHeight>=700:innerHeight>=560);
    studio.classList.toggle('rolling',rolling);
    if(rolling&&verses.some(v=>v.offsetHeight>stage.offsetHeight*(small?.57:.89))){
      rolling=false;studio.classList.remove('rolling');
    }
    rest.hidden=reduce.matches;rest.style.display=reduce.matches?'none':'';
    if(!rolling){
      film.style.cssText='';studio.classList.remove('deep');document.body.classList.remove('focus-story');
      title.style.cssText='';press.style.cssText='';
      verses.forEach(v=>v.style.cssText='');
      studio.style.removeProperty('--inset');studio.style.removeProperty('--corner');
      anchor.href='#intro';q('b',anchor).textContent='See how it works';
    }
    h=stage.clientHeight;
  }
  function layout(){
    const vh=innerHeight;
    if(studio){
      const rect=stage.getBoundingClientRect();
      visible=rect.bottom>0&&rect.top<vh;
      const top=studio.getBoundingClientRect().top;
      progress=rolling?clamp((rect.top-top)/h/2)*2:0;
      const p=progress;
      if(rolling){
        const open=ease(0,.64,p), form=ease(.14,.83,p), turn=ease(1,1.91,p), end=ease(1.47,2,p);
        studio.style.setProperty('--inset','calc(var(--gutter) * '+(1-open)+')');
        studio.style.setProperty('--corner',(1-open)*13+'px');
        title.style.opacity=1-ease(.05,.52,p);title.style.transform='translateY('+(-open*13)+'%) scale('+(1-.16*open)+')';
        const mobile=innerWidth<=760;
        const zoom=ease(.01,.66,p);
        film.style.opacity=1-ease(.24,.63,p);
        film.style.transform='perspective(160vw) translate3d('+(mobile?0:zoom*14)+'%,'+(mobile?-28*zoom:zoom*2)+'%,0) rotateZ('+(4*zoom)+'deg) rotateX('+(-13*zoom)+'deg) rotateY('+(-34*zoom)+'deg) scale('+(1-.57*zoom)+')';
        film.style.borderRadius=(zoom*38)+'px';
        studio.classList.toggle('deep',p>.46);
        document.body.classList.toggle('focus-story',p>.36 && rect.bottom>vh*.80);
        press.style.opacity=ease(.15,.55,p);
        const swing=ease(1.02,1.96,p);
        const gap=(.35+.65*form)*(1-.70*Math.sin(swing*Math.PI));
        const rot=-34+70*Math.sin(swing*Math.PI)-4*swing;
        const stack=q('.rig');
        stack.style.transform='translate3d('+((mobile?0:-46)*(1-form))+'%,'+(4*(1-form))+'%,0) rotateZ('+(4+2*swing)+'deg) rotateX(-13deg) rotateY('+rot+'deg) scale('+(.56+.44*form)+')';
        const depth=stack.offsetWidth*gap;
        const zl=[-.29,-.06,.105,.165,.225,.31];
        sheets.forEach((s,i)=>{
          const z=zl[i];
          s.style.transform='translate3d('+(z*-10)+'%,'+(z*6)+'%,'+(depth*z)+'px)';
        });
        stack.style.setProperty('--data',ease(1.27,1.6,p));
        stack.style.setProperty('--draw',ease(1.28,1.93,p));
        stack.style.setProperty('--distance',gap);
        verses.forEach((v,i)=>{
          const d=p-i-1;
          v.style.opacity=ease(i===0?-.69:-.51,-.14,d)*(1-ease(.10,.51,d));
          v.style.transform='translateY('+(d*h*(innerWidth<=760?.83:.66))+'px)';
          v.style.pointerEvents=Math.abs(d)<.48?'auto':'none';
        });
        count.textContent=p<.55?'01 / 03':p<1.50?'02 / 03':'03 / 03';
        q('b',anchor).textContent=p<.65?'See how it works':p<1.65?'See the numbers':'See the posts';
        meter.style.transform='scaleX('+(.06+.94*p/2)+')';
        anchor.href=p<.65?'#intro':p<1.65?'#writing':'#proof';
      }
    }
    for(const el of moving){
      if(!el.isConnected||reduce.matches)continue;
      const rect=el.getBoundingClientRect();
      const dist=(rect.top-(parseFloat(el.style.getPropertyValue('--rise'))||0))/vh;
      const r=ease(.62,1.04,dist);
      el.style.setProperty('--rise',(r*42)+'px');
      el.style.setProperty('--light',String(1-r*.66));
      el.classList.add('drift');
    }
    if(cards.length && !reduce.matches && innerWidth>920){
      for(let i=0;i<cards.length;i+=3){
        const row=cards[i], parent=row.offsetParent;
        const top=parent ? parent.getBoundingClientRect().top + row.offsetTop : row.getBoundingClientRect().top;
        const fold=ease(.49,1.08,top/vh);
        cards.slice(i,i+3).forEach((el,j)=>{
          el.style.setProperty('--spin',((j-1)*fold*-29)+'deg');
          el.style.setProperty('--tilt',fold*(j===1?8:17)+'deg');
        });
      }
    }
    if(mountain&&!reduce.matches){
      const b=mountain.parentNode.getBoundingClientRect();
      mountain.style.setProperty('--shift',(clamp((vh-b.top)/(vh+b.height))*8-4)+'%');
    }
  }
  if(studio){
    for(const v of verses)v.addEventListener('focusin',()=>{if(rolling)v.parentNode.scrollIntoView({block:'start',behavior:'instant'})});
  }
  function tick(){
    running=false;
    if(dirty){dirty=false;layout();playback()}
  }
  function schedule(){dirty=true;if(!running){running=true;requestAnimationFrame(tick)}}
  const resize=()=>{size();schedule()};
  addEventListener('scroll',schedule,{passive:true});addEventListener('resize',resize);
  document.addEventListener('visibilitychange',schedule);reduce.addEventListener('change',resize);
  document.fonts.ready.then(resize);resize();
})();
