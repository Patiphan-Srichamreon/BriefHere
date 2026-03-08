/* ============================================================
   BriefHere — ga4.js
   GA4 event tracking — safe wrapper, silent on error
   Loaded before app.js — exposes trackEvent()
   ============================================================ */

/* ══════════════════════════════════════════════════════════════
   PUBLIC — trackEvent(name, params?)
   Fires a GA4 custom event. Never throws — silently no-ops
   if gtag is unavailable (e.g. blocked by ad blocker).

   Supported event names:
     brief_submitted      — user submitted a brief
     moodboard_generated  — images fetched and displayed
     image_downloaded     — user downloaded an image
     shuffle_clicked      — user requested fresh images
     new_brief_clicked    — user returned to input screen
     unknown_word_found   — a word wasn't in the database
     api_error            — Unsplash API call failed
     cache_hit            — results served from local cache
   ══════════════════════════════════════════════════════════════ */

function trackEvent(name, params = {}) {
  try {
    if (typeof gtag === 'function') {
      gtag('event', name, params);
    }
  } catch {
    // Ad blockers or CSP may prevent gtag — silently skip
  }
}
