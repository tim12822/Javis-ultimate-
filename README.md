# J.A.R.V.I.S. Ultimate — Build 001

An English-language, iPad-friendly PWA prototype with:
- Education workspace: topic self-assessments, study queue, learning history.
- Paper-trading simulator: fictional assets and prices, virtual cash, simulated buys/sells and trade history.
- Local dashboard and JSON export.

## Important limits
- This is a front-end prototype, not an autonomous general AI.
- No OpenAI API is connected in Build 001. The education module stores self-assessments; it does not automatically grade free-text answers.
- Paper trading uses fictional prices generated in the browser. It is not connected to TradingView, a broker, live market data or real money.
- All app records are stored in the browser's local storage on this device. Export a JSON backup before clearing browser data.
- The Google Fonts import is optional; the system falls back to local fonts if offline.

## Run locally
For a quick visual test, open `index.html` in a browser. Some PWA features, especially service workers, require HTTPS or localhost.

## Install on iPad
1. Upload the contents of this folder to a static HTTPS host, for example GitHub Pages.
2. Open the published HTTPS address in Safari on the iPad.
3. Tap Share → Add to Home Screen.
4. Launch J.A.R.V.I.S. from the new Home Screen icon.

The app can also be hosted on Netlify or another static HTTPS host. Do not put API keys or passwords in these files.

## Suggested GitHub Pages deployment
1. Create a private GitHub repository named `jarvis-ultimate`.
2. Upload all files and the `assets` folder to the repository root.
3. In repository Settings → Pages, select deployment from the `main` branch and root folder.
4. Wait for GitHub Pages to publish the HTTPS site.
5. Open that URL in Safari and add it to the Home Screen.

## Build 002 roadmap
- Add guided quizzes with answer keys and topic-specific diagnostics.
- Add a secure backend for an AI model; keep secrets server-side.
- Add document/image intake with explicit user review.
- Expand trading only as a historical-data and paper-trading learning lab.
