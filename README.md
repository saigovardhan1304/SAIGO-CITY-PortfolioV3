# SAIGO CITY

An interactive engineering portfolio for Saigovardhan Sasanapuri. Six districts connect a miniature floating city to eight project case studies, experience, education, credentials and contact details. The desktop, touch and keyboard routes share the same content.

## Start on Windows

Install Node.js **22.12 or newer** with npm. Extract the ZIP and open the **Saigo-City** folder that contains `package.json`. In PowerShell or Git Bash, run:

```sh
npm install
npm run dev
```

Open the local URL printed by Vite, usually **http://localhost:5173**. Keep the terminal open while exploring. Press Ctrl+C to stop. Subsequent local sessions only need `npm run dev`. The initial package installation requires internet access. The city, artwork, fonts, audio and local guide are bundled. Linked profiles and external project demos use the internet.

## Explore

- **City atlas** supports dragging to orbit, scrolling or pinching to zoom, building selection and camera reset. Select a district and use **Open exhibit** to read its content. The map reaches any district with a single selection.
- **City evolution** has four dated stops. VIT enrolment in 2022, Medi-Thon in 2024, the internships in 2025, and degree completion in 2026. The emerging districts are a visual interpretation of those phases. Use the year buttons or play/pause the timeline.
- **Projects** has filters and a permanent address for each case study. The project flow sketches summarize the résumé and the developer’s project descriptions. ActionLens is featured in Cyber Defense Fortress alongside MTEA, Nitpick is in Development HQ, and CloudQuest is in Cloud Citadel. The cloud routing and access-control exhibits are educational simulations.
- **Profile** collects work, technical skills, internships, education, credentials and contact. The original résumé downloads as a PDF.
- **City guide** opens Pixel. Try “What did he build during his internships?”, “Show projects using Python”, or “Explain TrafficAI”. Each match links to local evidence. Navigation happens when the visitor selects the link.
- **Terminal** opens from the top bar, mobile menu or backtick key. Try `help`, `projects --category ai`, `goto cloud`, `inspect clarity-coach`, `theme night` and `sound on`. Up and Down browse the current terminal session. Tab completes an unambiguous command. Escape dismisses a panel.
- **Settings** controls quality, lighting, animation, volume and audio. Audio starts muted on each visit. Browser preferences retain the visual settings. Reduced-motion preferences disable automatic camera interpolation and ambient animation.

## Rendering and architecture

React and TypeScript manage the interface. Vite splits the Three.js scene into a separate chunk. The scene uses Three.js directly so selection, lighting, cameras and geometry have one lifecycle. Native dialogs, URL history, React state and CSS handle navigation and presentation.

The live model includes six district groups, an elevated metro, instanced road vehicles, a patrol drone, landscaped areas, illuminated façades and rooftop signs. District picks and directory links use the same route. Camera movement is constrained around a target, including on touchscreens.

A browser with WebGL 2 uses the live model. When the graphics context is unavailable, the atlas switches to 24 original rendered views of the same model. Dragging rotates the view in 15-degree steps and changing the year loads the matching historic view. The explicit **2D atlas** preset provides a fixed projection with accessible landmark controls. Both alternatives preserve project navigation. The fallback renders contain still vehicles. The live model animates the vehicles.

The production build renders 17 routes to individual HTML documents, plus a 404 page, a sitemap and social metadata. Core profile content and case studies are readable on a direct URL before the application starts.

## Build, test and preview

```sh
npm test
npm run lint
npm run build
npm run preview
```

`npm run build` type-checks and produces the deployable **dist** directory. Open the URL printed by the preview command. To run the bundled browser journeys in a separate local test browser:

```sh
npx playwright install chromium
npm run test:browser
```

The browser tests cover project filtering, case studies, the guide, the terminal, the cloud diagram, a narrow viewport, 2D navigation and the résumé link. Unit tests cover all district and project IDs, the parser, retrieval, archive assets, the model's phase selection and disposal, and the optional guide API. To generate a fresh portable source ZIP, run `npm run source:zip`.

## Edit content and artwork

