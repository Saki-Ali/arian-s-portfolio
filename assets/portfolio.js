(() => {
const dialog = document.querySelector('dialog');
const media = document.getElementById('modal-media');
const title = document.getElementById('modal-title');
const original = document.getElementById('original-post');
const controls = document.querySelector('.album-controls');
const count = document.getElementById('album-count');
const strip = document.getElementById('ultra-strip');
const context = document.getElementById('album-context');
const back = document.getElementById('album-prev');
const forward = document.getElementById('album-next');
let active, items = [], slot = 0;

function buildStrip() {
  strip.hidden = items.length < 2;
  strip.replaceChildren();
  if (strip.hidden) return;
  items.forEach((item, index) => {
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.title = item.title;
    trigger.setAttribute('aria-label', `Show item ${index + 1}: ${item.title}`);
    const src = item.poster || (item.type === 'photo' ? item.src : '');
    if (src) {
      const thumb = new Image();
      thumb.src = src;
      thumb.alt = '';
      trigger.append(thumb);
    }
    const number = document.createElement('i');
    number.textContent = String(index + 1).padStart(2, '0');
    number.setAttribute('aria-hidden', 'true');
    trigger.append(number);
    trigger.addEventListener('click', () => { if (index !== slot) { slot = index; showItem(); } });
    strip.append(trigger);
  });
}

function showItem(play = false) {
  const item = items[slot];
  const href = new URL(item.post.replace(/^\/+/, ''), 'https://www.instagram.com/');
  if (!href.pathname.endsWith('/')) href.pathname += '/';
  original.href = href.href;
  const video = item.type === 'video';
  const node = document.createElement(video ? 'video' : 'img');
  node.src = item.src;
  if (video) {
    node.controls = true;
    node.playsInline = true;
    node.preload = 'metadata';
    if (item.poster) node.poster = item.poster;
    node.setAttribute('aria-label', item.title);
  } else {
    node.alt = item.alt || item.title;
  }
  media.replaceChildren(node);
  controls.hidden = items.length < 2;
  for (const [index, thumb] of Array.from(strip.children).entries()) {
    if (index === slot) thumb.setAttribute('aria-current', 'true');
    else thumb.removeAttribute('aria-current');
  }
  count.textContent = `${slot + 1} of ${items.length} · ${item.title}`;
  if (play && video) node.play().catch(() => {});
}

function move(step) {
  if (items.length < 2) return;
  slot = (slot + step + items.length) % items.length;
  showItem();
}

for (const el of document.querySelectorAll('[data-type]')) {
  el.addEventListener('click', () => {
    active = el;
    const d = el.dataset;
    const base = {
      type: d.type,
      src: 'https://arian-photo-first.ali-saki2004.chatgpt.site/assets/reels/' + d.key + (d.type === 'video' ? '.mp4' : '.webp'),
      poster: d.poster && 'https://arian-photo-first.ali-saki2004.chatgpt.site/assets/reels/' + d.poster + '.webp',
      alt: el.querySelector('img')?.alt,
      title: d.key === 'oct14a' ? 'Under violet light' : d.title,
      post: d.post
    };
    const catalog = window.arianProjects || {};
    const extra = (catalog[d.key] || []).filter(item => item.type === 'photo' || item.type === 'video');
    const replace = catalog._replace?.includes(d.key) && extra.length > 0;
    items = replace ? extra : [base, ...extra];
    title.textContent = d.title;
    context.textContent = el.querySelector('.project-caption .eyebrow')?.textContent || '';
    context.hidden = !context.textContent;
    slot = 0;
    buildStrip();
    showItem();
    dialog.showModal();
    if (d.type === 'video') media.querySelector('video')?.play().catch(() => {});
  });
}

back.addEventListener('click', () => move(-1));
forward.addEventListener('click', () => move(1));
dialog.addEventListener('keydown', e => {
  if (e.target instanceof HTMLVideoElement || items.length < 2) return;
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault();
    move(e.key === 'ArrowLeft' ? -1 : 1);
  }
});
dialog.addEventListener('close', () => {
  media.replaceChildren();
  strip.replaceChildren();
  active?.focus({ preventScroll: true });
});

const track=document.getElementById('reel-track'),prev=document.getElementById('prev'),next=document.getElementById('next'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
const edge=()=>{prev.disabled=track.scrollLeft<4;next.disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-4;prev.parentElement.hidden=track.scrollWidth<=track.clientWidth+4};const shift=dir=>track.scrollBy({left:dir*((track.firstElementChild?.getBoundingClientRect().width??210)+14),behavior:reduce.matches?'auto':'smooth'});
prev.addEventListener('click',()=>shift(-1));next.addEventListener('click',()=>shift(1));track.addEventListener('scroll',edge,{passive:true});edge();
const projectTrack = document.getElementById('project-track');
const projectBack = document.getElementById('project-prev');
const projectNext = document.getElementById('project-next');
const sceneButtons = Array.from(document.querySelectorAll('[data-scene-filter]'));
const projectCards = Array.from(projectTrack.querySelectorAll('[data-scene]'));
const status = document.getElementById('project-status');
function projectEdges() {
  const max = projectTrack.scrollWidth - projectTrack.clientWidth;
  projectBack.disabled = projectTrack.scrollLeft <= 3;
  projectNext.disabled = projectTrack.scrollLeft >= max - 3;
}
function shiftProjects(dir) {
  const card = projectCards.find(c => !c.hidden);
  if (!card) return;
  const gap = parseFloat(getComputedStyle(projectTrack).columnGap) || 0;
  projectTrack.scrollBy({left: dir * (card.getBoundingClientRect().width + gap), behavior: reduce.matches ? 'instant' : 'smooth'});
}
for (const button of sceneButtons) {
  button.addEventListener('click', () => {
    const key = button.dataset.sceneFilter;
    for (const option of sceneButtons) option.setAttribute('aria-pressed', String(option === button));
    let visible = 0;
    for (const card of projectCards) {
      card.hidden = key !== 'all' && card.dataset.scene !== key;
      if (!card.hidden) visible++;
    }
    projectTrack.scrollTo({left: 0, behavior:'instant'});
    status.textContent = visible + (visible === 1 ? ' project' : ' projects');
    projectEdges();
  });
}
projectBack.addEventListener('click', () => shiftProjects(-1));
projectNext.addEventListener('click', () => shiftProjects(1));
projectTrack.addEventListener('scroll', projectEdges, {passive:true});
addEventListener('resize',projectEdges,{passive:true});
projectEdges();
const quickIndex = document.getElementById('quick-index');
quickIndex.hidden = false;
quickIndex.addEventListener('click', event => {
  const button = event.target.closest('[data-jump]');
  if (!button) return;
  const card = projectCards.find(project => project.dataset.key === button.dataset.jump);
  if (!card) return;
  if (card.hidden) sceneButtons[0].click();
  card.click();
  active = button;
});
const hero = document.querySelector('.hero');
const targets = Array.from(document.querySelectorAll('.scroll-target'));
const reels = Array.from(document.querySelectorAll('.reel.scroll-target'));
const clamp = n => Math.min(1, Math.max(0, n));
const smooth = (from, to, n) => {
  const t = clamp((n - from) / (to - from));
  return t * t * (3 - 2 * t);
};
let frame = 0;
function paint() {
  frame = 0;
  if (reduce.matches) return;
  const screen = innerHeight;
  const p = clamp(scrollY / Math.max(1, hero.offsetHeight));
  const rects = targets.map(el => el.getBoundingClientRect().top - (parseFloat(el.style.getPropertyValue('--shift')) || 0));
  const exit = smooth(.015, .62, p);
  const titleExit = smooth(.02, .44, p);
  const coverExit = smooth(.15, .95, p);

  // The text runs ahead of the image; both cut into the same dark surface.
  hero.style.setProperty('--hero-lift', `${-132 * exit}px`);
  hero.style.setProperty('--hero-opacity', 1 - titleExit);
  hero.style.setProperty('--frame-opacity', 1 - coverExit * .88);
  hero.style.setProperty('--drift', `${p * Math.min(78, screen * .09)}px`);
  hero.style.setProperty('--lens', 1 + .052 * p);
  hero.style.setProperty('--cue-opacity', 1 - smooth(.3, .83, p));

  targets.forEach((el, i) => {
    const reel = reels.indexOf(el);
    const stagger = reel < 0 ? 0 : reel * .045;
    const travel = (screen - rects[i]) / Math.max(screen, 1);
    const rise = smooth(-.1 + stagger, .45 + stagger, travel);
    el.style.setProperty('--shift', `${(1 - rise) * (reel < 0 ? 52 : 62)}px`);
    el.style.setProperty('--opacity', (reel < 0 ? .32 : .26) + rise * (reel < 0 ? .68 : .74));
    el.style.setProperty('--zoom', 1 + (1 - rise) * .095);
    el.style.setProperty('--light', .65 + rise * .35);
    el.style.setProperty('--arrive', .94 + .06 * rise);
  });
}
function queue() { if (!frame) frame = requestAnimationFrame(paint); }
addEventListener('scroll', queue, {passive:true});
addEventListener('resize', () => { queue(); edge(); }, {passive:true});
reduce.addEventListener?.('change', queue);
document.fonts.ready.then(queue);
queue();
})();
