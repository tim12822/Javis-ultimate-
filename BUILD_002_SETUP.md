# J.A.R.V.I.S. Ultimate — Build 002

## What's new
- AI Tutor interface inside the dashboard.
- Secure server-side API route at `/api/tutor`.
- Uses the OpenAI Responses API; the API key is read only from the server environment.
- Quick learning-goal diagnostic saved into the existing local learning profile.
- Existing Build 001 education and paper-trading simulator remain in place.

## Important
The GitHub Pages site is static and cannot run `/api/tutor`. Deploy this same repository to Vercel to run the serverless function. The Vercel deployment becomes the AI-enabled app URL. GitHub Pages can remain as a static preview.

A parent or guardian should manage any API account, billing, and secret configuration. Do not paste an API key into GitHub, the iPad page, chat messages, or source files.

## Deploy
1. Push the Build 002 files to the GitHub repository.
2. Import the repository into Vercel.
3. In Vercel project Settings -> Environment Variables, add `OPENAI_API_KEY` with the secret key supplied and managed by the parent/guardian. Never commit this value.
4. Optionally add `OPENAI_MODEL` with a model available to that API account; default is `gpt-6.2-sol`.
5. Redeploy after setting environment variables.
6. Open the Vercel deployment URL and test the AI Tutor tab.

## Test
- Open AI Tutor.
- Choose a school subject.
- Ask a simple learning question.
- Confirm the assistant reply appears.
- Try the quick knowledge check and confirm the learning goal appears in Progress.

## Current limitations
- Chat messages are held only in the current page session; learning goals and Build 001 records use local browser storage.
- No image upload, voice input, calendar, smart-home control, TradingView connection, or live trading is included in Build 002.
- The API route is a starter prototype. Before broader use, add authentication, request quotas/rate limits, abuse protection, and privacy review.
