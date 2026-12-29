(() => {
  const box = document.getElementById('viewer');
  if (!box || !box.showModal) return;
  const scroll = box.querySelector('.view-scroll');
  document.querySelectorAll('a.expand').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      const image = new Image();
      image.alt = link.querySelector('img').alt;
      image.src = link.href;
      image.onclick = () => image.classList.toggle("actual");
      scroll.replaceChildren(image);
      box.showModal();
      scroll.scrollTo(0,0);
    });
  });
  box.querySelector('button').onclick = () => box.close();
  box.addEventListener('click',event=>{if(event.target===box) box.close()});
})();
