# Shiban Hafiz — internship portfolio refinement

## Scope and source of truth

Refine the existing dependency-free, single-page portfolio in place. Preserve Shiban's identity as a second-year B.E. Artificial Intelligence and Machine Learning student at AITM, Bhatkal, expected to graduate in 2029. Keep the incumbent warm editorial look, brand mark, sections, navigation, contact and résumé features. Do not rebuild, introduce a framework, invent claims, or publish the website.

The Selected Work section is text-only. Do not display project screenshots, application captures, browser/dashboard mockups, stock/generated product images, or image placeholders. Use typography, whitespace, thin rules, existing accent colors, source-verified tags, concise text and valid links.

## Implementation and structure

- `public/index.html`: preserve the semantic one-page shell and `/` route. Load local portfolio data and application code before optional third-party animation libraries so an animation CDN cannot gate core content. Add a visible loading status and a clear recovery message if app/data scripts fail; retain the no-JavaScript notice and static résumé/email links. Use base-relative CSS, JavaScript, favicon/brandmark and résumé URLs so the site works both at the domain root and under a repository subpath.
- `public/portfolio-data.js`: central profile, truthful project records, evidence-supported technology tags, public links, résumé-listed skills and active learning categories. Keep AgentBreak owner-described because no source, tests, public repository or demo were supplied.
- `public/app.js`: render exactly three compact text-first cards—Harvex — AI-Assisted Smart Farming Platform; CyberShield — Community Cybersecurity Project; AgentBreak — Web Security Testing Prototype. Show a short specific summary, only source-verified project technologies, valid GitHub/PR/demo destinations, and native disclosures for deeper technical context. Keep the mailto draft form and mobile navigation. Remove the `no-js` fallback only after successful initialization.
- `public/styles.css`: preserve Newsreader, DM Sans and DM Mono; warm paper/charcoal, restrained persimmon/olive; editorial rails, thin borders, visible focus and responsive stacking. Style the loading/failure notice with existing tokens and keep reduced-motion behavior.
- `public/motion.js`: retain guarded GSAP/ScrollTrigger entrances, desktop-only hero parallax, cleanup and reduced-motion handling. Animation assets remain optional; no added dependencies.
- `public/manus-routes.json`: one static page at `/` only.

## Phase 3 content boundaries

Strengthen the hero for internship applications while retaining the exact student identity, and keep About concise and authentic. Clearly distinguish an upstream merged contribution from a project's prototype/team status and from owner-reported, unverified work. Harvex attribution, limitations and written-permission reuse boundary stay visible; CyberShield remains a team project with no individual feature claim; AgentBreak's checks/stack remain explicitly unverified. Do not claim confirmed vulnerabilities, production-grade testing, deployments, hardware runs, metrics, or unimplemented capabilities. Keep skill categories self-reported from the supplied résumé and separate project-code evidence from proficiency and active learning.

## Design continuation

**Movement:** contemporary editorial portfolio / printed field notebook. **Principles:** evidence before claims; text-first work; legible hierarchy; honest student positioning. **Color:** warm paper/stone and charcoal with restrained existing persimmon and olive. **Layout:** broad project rows with a title/category rail and flexible copy column; stack in reading order on mobile. **Motifs:** thin section rules, concise mono labels, existing SH slash monogram. **Interactions:** direct text links, visible focus, native details disclosure, usable form, subtle hover. **Motion:** preserve short opacity/transform reveals, desktop-only subtle hero parallax and reduced-motion alternative. **Type:** Newsreader display, DM Sans body/UI, DM Mono metadata. **Brand essence:** practical AIML student work shown with clear evidence boundaries; curious, careful, direct. **Voice examples:** “I learn by building.” / “What’s implemented, what remains, and why.” Keep the current SH wordmark and persimmon `#c74f35`.

## Serving and release

Serve static website files from `public/`; keep the Vercel Node function at the project-root `api/chat.js`, separate from browser code. The contact form remains mailto-based and does not send or store submissions. The canonical repository is the user-confirmed private GitHub repository `Shibanhafiz/shiban-hafiz-portfolio`; preserve the explicit no-publication rule and do not deploy the website without fresh authorization.

## Ask Shiban — Phase 2 Groq integration

- `public/chatbot.js` calls only the same-origin `/api/chat` route, keeps current-session conversation in `sessionStorage`, sends a bounded recent history, shows typing and friendly errors, and preserves the Phase 1 widget controls and responsive UI. `public/chatbot.css` retains the existing visual design; `public/index.html` only adds its stylesheet and deferred script references with a cache-busting version.
- `api/chat.js` is a dependency-free Vercel Node Function. It reads `GROQ_API_KEY` only from the server environment; `GROQ_MODEL` is optional and defaults to `openai/gpt-oss-20b`. The endpoint validates method, content type, roles, message count, request size and per-message/total lengths; limits output; uses a concise portfolio-grounded system instruction; and returns generic errors without exposing credentials or provider diagnostics.
- Groq's official model catalog lists `openai/gpt-oss-20b` as a production model, and its API reference supports `max_completion_tokens` and `reasoning_effort: low` for this model (checked 2026-12-02): https://console.groq.com/docs/models and https://console.groq.com/docs/api-reference#chat-create. Review https://console.groq.com/docs/deprecations before later model changes.
- Local checks after recovery: `node --check` for frontend/API JavaScript; all 8 `node:test` endpoint tests passed; browser tests passed on desktop and 390px/320px mobile for suggestions, context, typing, input limits, friendly API-failure handling, persistence, clear/close/minimize and overflow. There were no unexpected console errors, page errors or failed requests; the sole console entry was the expected mocked 503. A dependency-free local HTTP adapter invoking the exact handler returned the generic missing-key 503 with `no-store` and `nosniff` headers. No real Groq request was made because no key was configured.
- The earlier session also exercised Vercel `dev` with a missing key. After the sandbox reset, Vercel's CLI could not be restarted because the reset removed CLI credentials; no login or token was attempted and no deployment was performed.
- For a live local provider test, place `GROQ_API_KEY` (and optionally `GROQ_MODEL`) in a Git-ignored project-root `.env.local`, then use authenticated Vercel CLI `vercel dev`; never put the key in `public/` or commit it.
