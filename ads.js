// Client ads: brand filters, rail arrows and the dialog player.
// Without JavaScript every card is still a plain link to its video file.
(() => {
  const rail = document.querySelector('.ad-rail');
  const dialog = document.getElementById('ad-player');
  if (!rail || !dialog) return;

  const cards = [...rail.querySelectorAll('.ad-card')];
  const chips = [...document.querySelectorAll('.ad-filters button')];
  const railPrev = document.querySelector('.rail-prev');
  const railNext = document.querySelector('.rail-next');
  const video = document.getElementById('ad-video');
  const byId = (id) => document.getElementById(id);
  let list = cards;
  let current = 0;

  // Filters
  function setFilter(brand) {
    chips.forEach((chip) => chip.setAttribute('aria-pressed', String(chip.dataset.filter === brand)));
    cards.forEach((card) => { card.hidden = brand !== 'all' && card.dataset.brand !== brand; });
    list = cards.filter((card) => !card.hidden);
    rail.scrollLeft = 0;
    updateArrows();
  }
  chips.forEach((chip) => chip.addEventListener('click', () => setFilter(chip.dataset.filter)));
  document.querySelectorAll('[data-filter-link]').forEach((link) => {
    link.addEventListener('click', () => setFilter(link.dataset.filterLink));
  });

  // Rail arrows (hidden on phones, where the rail is swiped)
  function updateArrows() {
    if (!railPrev || !railNext) return;
    const max = rail.scrollWidth - rail.clientWidth - 2;
    railPrev.disabled = rail.scrollLeft <= 2;
    railNext.disabled = rail.scrollLeft >= max;
  }
  function step() {
    const first = list[0];
    return first ? (first.getBoundingClientRect().width + 16) * 2 : 500;
  }
  railPrev?.addEventListener('click', () => rail.scrollBy({ left: -step(), behavior: 'smooth' }));
  railNext?.addEventListener('click', () => rail.scrollBy({ left: step(), behavior: 'smooth' }));
  rail.addEventListener('scroll', updateArrows, { passive: true });
  window.addEventListener('resize', updateArrows);
  updateArrows();

  // Player
  function show(index) {
    if (!list.length) return;
    current = (index + list.length) % list.length;
    const card = list[current];
    const hook = card.querySelector('.ad-hook');
    byId('ad-player-brand').textContent = card.querySelector('.ad-brand').textContent;
    byId('ad-player-title').textContent = card.querySelector('h3').textContent;
    byId('ad-player-hook').textContent = hook ? hook.textContent : '';
    byId('ad-player-hook').hidden = !hook;
    byId('ad-player-desc').textContent = card.dataset.desc || '';
    byId('ad-player-tools').textContent = card.querySelector('.ad-tools').textContent;
    byId('ad-player-silent').hidden = !('silent' in card.dataset);
    byId('ad-player-count').textContent = `${current + 1} / ${list.length}`;
    video.poster = card.querySelector('img').getAttribute('src');
    video.src = card.querySelector('.ad-thumb').getAttribute('href');
    const playing = video.play();
    if (playing) playing.catch(() => {});
  }

  rail.addEventListener('click', (event) => {
    const thumb = event.target.closest('.ad-thumb');
    if (!thumb || typeof dialog.showModal !== 'function') return;
    event.preventDefault();
    if (!dialog.open) dialog.showModal();
    show(list.indexOf(thumb.closest('.ad-card')));
  });
  dialog.querySelector('.ad-prev').addEventListener('click', () => show(current - 1));
  dialog.querySelector('.ad-next').addEventListener('click', () => show(current + 1));
  dialog.querySelector('.ad-player-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('keydown', (event) => {
    if (event.target === video) return; // let the video's own arrow keys seek
    if (event.key === 'ArrowRight') { event.preventDefault(); show(current + 1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); show(current - 1); }
  });
  dialog.addEventListener('close', () => {
    if (dialog.open) return; // reopened before this late close event: keep the new video
    video.pause();
    video.removeAttribute('src');
    video.load();
  });
})();
