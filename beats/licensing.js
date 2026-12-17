(() => {
  // Fallback for browsers without native grouped disclosures.
  const items = [...document.querySelectorAll('.faq details')];
  if (!('name' in document.createElement('details'))) {
    for (const item of items) item.addEventListener('toggle', () => {
      if (item.open) for (const other of items) if (other !== item) other.open = false;
    });
  }
  const strip = document.querySelector('.offers');
  const choices = [...strip.children];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  function updateTabIndex() {
    strip.tabIndex = strip.scrollWidth > strip.clientWidth + 1 ? 0 : -1;
  }
  new ResizeObserver(updateTabIndex).observe(strip);
  updateTabIndex();

  strip.addEventListener('keydown', e => {
    if (strip.tabIndex < 0 || !['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
    e.preventDefault();
    const last = choices.length - 1;
    const end = strip.scrollWidth - strip.clientWidth;
    const current = Math.round(strip.scrollLeft / end * last);
    const next = e.key === 'Home' ? 0 : e.key === 'End' ? last : current + (e.key === 'ArrowRight' ? 1 : -1);
    const col = choices[Math.max(0, Math.min(last, next))];
    const width = strip.clientWidth - parseFloat(getComputedStyle(strip).paddingRight);
    const left = col.offsetLeft + (col.offsetWidth - width) / 2;
    strip.scrollTo({left: Math.max(0, left), behavior: reduced.matches ? 'instant' : 'smooth'});
  });

  document.querySelectorAll('.read').forEach(link=>{
    const modal=document.querySelector(link.hash);
    if (!modal.showModal) return;
    const terms=modal.querySelector('.terms');
    let pointerOpened = false;
    const restoreHover = () => link.classList.remove('dismissed');
    link.addEventListener('click',e=>{
      e.preventDefault();
      pointerOpened = e.detail > 0;
      // Safari may leave pointer focus on the scrollable comparison instead of the link.
      link.focus({preventScroll:true});
      modal.showModal();
      terms.scrollTop=0;
    });
    modal.addEventListener('close', () => {
      if (!pointerOpened || modal.open) return;
      // Preserve keyboard focus, but clear pointer feedback until the mouse moves again.
      link.classList.add('dismissed');
      link.addEventListener('pointermove', restoreHover, {once:true});
      if (document.activeElement === link) link.blur();
    });
    modal.querySelector('.close').addEventListener('click',e=>{
      if (!modal.open) return;
      e.preventDefault();
      modal.close();
    });
    modal.addEventListener('click',e=>{if(e.target===modal) modal.close();});
  });
})();
