# Spanish God (phone app)

Talk with a native Mexican Spanish tutor. Speak Spanish, English or both. Installs on iPhone and Android from the web,
and runs entirely on the phone with a free Google Gemini key. No PC needed.

- **Tutor, hearing and voices:** Google Gemini, called straight from the phone with your key (Settings ⚙ → Gemini key).
  Sofía = Gemini voice "Sulafat", Mateo = "Puck". One native-Mexican voice reads the whole line, English with a Mexican accent.
- **Cost:** free tier. Nothing is charged unless you add billing to your Google account yourself. Free daily limits reset at
  midnight Pacific. When the voice limit is hit, the phone's own Spanish voice speaks until the reset. Lines already
  spoken are saved on the phone and replay without using the allowance. Free-tier data may be used by Google to improve its products.
- **Kept on the phone only:** the key, the tutor's notes about you (memory), progress, saved voice clips.
  Settings → "Move my data to another phone" copies memory + progress (not the key).
- Same teaching rules, Language Transfer method, scenes, warm-up drills, tap-a-word, corrections, scores and progress as the PC version.
- **Scenes** are set in Mexico: Taquería, Doctor, Job interview, In-laws, Phone call, Directions, Shopping, Travel.
- **📚 Lessons:** 25 short phrase lessons in everyday Mexican Spanish (greetings, taquería, directions, doctor, job interview,
  in-laws, phone, market, plans, ser/estar, airport, bank, pharmacy, renting, mechanic, quinceañera, texting, customer
  service, taxis and buses, gym, school pickup, weather, sports, compliments, apologies). Each phrase plays at normal speed or slowly, and works without a key or internet
  (phone voice). "Practice with the tutor" turns a lesson into a role-play; it counts as done after 5 answers.
- **Progress:** score per day, conversations per week, day streak, best streak, lessons done.
- **🔁 Review:** phrases you missed (the tutor's corrections, missed warm-up words, lessons you add) come back as flashcards
  on a spaced schedule (1, 2, 4, 7, 15, 30 days). The chip shows how many are due. Saved with your progress and moved with it.
- **Accessibility:** text size setting, 44px tap targets, screen-reader labels, keyboard/switch control, Escape closes panels,
  and the phone's "Reduce motion" setting is respected.
- **Usage this month** (Settings): Google's own token counts priced at paid Gemini rates (2027), to check the Pro plan's
  3.5¢-per-minute assumption with real use. Open the app once with `?pro=1` to preview the Pro plans (nothing can be bought).

## Install
- **iPhone:** open the link in Safari → Share → **Add to Home Screen**. Open it from the Home Screen, then paste the key in Settings.
- **Android:** open the link in Chrome → ⋮ menu → **Install app** (or Add to Home screen). Then paste the key in Settings.

## Files
`index.html` (the app), `lib/` (lessons, streak/progress/import helpers, Pro plans + usage meter; plain scripts, no build),
`manifest.webmanifest` + `icon-*.png` (install), `sw.js` (opens offline, picks up updates; list every new file in it).

## Development
No build step and no dependencies: the files are served as they are.
- `npm test`: unit tests (Node's built-in test runner) for the lessons (spelling, accents, ¿ ¡ marks), spoken commands,
  streaks, the review schedule, the transfer code and the plan math.
- `npm run lint`: syntax-checks the app script and `lib/`, checks the service worker's file list, element ids, and that no keys are committed.
- `npm run smoke`: optional click-through in Chrome with Playwright (Gemini is mocked, no key needed).
- `npm run serve`: serves the folder on http://localhost:8080.
The PC version (Whisper / Piper / Ollama, `server.mjs`) stays in C:\Users\aries\Documents\SpanishGod on themasters.