| Change | File or directory |
| --- | --- |
| Projects, project links, social profiles, credential documents | `src/content.ts` |
| District titles and colors, skills and dated evolution phases | `src/atlas.ts` |
| Experience, education, awards and contact presentation | `src/profile.tsx` |
| Introductory biography and home layout | `src/Home.tsx` |
| Guide answers, query routing and terminal commands | `src/guide.ts` |
| Streets, landmarks, materials and motion | `src/world.ts` |
| Live camera and rendering quality | `src/CityCanvas.tsx` |
| Non-WebGL orbit and fallback landmark positions | `src/AtlasPlate.tsx`, `public/art/orbit/anchors.json` |
| Colors, spacing, breakpoints and typography | `src/style.css` |
| PDF résumé | `public/Saigovardhan-Sasanapuri-Resume.pdf` |
| Source provenance, dates and missing evidence | `CONTENT-SOURCES.md` |
| Original models and offline artwork reproduction | `scripts/art/README.md` |

To add a project, add a unique URL-safe ID to `projects` in `src/content.ts`. Supply the case-study fields, a district, and an actual source or demo URL. Use the optional `image` field for an authorized screenshot stored under `public/art`. The project index, case-study route, local guide record and sitemap pick it up. If the new project adds another category or skill filter, extend the filters in `src/profile.tsx`. Update the expected inventory in the tests, review the offline guide's summaries, and add its ID to the optional live matcher catalogue if needed. For video, add a verified recording link or an accessible video element to the dossier.

The supplied résumé describes Connex as starting in September 2025 and continuing at the time of writing. The display marks that status as belonging to the résumé. Availability, current coding ranks, expired or renewed status, and unsupplied numerical model benchmarks are omitted. The inventory records the external destinations whose live status could not be verified.

## Deployment

**Vercel:** Import the project directory with `package.json` as the root. Use the Vite preset, `npm run build` as the build command and `dist` as the output. **Cloudflare Pages or a static host:** use the same build command and output. Serve each route’s `index.html` on directory requests. The site includes its own 404 page. Use the root of a domain or subdomain for this build.

Set `SITE_URL` to the final site origin before building so project canonicals, social preview images and the sitemap point at your domain. For a local build, copy `.env.example` to `.env`, then edit it. In Git Bash use `cp .env.example .env`. In PowerShell use `Copy-Item .env.example .env`. Optional variables do not affect the default startup.

## Optional live question matching

The standard portfolio runs entirely on the client. Pixel uses a deterministic local index. The optional adapter can ask an OpenAI model to choose a local entry for a visitor's question. The client displays predefined portfolio text. Every navigation destination comes from the local catalogue.

1. Use a Vercel function deployment or run the included local Node adapter. A plain static host serves the offline guide.
2. Supply `GUIDE_API_KEY` and `GUIDE_MODEL` **only on the server**. Use a model available to that API account that supports Chat Completions and `max_completion_tokens`. The provider may charge for use.
3. Set `VITE_LIVE_GUIDE=true` in the client build environment. In local development, `npm run guide:server` starts the loopback service on port 4174. Run `npm run dev` in a second terminal. If needed, set `GUIDE_ALLOWED_ORIGIN` to the exact development origin.
4. Enable the live-matching checkbox in Pixel's panel. Only submitted questions travel to the provider. Requests time out after five seconds at the server. Provider errors fall back to the local index.

The endpoint accepts short JSON questions and allows eight requests per minute per client address per running server instance. The counter resets when the instance restarts. For an internet-facing paid integration, set a provider budget and use a shared rate limiter across instances. The default private preview uses the offline guide.

## Verification and troubleshooting

The production build, strict TypeScript check, lint and local automated tests were run during preparation. Browser checks exercised the guide-to-project route, a terminal command, the cloud diagram, map navigation, the security simulation, evolution, no-GPU orbit, mobile navigation and a résumé download. Two narrow layouts were inspected at 320 and 390 CSS pixels. The preview browser disabled WebGL, so live GPU appearance and real-device frame rates need a hardware-enabled browser. World construction, phase visibility, geometry, picking targets and cleanup were checked separately. Live provider inference was not tested with a paid key.

- **npm cannot find package.json:** open the extracted inner folder containing `package.json`. Run `node -v` to check the Node version.
- **Port in use:** use the alternate port printed by Vite. The local guide adapter uses port 4174.
- **No WebGL:** the 360° atlas activates automatically. Use the map or district cards for direct navigation. Use Settings to select Low or the fixed 2D atlas.
- **Motion is paused:** check the system reduced-motion setting and the portfolio animation setting. Sound requires an explicit click and a nonzero volume.
- **A direct URL returns 404 after deployment:** publish the entire `dist` directory and enable directory-index serving. Verify `dist/projects/traffic-ai/index.html` exists.
- **A remote exhibit is unavailable:** the portfolio retains its local case study. Update the relevant URL in `src/content.ts` after confirming the new destination.

