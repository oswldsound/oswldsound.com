(() => {
  const items = [...document.querySelectorAll('.faq details')];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const motions = new Map();

  // Keep the native disclosure open until its visible answer has collapsed.
  // This avoids relying on the browser to animate hidden details content.
  function moveAnswer(item, closing, switching = false) {
    const answer = item.querySelector('.answer');
    const summary = item.querySelector('summary');
    const previous = motions.get(item);
    const rect = answer.getBoundingClientRect();
    const available = Math.max(0, item.clientHeight - summary.getBoundingClientRect().height);
    const height = Math.min(rect.height, available);
    const padding = Math.min(parseFloat(getComputedStyle(answer).paddingBottom), height);
    const name = previous ? previous.name : item.getAttribute('name');

    if (previous) {
      previous.animation.onfinish = null;
      previous.animation.cancel();
    }
    item.setAttribute('data-faq-motion', '');
    item.toggleAttribute('data-faq-closing', closing);
    if (closing) {
      // Allow the next disclosure to open while this one animates out.
      item.removeAttribute('name');
    } else if (name !== null) {
      item.setAttribute('name', name);
    }
    const targetHeight = closing ? 0 : answer.getBoundingClientRect().height;
    const targetPadding = closing ? 0 : parseFloat(getComputedStyle(answer).paddingBottom);
    const animation = answer.animate([
      {height: height + 'px', paddingBottom: padding + 'px'},
      {height: targetHeight + 'px', paddingBottom: targetPadding + 'px'}
    ], {
      duration: switching || !closing ? 160 : 240,
      easing: switching || !closing ? 'ease-out' : 'cubic-bezier(.36,0,.2,1)',
      fill: 'both'
    });
    motions.set(item, {animation, name, closing});
    animation.onfinish = () => {
      if (closing) {
        item.open = false;
        // Commit the native closed state before restoring the answer's height.
        void item.offsetHeight;
      }
      animation.cancel();
      item.removeAttribute('data-faq-motion');
      item.removeAttribute('data-faq-closing');
      if (name !== null) item.setAttribute('name', name);
      motions.delete(item);
    };
  }

  for (const item of items) {
    item.querySelector('summary').addEventListener('click', event => {
      if (reduced.matches || !item.querySelector('.answer').animate) return;
      event.preventDefault();
      if (item.open && !motions.get(item)?.closing) {
        moveAnswer(item, true);
        return;
      }
      for (const other of items) {
        if (other !== item && other.open && !motions.get(other)?.closing) moveAnswer(other, true, true);
      }
      if (motions.get(item)?.closing) moveAnswer(item, false);
      else item.open = true;
    });
  }

  // Fallback for browsers without native grouped disclosures.
  if (!('name' in document.createElement('details'))) {
    for (const item of items) item.addEventListener('toggle', () => {
      if (item.open && !motions.get(item)?.closing) {
        for (const other of items) {
          if (other !== item && !motions.get(other)?.closing) other.open = false;
        }
      }
    });
  }
  const strip = document.querySelector('.offers');
  const choices = [...strip.children];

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
