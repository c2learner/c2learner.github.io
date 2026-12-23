# Brightword design (22 Dec 2026)

An old magazine that scrolls. Warm, printed, a little cheeky. Never "Apple page", never gradients and emoji icons.

## Colour
Measured from Igor's reference posters (Documents/Claude/design pics).

| Role | Light | Dark | From |
|---|---|---|---|
| Paper, `--bg` / `--bg2` | #efe7d8 / #e4dac8 (landing #d8cdbb) | #18100d / #221814 | Red Wine, Fragments of Legacy |
| Ink, `--ink` / `--ink2` | #1d0b08 / #5c473c | #f3ead9 / #c6b5a0 | |
| Oxblood, `--blue` (accent; old variable name kept) | #741019 | #9c1f28, text #eda184 | Red Wine, Maison Rouge |
| Poppy | #c2341d | | Let it flow |
| Felt green (games, watch) | #3b4a33 / #27331f | | Gamble Away |
| Mustard | #cf9c3d | | Kit-Kat 1935 |

Memory states: learning = poppy, young = mustard, mastered = green.

## Type (all self-hosted in assets/fonts, Cyrillic included; Special Elite is Latin only)
- Headlines: BW Serif = Roboto Serif, width 50, weight 850-900, optical size 144. Capitals on the landing, sentence case in the app.
- Text: Onest. One accent word: Great Vibes (from the coffee-shop deck). Typed lines: Special Elite.

## Rules
- One huge object per section. It leans, leaves the edge and covers letters. No objects sitting straight in little squares.
- Liquid glass only where something real lies under it: the nav, the word card, the sign-in sheet, the last buttons. Code: assets/glass.js. WebGL lens for pictures (all browsers), SVG displacement over live page content (Chrome only; Safari and Firefox get clear glass).
- Scroll motion lives in one loop in assets/landing.js and is off under prefers-reduced-motion. App screens used daily stay still.
- Pictures: Jan Davidsz. de Heem, Vase of Flowers, c. 1660 (NGA, public domain); watch, handset, typewriter, frame from Unsplash (free licence), cut out and recoloured. Do not publish the reference posters themselves.

## Round 2 (22.12.2026)
- **Posters.** Main app pages open with `poster(tone, picture, …)`: flat colour and one large object. Tones: wine, oxblood, paper, ink. No green, yellow, peach or plain red backgrounds. Today is centred and changes with the clock (`dayTone`).
- **One colour per screen.** Under a poster everything is plain paper: numbers are wine on paper, no blocks of other colours.
- **The watch in the app** has live hands (`liveWatch`). Never show the photograph without them.
- **Meteor Shower.** The garden is the score: three tulips are three lives.
- **Third typeface.** "BW Hand" (Cormorant Italic) for captions under frames and examples on typed cards. Nowhere else.
- **The watch** melts straight down in one wide lobe, never sideways, and is wound back. Narrow drips tear the numerals.
- **Voices on the front page** are recordings of people in `assets/audio` (Wikimedia Commons, credited in the footer). A new phrase there needs a real UK and a real US recording.
- **Hero height.** The headline is sized from the window height minus 196px and 8%, which is kept for the lede.
- **Games.** The same wine as the greeting, a paper card, wine text and wine buttons. Green only marks a right answer.
- **Voice message** on the front page is `assets/audio/about-brightword.mp3`, generated with MiniMax and credited in the footer.
- **Front page** is wine, oxblood and paper too. No green or yellow surfaces.

## Phones and speed (23.12.2026)
- **Two starts.** A visitor gets only `glass.js` + `landing.js` (drawn by the script in `index.html`); the app is fetched afterwards. A signed-in person gets the app, opened from this device's memory, and the server is asked in the background (`openSaved`, `catchUp` in app.js).
- **Nothing waits for ever.** Requests to the database stop after 15 s. Russian operators freeze connections to Cloudflare, where supabase.co lives, without an error.
- **Publishing packs the files** (`tools/build.mjs`). Pictures are kept by browsers for a month: a changed picture needs a new name.
- **Lighter pictures for phones** are `name-m.webp`, listed in `LIGHT`.
- **Phone layout.** The word card is fixed. Typed cards never cover each other. The watch hangs under its headline. The tulip stays whole inside the screen.
- **Titles.** Every animated word has a box taller than its line, so Safari never cuts the tails of y, g, p. No blur in the animation.
- **Admin table** fits its card at every width; under 960px each account is a block, not a row.
