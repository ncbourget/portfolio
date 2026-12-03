(() => {
  const views = [...document.querySelectorAll('[data-view]')];
  const grid = document.querySelector('.archive-grid');
  const index = document.querySelector('.archive-index');
  if (grid) {
    function sizeArchive() {
      const style = getComputedStyle(grid);
      const columns = style.gridTemplateColumns.split(' ').length;
      const tiles = grid.querySelectorAll('.archive-item:not([hidden])');
      if (!tiles.length) return;
      const ratio = getComputedStyle(tiles[0]).aspectRatio.split('/').map(Number);
      const aspect = ratio[0] / (ratio[1] || 1);
      const columnGap = parseFloat(style.columnGap) || 0;
      const rowGap = parseFloat(style.rowGap) || 0;
      const rows = Math.ceil(tiles.length / columns);
      const tileWidth = (grid.clientWidth - columnGap * (columns - 1)) / columns;
      grid.style.minHeight = `${rows * tileWidth / aspect + (rows - 1) * rowGap}px`;
    }
    sizeArchive();
    new ResizeObserver(sizeArchive).observe(grid);
  }
  views.forEach(button => button.addEventListener('click', () => {
    const isIndex = button.getAttribute('aria-pressed') !== 'true';
    grid.hidden = isIndex;
    index.hidden = !isIndex;
    button.setAttribute('aria-pressed', String(isIndex));
  }));
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let slidesPaused = motion.matches;
  motion.addEventListener('change', event => {
    slidesPaused = event.matches;
  });
  document.querySelectorAll('[data-tile-slideshow]').forEach((tile, tileNumber) => {
    const images = [...tile.querySelectorAll('.archive-slide')];
    let current = 0;
    let interacting = false;
    const show = next => {
      current = next;
      images.forEach((image, i) => {
        image.classList.toggle('is-active', i === current);
        image.setAttribute('aria-hidden', String(i !== current));
      });
    };
    tile.addEventListener('mouseenter', () => { interacting = true; });
    tile.addEventListener('mouseleave', () => { interacting = false; });
    window.setInterval(() => {
      if (slidesPaused || document.hidden || tile.hidden || grid?.hidden || interacting || tile.contains(document.activeElement)) return;
      const rect = tile.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      const next = (current + 1) % images.length;
      if (images[next].complete && images[next].naturalWidth) show(next);
    }, 3050 + tileNumber * 230);
  });
  if (grid && ['#about', '#contact', '#award-words'].includes(location.hash)) {
    location.replace(`info.html${location.hash}`);
  }
  const award = document.querySelector('#award-words');
  const trigger = document.querySelector('[data-award-overlay]');
  if (award && trigger) {
    const close = award.querySelector('.award-close');
    const hide = () => {
      award.classList.remove('is-open');
      award.setAttribute('aria-hidden', 'true');
      document.documentElement.classList.remove('dialog-open');
      trigger.focus();
    };
    trigger.addEventListener('click', () => {
      award.classList.add('is-open');
      award.setAttribute('aria-hidden', 'false');
      award.setAttribute('aria-modal', 'true');
      document.documentElement.classList.add('dialog-open');
      close.focus();
    });
    close.addEventListener('click', hide);
    award.addEventListener('click', event => { if (event.target === award) hide(); });
    award.addEventListener('keydown', event => {
      if (event.key === 'Escape') hide();
      if (event.key === 'Tab') { event.preventDefault(); close.focus(); }
    });
  }
  const chapterLinks = [...document.querySelectorAll('.project-index-links a')];
  if (chapterLinks.length) {
    const chapters = [...document.querySelectorAll('.project-chapter[id]')];
    let jumping = false, jt;
    function mark(id) {
      chapterLinks.forEach(link => {
        if (link.hash === `#${id}`) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }
    const chapterObserver = new IntersectionObserver(entries => {
      const visible = entries.find(entry => entry.isIntersecting);
      if (!visible || jumping) return;
      mark(visible.target.id);
    }, {rootMargin: '-5% 0px -65% 0px'});
    chapters.forEach(chapter => chapterObserver.observe(chapter));
    let goal, tries = 0;
    function go() {
      goal.scrollIntoView({behavior: 'smooth', block: 'start'});
      clearTimeout(jt);
      jt = setTimeout(done, 1500);
    }
    function done() {
      const off = Math.abs(goal.getBoundingClientRect().top);
      const bottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
      if (off > 2 && !bottom && tries < 4) { tries++; go(); return; }
      jumping = false;
      clearTimeout(jt);
      window.removeEventListener('scrollend', done);
    }
    chapterLinks.forEach(link => link.addEventListener('click', e => {
      const el = document.getElementById(link.hash.slice(1));
      if (!el) return;
      e.preventDefault();
      jumping = true;
      goal = el;
      tries = 0;
      mark(el.id);
      history.replaceState(null, '', link.hash);
      window.removeEventListener('scrollend', done);
      window.addEventListener('scrollend', done);
      go();
    }));
  }
  const lightbox = document.querySelector('.image-lightbox');
  if (lightbox) {
    lightbox.setAttribute('role', 'dialog');
    lightbox.setAttribute('aria-modal', 'true');
    lightbox.setAttribute('aria-label', 'Project image preview');
    let origin;
    document.querySelectorAll('.zoomable-image').forEach(image => {
      image.addEventListener('click', () => { origin = image; });
      image.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') origin = image;
      });
    });
    new MutationObserver(() => {
      if (lightbox.getAttribute('aria-hidden') === 'true') origin?.focus({preventScroll:true});
    }).observe(lightbox, {attributes:true, attributeFilter:['aria-hidden']});
    lightbox.addEventListener('keydown', event => {
      if (event.key === 'Tab') {event.preventDefault(); lightbox.querySelector('button').focus();}
    });
  }
})();
(function () {
  var box = document.getElementById('contact');
  if (!box) return;
  var t;
  function flash() {
    clearTimeout(t);
    box.classList.add('is-flashing');
    box.scrollIntoView({behavior: 'smooth', block: 'center'});
    t = setTimeout(function () { box.classList.remove('is-flashing'); }, 1400);
  }
  document.querySelectorAll('a[href$="#contact"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      history.replaceState(null, '', '#contact');
      flash();
    });
  });
  if (location.hash === '#contact') flash();
})();
document.querySelectorAll('.archive-item').forEach(function (tile) {
  var cap = tile.querySelector('.tile-caption');
  if (!cap) return;
  var last = -7000;
  tile.addEventListener('mouseenter', function () {
    var now = performance.now();
    if (now - last < 7000) return;
    last = now;
    cap.classList.add('flicked');
  });
  cap.addEventListener('animationend', function () { cap.classList.remove('flicked'); });
});
(function () {
  var side = document.querySelector('.detail-page .project-notes');
  if (!side) return;
  function check() {
    side.classList.toggle('more', side.scrollTop + side.clientHeight < side.scrollHeight - 2);
    side.classList.toggle('scrolled', side.scrollTop > 2);
  }
  side.addEventListener('scroll', check, {passive: true});
  addEventListener('resize', check);
  addEventListener('load', check);
  check();
})();
document.querySelectorAll('.footer-nav a[href="#top"]').forEach(function (a) {
  a.addEventListener('click', function (e) {
    e.preventDefault();
    history.replaceState(null, '', location.pathname);
    scrollTo({top: 0, behavior: 'smooth'});
  });
});
