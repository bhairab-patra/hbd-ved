// ---- Data ----
const galleryPhotos = ['g1', 'g2', 'g3', 'g4'];
const videoData = [
  { seed: 'v1', title: 'Birthday Teaser', duration: '00:45' },
  { seed: 'v2', title: 'Our Little Star Moments', duration: '01:20' },
  { seed: 'v3', title: 'Fun Time', duration: '00:58' },
  { seed: 'v4', title: 'Birthday Wishes', duration: '01:15' },
];

function photoUrl(seed, w = 500, h = 375) {
  return `https://picsum.photos/seed/${seed}/${w}/${h}`;
}

// ---- Gallery ----
function renderGallery() {
  const grid = document.getElementById('galleryGrid');
  galleryPhotos.forEach((seed, idx) => {
    const item = document.createElement('div');
    item.className = 'gallery__item';
    item.innerHTML = `
      <img src="${photoUrl(seed)}" alt="Memory photo" loading="lazy">
      <div class="heart-burst">❤️</div>
    `;
    item.addEventListener('dblclick', () => burstHeart(item));
    item.addEventListener('click', () => {
      setTimeout(() => { if (!item.dataset.dblclicked) openLightboxAt(idx); }, 220);
    });
    grid.appendChild(item);
  });
}

function burstHeart(item) {
  item.dataset.dblclicked = 'true';
  const burst = item.querySelector('.heart-burst');
  burst.classList.remove('burst');
  void burst.offsetWidth;
  burst.classList.add('burst');
  setTimeout(() => { delete item.dataset.dblclicked; }, 300);
}

// ---- Videos ----
function renderVideos() {
  const grid = document.getElementById('videosGrid');
  videoData.forEach((v, idx) => {
    const card = document.createElement('div');
    card.className = 'video-card';
    card.innerHTML = `
      <div class="video-card__thumb">
        <img src="${photoUrl(v.seed)}" alt="${v.title}" loading="lazy">
        <div class="video-card__play"><span><svg class="play-icon" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span></div>
        <div class="video-card__duration">${v.duration}</div>
      </div>
    `;
    card.addEventListener('click', () => openVideoLightboxAt(idx));
    grid.appendChild(card);
  });
}

// ---- Lightbox (carousel for both gallery and videos) ----
const lightboxEl = document.getElementById('lightbox');
const lightboxImgEl = document.getElementById('lightboxImg');
const lightboxPrevBtn = document.getElementById('lightboxPrev');
const lightboxNextBtn = document.getElementById('lightboxNext');
let lightboxMode = null; // 'gallery' | 'video'
let lightboxIndex = -1;

function openLightboxAt(index) {
  lightboxMode = 'gallery';
  lightboxIndex = ((index % galleryPhotos.length) + galleryPhotos.length) % galleryPhotos.length;
  lightboxImgEl.src = photoUrl(galleryPhotos[lightboxIndex], 1200, 900);
  lightboxEl.classList.add('open');
}

function openVideoLightboxAt(index) {
  lightboxMode = 'video';
  lightboxIndex = ((index % videoData.length) + videoData.length) % videoData.length;
  lightboxImgEl.src = photoUrl(videoData[lightboxIndex].seed, 1200, 900);
  lightboxEl.classList.add('open');
}

function lightboxNext() {
  if (lightboxMode === 'gallery') openLightboxAt(lightboxIndex + 1);
  else if (lightboxMode === 'video') openVideoLightboxAt(lightboxIndex + 1);
}

function lightboxPrev() {
  if (lightboxMode === 'gallery') openLightboxAt(lightboxIndex - 1);
  else if (lightboxMode === 'video') openVideoLightboxAt(lightboxIndex - 1);
}

function closeLightbox() {
  lightboxEl.classList.remove('open');
  lightboxMode = null;
}

