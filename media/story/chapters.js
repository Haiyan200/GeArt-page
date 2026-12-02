const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');

for (const figure of document.querySelectorAll('.motivation-card figure')) {
  const video = figure.querySelector('video');
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'clip-toggle';
  let inView = false;
  let manualPlayback = null;

  function updatePlayback() {
    if (inView && !document.hidden && (manualPlayback ?? !motionPreference.matches)) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }
  function updateLabel() {
    const action = video.paused ? 'Play' : 'Pause';
    toggle.textContent = action;
    toggle.setAttribute('aria-label', action + ' ' + figure.querySelector('figcaption span').textContent);
  }
  toggle.addEventListener('click', () => {
    manualPlayback = video.paused;
    if (manualPlayback) video.play().catch(() => {});
    else video.pause();
  });
  video.addEventListener('play', updateLabel);
  video.addEventListener('pause', updateLabel);
  video.controls = false;
  figure.querySelector('figcaption').append(toggle);
  updateLabel();
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    updatePlayback();
  }, { threshold: .15 }).observe(video);
  document.addEventListener('visibilitychange', updatePlayback);
  motionPreference.addEventListener('change', updatePlayback);
}

// Each hotspot and its caption share an example, identified by aria-controls.
const method = document.querySelector('#method');
const targets = [...method.querySelectorAll('.framework-target')];
const cards = [...method.querySelectorAll('.module-card')];
const controls = [...method.querySelectorAll('button[aria-controls]')];
const compactMethod = matchMedia('(max-width: 720px)');
let pinnedModule = null;

function showModule(id) {
  method.classList.toggle('spotlighting', Boolean(id));
  for (const control of controls) {
    const target = control.getAttribute('aria-controls');
    control.classList.toggle('is-active', target === id);
    control.setAttribute('aria-pressed', String(target === pinnedModule));
  }
  for (const card of cards) {
    const content = card.querySelector('.module-content');
    card.classList.toggle('is-active', content.id === id);
    const expanded = content.id === (id || targets[0].getAttribute('aria-controls'));
    card.classList.toggle('mobile-open', expanded);
    if (compactMethod.matches && !expanded) card.querySelector('video').pause();
  }
}

for (const element of [...targets, ...cards]) {
  const control = element.matches('button') ? element : element.querySelector('button');
  const id = control.getAttribute('aria-controls');
  element.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') showModule(id);
  });
  element.addEventListener('focusin', () => showModule(id));
  control.addEventListener('click', () => {
    pinnedModule = id;
    showModule(id);
  });
}

const videos = cards.map(card => card.querySelector('video'));
videos.forEach((video, index) => {
  video.addEventListener('play', () => {
    for (const other of videos) if (other !== video) other.pause();
    pinnedModule = cards[index].querySelector('.module-content').id;
    showModule(pinnedModule);
  });
});
method.addEventListener('pointerleave', () => {
  const focused = method.querySelector('button:focus-visible');
  showModule(focused?.getAttribute('aria-controls') || pinnedModule);
});
method.addEventListener('focusout', event => {
  if (!method.contains(event.relatedTarget)) showModule(pinnedModule);
});
method.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    pinnedModule = null;
    showModule(null);
  }
});
compactMethod.addEventListener('change', () => showModule(pinnedModule));
method.classList.add('interactive-framework');
method.querySelector('.framework-targets').hidden = false;
showModule(null);
