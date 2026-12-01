# Spanish God (phone app)

Talk with a native Mexican Spanish tutor. Speak Spanish, English or both. Installs on iPhone and Android from the web.
No PC needed.

## Two levels
- **📘 Lessons (free, no access needed):** 11 speaking lessons (110 phrases) in the Language Transfer style. The phone's own
  speech recognition checks what you say, the phone's Spanish voice answers, stars per lesson, misses come back in
  "Review my misses", and practice counts toward My progress. Works for anyone who opens the link.
- **Live tutor (needs access):** the full talking Gemini tutor. Unlocked by an access link (`…/#k=KEY`) or a pasted key.
  Owner: Settings ⚙ → "Share live tutor with family" makes the link. The key is only in that link (the part after #, which
  never reaches any server) and in each phone's storage, never in this repo. Everyone with the link shares the owner's
  free Gemini allowance. Later a paid plan can unlock the tutor through a server instead of a shared key.

- **Tutor, hearing and voices:** Google Gemini, called straight from the phone with your key (Settings ⚙ → Gemini key).
  Sofía = Gemini voice "Sulafat", Mateo = "Puck". One native-Mexican voice reads the whole line, English with a Mexican accent.
- **Cost:** free tier. Nothing is charged unless you add billing to your Google account yourself. Free daily limits reset at
  midnight Pacific. When the voice limit is hit, the phone's own Spanish voice speaks until the reset. Lines already
  spoken are saved on the phone and replay without using the allowance. Free-tier data may be used by Google to improve its products.
- **Kept on the phone only:** the key, the tutor's notes about you (memory), progress, saved voice clips.
  Settings → "Move my data to another phone" copies memory + progress (not the key).
- Same teaching rules, Language Transfer method, scenes, warm-up drills, tap-a-word, corrections, scores and progress as the PC version.

## Install
- **iPhone:** open the link in Safari → Share → **Add to Home Screen**. Open it from the Home Screen, then paste the key in Settings.
- **Android:** open the link in Chrome → ⋮ menu → **Install app** (or Add to Home screen). Then paste the key in Settings.

## Files
`index.html` (the whole app), `manifest.webmanifest` + `icon-*.png` (install), `sw.js` (opens offline, picks up updates).
The PC version (Whisper / Piper / Ollama, `server.mjs`) stays in C:\Users\aries\Documents\SpanishGod on themasters.
