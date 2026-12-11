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