document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
lightboxPrevBtn.addEventListener('click', lightboxPrev);
lightboxNextBtn.addEventListener('click', lightboxNext);
lightboxEl.addEventListener('click', (e) => {
  if (e.target.id === 'lightbox') closeLightbox();
});
document.addEventListener('keydown', (e) => {
  if (!lightboxEl.classList.contains('open')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowRight') lightboxNext();
  if (e.key === 'ArrowLeft') lightboxPrev();
});

// ---- Mobile nav ----
document.getElementById('navToggle').addEventListener('click', (e) => {
  document.querySelector('.nav').classList.toggle('nav--open');
  e.currentTarget.classList.toggle('open');
});

// ---- Story Viewer (Instagram-style) ----
const storyData = {
  'Joy Moments': ['h1a', 'h1b', 'h1c'],
  'Family': ['h2a', 'h2b', 'h2c'],
  'Adventures': ['h3a', 'h3b', 'h3c'],
  'Cuteness': ['h4a', 'h4b', 'h4c'],
  'Celebration': ['h5a', 'h5b', 'h5c'],
};
const storyKeys = Object.keys(storyData);
const STORY_DURATION_MS = 3500;

const storyState = { categoryIndex: 0, imageIndex: 0 };

const storyViewerEl = document.getElementById('storyViewer');
const storyProgressEl = document.getElementById('storyProgress');
const storyNameEl = document.getElementById('storyName');
const storyAvatarEl = document.getElementById('storyAvatar');
const storyImageEl = document.getElementById('storyImage');

function openStoryViewer(categoryName) {
  const idx = storyKeys.indexOf(categoryName);
  if (idx === -1) return;
  storyState.categoryIndex = idx;
  storyState.imageIndex = 0;
  storyViewerEl.classList.add('open');
  loadStoryCategory();
}

function closeStoryViewer() {
  storyViewerEl.classList.remove('open');
  storyImageEl.src = '';
}

function loadStoryCategory() {
  const name = storyKeys[storyState.categoryIndex];
  const images = storyData[name];
  storyProgressEl.innerHTML = '';
  images.forEach(() => {
    const seg = document.createElement('div');
    seg.className = 'story-viewer__segment';
    seg.innerHTML = '<div class="story-viewer__fill"></div>';
    storyProgressEl.appendChild(seg);
  });
  storyNameEl.textContent = name;
  storyAvatarEl.src = photoUrl(`h${storyState.categoryIndex + 1}`, 80, 80);
  playStorySegment();
}

function playStorySegment() {
  const name = storyKeys[storyState.categoryIndex];
  const images = storyData[name];
  const fills = storyProgressEl.querySelectorAll('.story-viewer__fill');

  fills.forEach((fill, i) => {
    fill.classList.remove('active', 'filled');
    fill.style.animationDuration = '';
    if (i < storyState.imageIndex) fill.classList.add('filled');
  });

  storyImageEl.src = photoUrl(images[storyState.imageIndex], 800, 1400);

  const activeFill = fills[storyState.imageIndex];
  activeFill.style.animationDuration = `${STORY_DURATION_MS}ms`;
  activeFill.classList.add('active');
  activeFill.addEventListener('animationend', onStorySegmentEnd, { once: true });
}

function onStorySegmentEnd() {
  advanceStory();
}

function advanceStory() {
  const images = storyData[storyKeys[storyState.categoryIndex]];
  if (storyState.imageIndex < images.length - 1) {
    storyState.imageIndex += 1;
    playStorySegment();
  } else if (storyState.categoryIndex < storyKeys.length - 1) {
    storyState.categoryIndex += 1;
    storyState.imageIndex = 0;
    loadStoryCategory();
  } else {
    closeStoryViewer();
  }
}

function rewindStory() {
  if (storyState.imageIndex > 0) {
    storyState.imageIndex -= 1;
    playStorySegment();
  } else if (storyState.categoryIndex > 0) {
    storyState.categoryIndex -= 1;
    storyState.imageIndex = storyData[storyKeys[storyState.categoryIndex]].length - 1;
    loadStoryCategory();
  } else {
    playStorySegment();
  }
}

document.querySelectorAll('.highlight').forEach(btn => {
  btn.addEventListener('click', () => openStoryViewer(btn.dataset.story));
});
document.getElementById('storyClose').addEventListener('click', closeStoryViewer);
document.getElementById('storyNext').addEventListener('click', advanceStory);
document.getElementById('storyPrev').addEventListener('click', rewindStory);
document.addEventListener('keydown', (e) => {
  if (!storyViewerEl.classList.contains('open')) return;
  if (e.key === 'Escape') closeStoryViewer();
  if (e.key === 'ArrowRight') advanceStory();
  if (e.key === 'ArrowLeft') rewindStory();
});

// ---- Highlights pagination dots ----
const highlightsScrollEl = document.getElementById('highlights');
const highlightsDotsEl = document.getElementById('highlightsDots');
const highlightItems = Array.from(document.querySelectorAll('.highlight'));
highlightItems.forEach(() => {
  const dot = document.createElement('span');
  highlightsDotsEl.appendChild(dot);
});
const highlightDots = Array.from(highlightsDotsEl.children);

function updateHighlightDots() {
  const scrollLeft = highlightsScrollEl.scrollLeft;
  let closestIndex = 0;
  let closestDistance = Infinity;
  highlightItems.forEach((item, i) => {
    const distance = Math.abs(item.offsetLeft - scrollLeft);
    if (distance < closestDistance) {
      closestDistance = distance;
      closestIndex = i;
    }
  });
  highlightDots.forEach((dot, i) => dot.classList.toggle('active', i === closestIndex));
}

highlightsScrollEl.addEventListener('scroll', updateHighlightDots);
updateHighlightDots();

// ---- Confetti on load ----
function launchConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  const colors = ['#ec4c78', '#e0a458', '#ffd166', '#7fc8f8', '#ffffff'];
  const count = 60;
  for (let i = 0; i < count; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    const size = 6 + Math.random() * 6;
    piece.style.width = `${size}px`;
    piece.style.height = `${size * 0.4}px`;
    piece.style.left = `${Math.random() * 100}vw`;
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.animationDuration = `${3 + Math.random() * 2.5}s`;
    piece.style.animationDelay = `${Math.random() * 0.6}s`;
    canvas.appendChild(piece);
    setTimeout(() => piece.remove(), 6000);
  }
}

