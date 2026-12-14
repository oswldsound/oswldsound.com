(() => {
  // Fallback for browsers without native grouped disclosures.
  const items = [...document.querySelectorAll('.faq details')];
  if (!('name' in document.createElement('details'))) {
    for (const item of items) item.addEventListener('toggle', () => {
      if (item.open) for (const other of items) if (other !== item) other.open = false;
    });
  }
  const page = document.documentElement;
  const strip = document.querySelector('.offers');
  const rail = strip.parentElement;
  const choices = [...strip.children];
  const navigation = [...document.querySelectorAll('[data-slide]')];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  page.classList.add('js');

  function updateNavigation() {
    const end = strip.scrollWidth - strip.clientWidth;
    const pos = Math.max(0, Math.min(end, strip.scrollLeft));
    rail.classList.toggle('at-end', pos >= end - 2);
    rail.classList.toggle('moved', pos > 2);
    strip.tabIndex = end > 1 ? 0 : -1;
    const index = end > 0 ? Math.round((pos / end) * (choices.length - 1)) : 0;
    navigation.forEach((button, i) => button.setAttribute('aria-pressed',String(i===index)));
  }
  function select(index) {
    const col = choices[index];
    const left = col.offsetLeft + col.offsetWidth/2 - (strip.clientWidth - parseFloat(getComputedStyle(strip).paddingRight))/2;
    strip.scrollTo({left:Math.max(0,left),behavior:reduced.matches?'instant':'smooth'});
    if (reduced.matches) updateNavigation();
  }
  navigation.forEach((b,i) => b.addEventListener('click',()=>select(i)));
  strip.addEventListener('scroll',updateNavigation,{passive:true});
  strip.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key) || strip.tabIndex<0) return;
    e.preventDefault();
    let i = navigation.findIndex(b=>b.getAttribute('aria-pressed')==='true');
    i = e.key==='Home'?0:e.key==='End'?choices.length-1:i+(e.key==='ArrowRight'?1:-1);
    select(Math.max(0,Math.min(choices.length-1,i)));
  });
  new ResizeObserver(updateNavigation).observe(strip);
  updateNavigation();

  document.querySelectorAll('.read').forEach(link=>{
    const modal=document.querySelector(link.hash);
    if (!modal.showModal) return;
    const terms=modal.querySelector('.terms');
    link.addEventListener('click',e=>{
      e.preventDefault();
      // Safari may leave pointer focus on the scrollable comparison instead of the link.
      link.focus({preventScroll:true});
      modal.showModal();
      terms.scrollTop=0;
    });
    modal.querySelector('.close').addEventListener('click',e=>{
      if (!modal.open) return;
      e.preventDefault();
      modal.close();
    });
    modal.addEventListener('click',e=>{if(e.target===modal) modal.close();});
  });
})();
