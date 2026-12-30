(() => {
  const stage=document.querySelector('.idea-loop-stage');
  if(!stage)return;
  const button=stage.querySelector('.idea-loop-pause');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const desktop=matchMedia('(min-width:761px) and (hover:hover) and (pointer:fine)');
  let visible=false,paused=false,raf=0;
  function sync(){stage.dataset.active=String(visible&&!document.hidden&&!reduce.matches);button.hidden=reduce.matches;stage.classList.toggle('is-paused',paused);button.setAttribute('aria-pressed',String(paused));button.setAttribute('aria-label',paused?'Resume loop animation':'Pause loop animation');button.title=button.getAttribute('aria-label')}
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()},{threshold:.05}).observe(stage);else{visible=true;sync()}
  button.addEventListener('click',()=>{paused=!paused;sync()});
  function reset(){stage.style.setProperty('--loop-x','0deg');stage.style.setProperty('--loop-y','0deg');stage.style.setProperty('--loop-depth','1')}
  stage.addEventListener('pointermove',ev=>{if(!desktop.matches||reduce.matches)return;const rect=stage.getBoundingClientRect();const x=(ev.clientX-rect.left)/rect.width-.5,y=(ev.clientY-rect.top)/rect.height-.5;cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{stage.style.setProperty('--loop-x',(-y*9)+'deg');stage.style.setProperty('--loop-y',(x*13)+'deg');stage.style.setProperty('--loop-depth',String(1+Math.abs(x)*.4))})});
  stage.addEventListener('pointerleave',()=>{cancelAnimationFrame(raf);reset()});
  desktop.addEventListener('change',reset);reduce.addEventListener('change',()=>{reset();sync()});document.addEventListener('visibilitychange',sync);sync();
})();