// ---- Scroll reveal ----
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in-view');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// ---- Birthday number intro (1 pops in, 2 slides in slowly and collides -> "2nd") ----
const introEl = document.getElementById('introScreen');
const introStageEl = document.getElementById('introStage');
const introOneEl = document.getElementById('introOne');
const introTwoEl = document.getElementById('introTwo');
const introBurstEl = document.getElementById('introBurst');
const introLoaderEl = document.getElementById('introLoader');
const introSuffixEl = document.getElementById('introSuffix');
const introYearsEl = document.getElementById('introYears');
const introTextSmallEl = document.getElementById('introTextSmall');
const introTextBigEl = document.getElementById('introTextBig');
const introSubtitleEl = document.getElementById('introSubtitle');
const introCtaEl = document.getElementById('introCta');
let introTimers = [];

function playIntro() {
  document.body.style.overflow = 'hidden';
  // Title block (heart, "Happy Birthday", name, divider, "turning") animates in
  // automatically via CSS on load — no JS trigger needed.
  introTimers.push(setTimeout(() => introTwoEl.classList.add('launch'), 2200));
  introTimers.push(setTimeout(() => {
    introStageEl.classList.add('shake');
    introLoaderEl.classList.add('show');
  }, 4200));
  introTimers.push(setTimeout(() => {
    introLoaderEl.classList.remove('show');
    introLoaderEl.classList.add('hide');
    introBurstEl.classList.add('show');
  }, 5500));
  introTimers.push(setTimeout(() => {
    introOneEl.classList.add('knocked-out');
    introSuffixEl.classList.add('show');
  }, 5900));
  introTimers.push(setTimeout(() => introYearsEl.classList.add('show'), 6500));
  introTimers.push(setTimeout(() => introTextSmallEl.classList.add('show'), 7000));
  introTimers.push(setTimeout(() => introTextBigEl.classList.add('show'), 7400));
  introTimers.push(setTimeout(() => introSubtitleEl.classList.add('show'), 7800));
  introTimers.push(setTimeout(() => introCtaEl.classList.add('show'), 8300));
  // Safety-net auto-advance in case the user never taps the button
  introTimers.push(setTimeout(() => finishIntro(), 20000));
}

function finishIntro() {
  introTimers.forEach(clearTimeout);
  introTimers = [];
  introEl.classList.add('intro--hide');
  document.body.style.overflow = '';
  setTimeout(() => { introEl.style.display = 'none'; }, 650);
  launchConfetti();
}

introCtaEl.addEventListener('click', finishIntro);
playIntro();

// ---- Init ----
renderGallery();
renderVideos();
