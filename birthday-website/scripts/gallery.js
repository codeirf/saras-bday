/**
 * Photo gallery enhancements (lightbox + lazy loading scaffolding)
 */
(function(){
  // Build a single reusable lightbox for both memory placeholder cards and childhood gallery
  const allSelectors = '.photo-card, .childhood-item';
  const items = Array.from(document.querySelectorAll(allSelectors));
  if(!items.length) return;
  const lb = document.createElement('div');
  lb.id='lightbox';
  lb.innerHTML = '<div class="lb-backdrop"></div><div class="lb-content" role="dialog" aria-modal="true" aria-label="Photo viewer"><button class="lb-close" aria-label="Close">×</button><div class="lb-body"></div><div class="lb-nav"><button class="lb-prev" aria-label="Previous">←</button><button class="lb-next" aria-label="Next">→</button></div></div>';
  document.body.appendChild(lb);
  const body = lb.querySelector('.lb-body');
  const closeBtn = lb.querySelector('.lb-close');
  const backdrop = lb.querySelector('.lb-backdrop');
  const prevBtn = lb.querySelector('.lb-prev');
  const nextBtn = lb.querySelector('.lb-next');
  let currentIndex = -1;

  function focusTrap(){
    const focusables = lb.querySelectorAll('button');
    const first = focusables[0];
    const last = focusables[focusables.length-1];
    lb.addEventListener('keydown',e=>{
      if(e.key==='Tab'){
        if(e.shiftKey && document.activeElement===first){ e.preventDefault(); last.focus(); }
        else if(!e.shiftKey && document.activeElement===last){ e.preventDefault(); first.focus(); }
      }
    });
  }

  function open(index){
    currentIndex = index;
    const el = items[currentIndex];
    let imgHTML=''; let caption='';
    if(el.classList.contains('childhood-item')){
      const img = el.querySelector('img');
      imgHTML = `<img src="${img.src}" alt="${img.alt}" class="lb-img" />`;
      caption = img.alt;
    } else if (el.classList.contains('photo-card')) {
      const emoji = el.querySelector('.photo-emoji')?.outerHTML || '';
      caption = el.dataset.caption || el.querySelector('.photo-caption h4')?.textContent || '';
      imgHTML = `<div class="lb-photo-placeholder" style="font-size:4rem;">${emoji}</div>`;
    }
    body.innerHTML = `${imgHTML}<p class="lb-caption">${caption} <span class="lb-count">(${currentIndex+1}/${items.length})</span></p>`;
    lb.classList.add('show');
    document.body.style.overflow='hidden';
    setTimeout(()=> closeBtn.focus(), 50);
  }
  function close(){
    lb.classList.remove('show');
    document.body.style.overflow='';
  }
  function nav(dir){
    if(currentIndex===-1) return;
    const next = (currentIndex + dir + items.length) % items.length;
    open(next);
  }

  items.forEach((el,i)=>{
    el.setAttribute('tabindex','0');
    el.addEventListener('click',()=>open(i));
    el.addEventListener('keydown',e=>{ if(e.key==='Enter' || e.key===' ') { e.preventDefault(); open(i);} });
  });
  ;[backdrop,closeBtn].forEach(b=> b.addEventListener('click', close));
  prevBtn.addEventListener('click',()=>nav(-1));
  nextBtn.addEventListener('click',()=>nav(1));
  document.addEventListener('keydown',e=>{
    if(!lb.classList.contains('show')) return;
    if(e.key==='Escape') close();
    else if(e.key==='ArrowLeft') nav(-1);
    else if(e.key==='ArrowRight') nav(1);
  });
  focusTrap();
})();
