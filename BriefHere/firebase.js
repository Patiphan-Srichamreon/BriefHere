/* ============================================================
   BriefHere — firebase.js
   Firestore logger — unknown word tracking, silent on error
   Loaded before app.js — exposes logUnknownWords()
   ============================================================ */

/* ══════════════════════════════════════════════════════════════
   FIREBASE INIT
   Uses compat SDK loaded via CDN (no bundler required).
   CONFIG is defined in app.js which loads after this file,
   so we read it lazily inside logUnknownWords().
   ══════════════════════════════════════════════════════════════ */

let _db = null;

function getDb() {
  if (_db) return _db;

  try {
    // Guard: firebase SDK must be on window
    if (typeof firebase === 'undefined') return null;

    // Initialise only once (may already be initialised)
    if (!firebase.apps || firebase.apps.length === 0) {
      firebase.initializeApp({
        apiKey:    CONFIG.FIREBASE_API_KEY,
        authDomain: CONFIG.FIREBASE_AUTH_DOMAIN,
        projectId: CONFIG.FIREBASE_PROJECT_ID,
      });
    }

    _db = firebase.firestore();
    return _db;
  } catch {
    return null;
  }
}

/* ══════════════════════════════════════════════════════════════
   PUBLIC — logUnknownWords(words, briefText)
   Upserts each unknown word into the `unknown_words` collection.

   Document shape:
     word      : string   — the unknown word (document ID)
     count     : number   — how many times it has appeared
     firstSeen : string   — ISO timestamp of first occurrence
     lastSeen  : string   — ISO timestamp of latest occurrence
     source    : 'brief_input'
     mapped    : false    — flag for manual review later

   Completely silent on any failure — never throws, never
   blocks the UI, never alerts the user.
   ══════════════════════════════════════════════════════════════ */

async function logUnknownWords(words, briefText) {
  if (!words || words.length === 0) return;

  const db = getDb();
  if (!db) return;

  const now = new Date().toISOString();

  for (const word of words) {
    try {
      const ref = db.collection('unknown_words').doc(word);
      const snap = await ref.get();

      if (snap.exists) {
        await ref.update({
          count:    firebase.firestore.FieldValue.increment(1),
          lastSeen: now,
        });
      } else {
        await ref.set({
          word,
          count:     1,
          firstSeen: now,
          lastSeen:  now,
          source:    'brief_input',
          mapped:    false,
        });
      }
    } catch {
      // Firestore unavailable or quota exceeded — silently skip
    }
  }
}
