/* ============================================================
   BriefHere — app.js
   State machine · input validation · screen transitions
   ============================================================ */

/* ── CONFIG ────────────────────────────────────────────────── */
const CONFIG = {
  UNSPLASH_ACCESS_KEY:  'pWIJXFwRzvZvyuc2BwW0Q1pvzwBVk_YHhyaBIxbBq1A',
  FIREBASE_API_KEY:     'AIzaSyD-HJ1hmGqZf7AQtzOrbeeuQwZR6clE_Bw',
  FIREBASE_AUTH_DOMAIN: 'briefhere-e6abd.firebaseapp.com',
  FIREBASE_PROJECT_ID:  'briefhere-e6abd',
  GA4_MEASUREMENT_ID:   'G-17KMSKN2EZ',
  IMAGES_REQUESTED:     12,
  IMAGES_DISPLAYED:     8,
  CACHE_TTL_MS:         1800000,   // 30 minutes
  COOLDOWN_MS:          3000,
  MAX_BRIEF_LENGTH:     200,
  MIN_BRIEF_LENGTH:     3,
  API_TIMEOUT_MS:       8000,
};

/* ── App State ─────────────────────────────────────────────── */
let currentScreen  = 'input';
let lastKeyword    = '';
let lastBriefText  = '';
let currentPhotos  = [];
let cooldownActive = false;
let shufflePage    = 1;

/* ── DOM References ────────────────────────────────────────── */
const briefInput  = document.getElementById('brief-input');
const charCount   = document.getElementById('char-count');
const btnSubmit   = document.getElementById('btn-submit');
const btnShuffle  = document.getElementById('btn-shuffle');
const btnNewBrief = document.getElementById('btn-new-brief');
const imageGrid   = document.getElementById('image-grid');
const pdpaBanner  = document.getElementById('pdpa-banner');
const pdpaDismiss = document.getElementById('pdpa-dismiss');

/* ══════════════════════════════════════════════════════════════
   SCREEN TRANSITIONS
   ══════════════════════════════════════════════════════════════ */

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  // Always clean up exit animation (covers error + new-brief paths)
  document.getElementById('screen-input').classList.remove('screen-input--exiting');
  document.getElementById(id).classList.add('active');
  currentScreen = id.replace('screen-', '');
  window.scrollTo({ top: 0, behavior: 'instant' });
}

/* ══════════════════════════════════════════════════════════════
   INPUT SCREEN — character counter + button state
   ══════════════════════════════════════════════════════════════ */

briefInput.addEventListener('input', onBriefInput);

function onBriefInput() {
  const len     = briefInput.value.length;
  const max     = CONFIG.MAX_BRIEF_LENGTH;
  const trimmed = briefInput.value.trim();
  const ready   = trimmed.length >= CONFIG.MIN_BRIEF_LENGTH;

  // Update character counter (numbers stay in Latin font via .char-number)
  charCount.textContent = `${len}/${max}`;
  charCount.className   = 'char-number'
    + (len >= max            ? ' at-limit'   : '')
    + (len >= max * 0.85 && len < max ? ' near-limit' : '');

  // Button: enabled only when enough text and not in cooldown
  btnSubmit.disabled = !ready || cooldownActive;

  if (ready) {
    btnSubmit.classList.add('ready');
    btnSubmit.textContent = 'บรีฟเฮียมึงเจอกู';
  } else {
    btnSubmit.classList.remove('ready');
    btnSubmit.textContent = 'พิมพ์ก่อนค่อยกดนะจ๊ะ';
  }
}

/* ══════════════════════════════════════════════════════════════
   SUBMIT — brief → translate → fetch → results
   ══════════════════════════════════════════════════════════════ */

btnSubmit.addEventListener('click', handleSubmit);

// Cmd/Ctrl + Enter also submits
briefInput.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    if (!btnSubmit.disabled) handleSubmit();
  }
});

async function handleSubmit() {
  const briefText = briefInput.value.trim();
  if (briefText.length < CONFIG.MIN_BRIEF_LENGTH) return;
  if (cooldownActive) return;

  startCooldown();
  lastBriefText = briefText;
  shufflePage   = 1;

  trackEvent('brief_submitted', {
    brief_text: briefText,
    char_count: briefText.length,
    has_thai:   /[\u0E00-\u0E7F]/.test(briefText),
  });

  // Translate brief → Unsplash search keyword
  const { keyword, unknownWords } = translateBrief(briefText);
  lastKeyword = keyword;

  // Log words the database didn't recognise (silent — never breaks UI)
  if (unknownWords && unknownWords.length > 0) {
    unknownWords.forEach(word =>
      trackEvent('unknown_word_found', { word, brief_text: briefText })
    );
    logUnknownWords(unknownWords, briefText);
  }

  await fetchAndShow(keyword, briefText);
}

/* ══════════════════════════════════════════════════════════════
   SHUFFLE — same keyword, bypass cache for fresh results
   ══════════════════════════════════════════════════════════════ */

btnShuffle.addEventListener('click', async () => {
  if (!lastKeyword) return;
  shufflePage = (shufflePage % 5) + 1;  // cycle pages 1-5
  trackEvent('shuffle_clicked', {
    brief_text:       lastBriefText,
    previous_keyword: lastKeyword,
    page:             shufflePage,
  });
  await fetchAndShow(lastKeyword, lastBriefText, /* bustCache= */ true, shufflePage);
});

/* ══════════════════════════════════════════════════════════════
   NEW BRIEF — clear input, go back
   ══════════════════════════════════════════════════════════════ */

btnNewBrief.addEventListener('click', () => {
  trackEvent('new_brief_clicked', { session_image_count: currentPhotos.length });
  briefInput.value = '';
  onBriefInput();
  showScreen('screen-input');
  briefInput.focus();
});

/* ══════════════════════════════════════════════════════════════
   INPUT → LOADING TRANSITION ANIMATION
   Textarea morphs into the loading pill; other elements exit.
   API call runs in parallel so no time is wasted.
   ══════════════════════════════════════════════════════════════ */

function delay(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function animateInputToLoading() {
  const rect = briefInput.getBoundingClientRect();

  /* 1. Trigger exit animations on surrounding elements */
  document.getElementById('screen-input').classList.add('screen-input--exiting');

  /* 2. Create overlay at the textarea's exact position */
  const overlay = document.createElement('div');
  overlay.className = 'morph-overlay';
  Object.assign(overlay.style, {
    left:         `${rect.left}px`,
    top:          `${rect.top + window.scrollY}px`,
    width:        `${rect.width}px`,
    height:       `${rect.height}px`,
    borderRadius: '24px',
    opacity:      '1',
  });

  /* Spinner + label — invisible until morph settles */
  const spinner = document.createElement('span');
  spinner.className = 'spinner';
  spinner.setAttribute('aria-hidden', 'true');
  spinner.style.opacity = '0';

  const label = document.createElement('span');
  label.textContent  = 'กำลังหาไอเดียให้คุณ';
  label.style.opacity = '0';

  overlay.appendChild(spinner);
  overlay.appendChild(label);
  document.body.appendChild(overlay);

  /* 3. Force reflow so initial styles are painted, then animate */
  overlay.getBoundingClientRect();

  const pillW = 320;
  const pillH = 63;
  const cx    = (window.innerWidth  - pillW) / 2;
  const cy    = (window.innerHeight - pillH) / 2;

  overlay.style.transition = [
    'left          0.35s cubic-bezier(0.4, 0, 0.2, 1)',
    'top           0.35s cubic-bezier(0.4, 0, 0.2, 1)',
    'width         0.35s cubic-bezier(0.4, 0, 0.2, 1)',
    'height        0.35s cubic-bezier(0.4, 0, 0.2, 1)',
    'border-radius 0.35s ease',
  ].join(', ');

  overlay.style.left         = `${cx}px`;
  overlay.style.top          = `${cy}px`;
  overlay.style.width        = `${pillW}px`;
  overlay.style.height       = `${pillH}px`;
  overlay.style.borderRadius = '100px';

  /* 4. Fade in spinner + label after morph settles */
  await delay(230);
  spinner.style.transition  = 'opacity 0.15s ease';
  spinner.style.opacity     = '1';
  label.style.transition    = 'opacity 0.15s ease';
  label.style.opacity       = '1';

  /* 5. Brief pause so user can read the pill */
  await delay(150);

  /* 6. Fade out overlay — screen switch happens concurrently */
  overlay.style.transition = 'opacity 0.2s ease';
  overlay.style.opacity    = '0';
  setTimeout(() => overlay.remove(), 220);
}

/* ══════════════════════════════════════════════════════════════
   CORE FETCH FLOW
   loading screen → searchUnsplash → render → results screen
   ══════════════════════════════════════════════════════════════ */

async function fetchAndShow(keyword, briefText, bustCache = false, page = 1) {
  if (currentScreen === 'input') {
    /* Start API call in parallel with animation — no wasted time */
    const fetchPromise = searchUnsplash(keyword, bustCache, page);
    await animateInputToLoading();
    showScreen('screen-loading');

    try {
      /* Wait for BOTH the API and a minimum 3s loading screen */
      const [photos] = await Promise.all([fetchPromise, delay(1000)]);
      currentPhotos = photos;
      renderResults(photos);
      showScreen('screen-results');
    } catch (err) {
      trackEvent('api_error', {
        error_code: err.status  || 0,
        error_type: err.message || 'unknown',
        brief_text: briefText,
      });
      showScreen('screen-input');
      briefInput.classList.add('error');
      setTimeout(() => briefInput.classList.remove('error'), 2500);
    }
  } else {
    /* Shuffle path — no transition animation needed */
    showScreen('screen-loading');

    try {
      const photos = await searchUnsplash(keyword, bustCache, page);
      currentPhotos = photos;
      renderResults(photos);
      showScreen('screen-results');
    } catch (err) {
      trackEvent('api_error', {
        error_code: err.status  || 0,
        error_type: err.message || 'unknown',
        brief_text: briefText,
      });
      // On shuffle error: stay on results with previous photos rather than going to input
      if (currentPhotos.length > 0) {
        showScreen('screen-results');
      } else {
        showScreen('screen-input');
        briefInput.classList.add('error');
        setTimeout(() => briefInput.classList.remove('error'), 2500);
      }
    }
  }
}

/* ══════════════════════════════════════════════════════════════
   RENDER RESULTS
   Build image cards and inject into #image-grid
   ══════════════════════════════════════════════════════════════ */

function renderResults(photos) {
  // Clear previous run — safe because cards are built purely in JS
  imageGrid.innerHTML = '';

  photos.slice(0, CONFIG.IMAGES_DISPLAYED).forEach((photo, index) => {
    imageGrid.appendChild(buildImageCard(photo, index));
  });
}

function buildImageCard(photo, index) {
  /* ── Card shell ── */
  const card = document.createElement('div');
  card.className = 'image-card';
  card.setAttribute('role', 'listitem');

  /* ── Photo ── */
  const img = document.createElement('img');
  img.className = 'photo';
  img.src       = photo.urls.regular;
  img.loading   = 'lazy';
  img.decoding  = 'async';
  // alt is from Unsplash metadata, not user input — safe to set
  img.setAttribute('alt', photo.alt_description || '');

  /* ── Overlay ── */
  const overlay = document.createElement('div');
  overlay.className = 'card-overlay';

  /* ── Download button (top-right) ── */
  const dlBtn = document.createElement('button');
  dlBtn.className = 'download-btn';
  dlBtn.type      = 'button';
  dlBtn.setAttribute('aria-label', 'ดาวน์โหลดรูปภาพ');
  // SVG icon — not user-supplied, safe innerHTML here
  dlBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none"
    stroke="#333" stroke-width="2"
    stroke-linecap="round" stroke-linejoin="round">
    <path d="M12 3v12m0 0-4-4m4 4 4-4M3 17v2a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-2"/>
  </svg>`;
  dlBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    handleDownload(photo, index);
  });

  /* ── Attribution — MANDATORY per Unsplash ToS ── */
  const attr     = document.createElement('div');
  attr.className = 'attribution';
  const attrLink = document.createElement('a');
  // UTM params required by Unsplash ToS
  attrLink.href   = photo.user.links.html + '?utm_source=briefhere&utm_medium=referral';
  attrLink.target = '_blank';
  attrLink.rel    = 'noopener noreferrer';
  // textContent — never innerHTML for external data
  attrLink.textContent = `Photo by ${photo.user.name} on Unsplash`;
  attr.appendChild(attrLink);

  overlay.appendChild(dlBtn);
  overlay.appendChild(attr);
  card.appendChild(img);
  card.appendChild(overlay);

  return card;
}

/* ══════════════════════════════════════════════════════════════
   DOWNLOAD HANDLER
   Unsplash ToS: MUST trigger download_location endpoint first,
   then initiate the actual file download.
   ══════════════════════════════════════════════════════════════ */

async function handleDownload(photo, index) {
  // Step 1: Notify Unsplash (ToS requirement)
  try {
    await fetch(photo.links.download_location, {
      headers: { Authorization: `Client-ID ${CONFIG.UNSPLASH_ACCESS_KEY}` },
    });
  } catch {
    // Don't block the download if the ping fails
  }

  // Step 2: Fetch as blob → force download (bypasses cross-origin restriction)
  try {
    const res  = await fetch(photo.urls.full);
    const blob = await res.blob();
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `briefhere-${photo.id}.jpg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch {
    // Fallback: open in new tab (same as old behaviour)
    window.open(photo.urls.full, '_blank', 'noopener,noreferrer');
  }

  trackEvent('image_downloaded', {
    image_index:       index,
    unsplash_photo_id: photo.id,
  });
}

/* ══════════════════════════════════════════════════════════════
   COOLDOWN — prevent rapid-fire API calls
   ══════════════════════════════════════════════════════════════ */

function startCooldown() {
  cooldownActive    = true;
  btnSubmit.disabled = true;

  setTimeout(() => {
    cooldownActive = false;
    // Re-evaluate — only re-enable if there's still enough text
    const trimmed = briefInput.value.trim();
    if (trimmed.length >= CONFIG.MIN_BRIEF_LENGTH) {
      btnSubmit.disabled = false;
    }
  }, CONFIG.COOLDOWN_MS);
}

/* ══════════════════════════════════════════════════════════════
   PDPA BANNER — one-time dismissible notice
   ══════════════════════════════════════════════════════════════ */

(function initPdpa() {
  try {
    if (localStorage.getItem('pdpa_dismissed') === '1') {
      pdpaBanner.classList.add('hidden');
      return;
    }
  } catch { /* localStorage blocked */ }

  pdpaDismiss.addEventListener('click', () => {
    pdpaBanner.classList.add('hidden');
    try { localStorage.setItem('pdpa_dismissed', '1'); } catch {}
  });
})();

/* ══════════════════════════════════════════════════════════════
   INIT
   ══════════════════════════════════════════════════════════════ */

(function init() {
  briefInput.focus();
})();
