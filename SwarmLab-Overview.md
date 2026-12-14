# SwarmLab — Project Overview for Cursor

## 1. Product vision

**Tagline:** Simple rules. Infinite complexity.

**Hero:** Intelligence without a leader.

Build an interactive, visually refined educational website for exploring swarm intelligence, emergence and decentralized coordination. Users should be able to manipulate simple rules, observe collective behaviour in real time, and understand why it emerges.

The simulations are the product, not decorative animations. Every experiment must be driven by genuine computational rules, with concise explanations of the underlying algorithm and its limitations.

**Constraints:** Aim for a polished MVP within one five-hour agent coding window. Target an Apple Silicon MacBook Air M1 with 8 GB RAM and ordinary mobile browsers. Everything must run locally in the browser, with free static hosting on GitHub Pages. No backend, paid APIs, accounts, LLMs or external runtime services.

## 2. Design system — required reading

Read `resend-design-system(2).md` in full before implementing any UI. Keep the file alongside this overview in the project workspace. It is the primary visual reference; this overview defines how to adapt it to SwarmLab. If the reference is missing, report that rather than inventing its contents.

Follow Resend's dark-first, editorial, developer-oriented visual language:

- Near-black page canvas, restrained monochrome chrome, subtle borders and minimal shadows.
- Large, regular-weight serif hero; tightly tracked geometric sans section headings; clean UI typography and monospace numerical values.
- Generous whitespace on editorial pages, compact but comfortable controls in the studio.
- Simulations replace code demos as the primary product visuals. Meaningful simulation colours are welcome; decorative brand gradients and neon panels are not.
- Do not copy Resend's logo, product content, proprietary fonts or layouts verbatim. Create an independent SwarmLab identity.

### Adapted design tokens

Use shared CSS custom properties and map Tailwind/shadcn components to them. The core colours and type scale follow the reference; additional surface and layout values below are SwarmLab-specific choices.

| Token | Value |
|---|---|
| Background | `#000000` |
| Surface | `#080808` |
| Elevated surface | `#111111` |
| Primary text | `#f0f0f0` |
| Secondary text | `#a1a4a5` |
| Border | `rgba(255,255,255,0.10)` |
| Hover surface | `rgba(255,255,255,0.05)` |
| Focus | Clearly visible light outline |
| Button radius | 16px |
| Card radius | 12–16px |
| Control radius | 8–16px |
| Spacing scale | 4, 8, 12, 16, 24, 32, 48, 64, 96px |
| Transition | 150–200ms; respect reduced motion |
| Max editorial content width | 1280px |

**Fonts:** Instrument Serif for display, Geist for section headings, Inter for body/UI and Commit Mono for technical values. These are proposed alternatives to the reference's proprietary display and heading fonts. Self-host available, appropriately licensed font assets; use sensible local fallbacks if acquisition is blocked. Avoid runtime font CDN dependencies.

- Hero: `clamp(48px, 8vw, 96px)`, regular weight, near 1.0 line height, tight tracking.
- Section headings: `clamp(32px, 5vw, 56px)`, regular weight, tight tracking.
- Body: 16–18px, comfortable line height.
- Controls/navigation: 14px, medium weight; technical labels/values: 12–14px mono.

Dark is the only required theme. Light mode is optional after the MVP. Use a restrained, consistent wordmark, Lucide icons, visible keyboard focus and sufficient contrast. Do not spend time building a separate component showcase or copying the reference site.

## 3. MVP scope and routes

| Route | Experience | Priority |
|---|---|---|
| `/` | Editorial landing page with live boids, short product introduction and clear studio CTA | P0 |
| `/explore` | Simulation catalog with previews, descriptions and launch links | P0 |
| `/studio` | Shared interactive workspace; select simulation and preset via validated query parameters | P0 |
| `/learn` | Concise explanations of the four core simulations, local rules and emergence | P0 |
| `/gallery` | Curated seeded presets that open in the studio | P1 |
| `/compare` | Two independently configurable simulations side by side | P1 |

P0 is the release requirement. Implement P1 only after P0 is functional, responsive and builds successfully. Do not expose dead links or unfinished pages. If time is limited, incorporate gallery presets into the studio and omit the standalone gallery/compare routes from navigation.

### Landing page

Compact navigation: SwarmLab, Explore, Studio, Learn. Large serif hero, short supporting copy, primary **Enter the studio** CTA and secondary **Explore simulations** link. Use an actual running boids preview as the hero visual, a restrained experiment catalog and a brief explanation of emergence. Avoid stock imagery, fabricated metrics, excessive marketing copy and decorative dashboards.

### Studio

Desktop: large simulation canvas with a compact toolbar and a roughly 280–320px parameter inspector. Canvas should dominate the available space. The toolbar includes simulation selector, play/pause, reset and preset selection. Inspector groups simulation-specific parameters and visual settings. A minimal status row reports measured FPS, active agent count and running/paused state.

Mobile: stack canvas above controls, use a compact wrapping toolbar, preserve usable canvas height and prevent horizontal page overflow. All pointer interactions must have touch equivalents. Keep the main controls easy to find without relying on hover.

## 4. Simulations

### P0 — four genuine, polished experiments

| Simulation | Behaviour | Core parameters | Interaction |
|---|---|---|---|
| Bird flocking (Boids) | Agents steer using separation, alignment and cohesion within a neighbourhood | Population, three rule weights, perception radius, maximum speed | Pointer repels/attracts agents; compare rule combinations |
| Ant colony | Foraging agents deposit and follow evaporating pheromone trails, move between food and nest | Population, sensor distance, trail deposit, evaporation, diffusion | Place food and obstacles; clear or restart trails |
| Slime mould (Physarum-inspired) | Agents sample a trail field, turn toward stronger signals and deposit trails; field diffuses and decays | Population, sensor angle/distance, turn rate, deposit and decay | Place attractant/food sources or perturb trails |
| Particle life | Multiple particle species interact through configurable short-range attraction/repulsion rules | Population, interaction radius, force strength, damping, species interaction matrix | Randomize matrix, edit forces and disturb clusters |

Use the terms simplified, inspired or model where appropriate; these are educational approximations, not biologically exact reproductions. Explain what each parameter does and include 3–5 useful presets per simulation (e.g., alignment-only flocking, dense trails, branching networks, self-organizing clusters).

### P1 — only if the core is complete

- Fish schooling: reuse the boids engine, adding a controllable predator and escape behaviour.
- Particle swarm optimization: agents update velocity using personal and swarm best positions to minimize a mathematical objective; display actual best value and iteration count.

Do not implement P1 via fake animations or placeholder cards. Defer cleanly if necessary.

## 5. Shared functionality

- Play/pause, reset, deterministic random seed, preset selection and simulation switching.
- Adjustable simulation parameters with bounded inputs, readable numeric values and sensible defaults.
- Agent population controls with safe per-engine limits. Parameter changes should update live where practical; population/seed changes may explicitly restart the experiment.
- Boundary wrapping for boids and particle life; choose and document suitable boundaries for field-based simulations.
- Pointer/touch interactions with a clear mode label and short instructions.
- Optional trails, monochrome or meaningful species colours, and PNG canvas export (P1 if needed).
- Seeded preset URLs using validated query parameters; persist preferences locally if useful. Do not claim deterministic results across arbitrary pointer interactions or different execution histories.
- Concise explanation near each experiment: local rules, what to try, what to observe and model limitations.
- Accessible HTML controls, keyboard operation, descriptive labels and a textual summary of canvas state.

## 6. Technical architecture

Use a straightforward stack:

- Next.js App Router, React, strict TypeScript, Tailwind CSS, shadcn/ui (only needed components), Lucide.
- Canvas 2D for the initial renderer. Typed arrays, uniform spatial hashing for local neighbour searches and bounded grid-based trail fields for ants/slime mould.
- Zustand for lightweight UI settings/presets if helpful; do not store per-agent or per-frame data in React/Zustand.
- Zod for validating preset and URL configuration if needed.
- Vitest for a few engine/validation smoke tests and Playwright for basic browser smoke checks.
- Static export (`output: 'export'`) with configurable GitHub Pages base path and matching asset URLs. No server-dependent routes or runtime APIs. Use client-side query parsing with an appropriate Suspense boundary where required.

Suggested module layout (adapt to existing repo conventions):

```text
src/
  app/                         # Routes and shared layout
  components/
    layout/                    # Navigation and footer
    ui/                        # Shared primitives
    studio/                    # Canvas, toolbar, inspector, status
    simulations/               # Preview and experiment components
  lib/
    simulations/               # Engine interfaces and four implementations
    spatial/                   # Neighbour grid
    math/                      # Seeded RNG and vector helpers
    presets/                   # Validated configuration and defaults
  styles/                      # Shared tokens if not colocated in globals.css
```

Keep rendering, simulation stepping and UI controls separate. Use a small common engine contract (initialize/reset, step, render, resize/configure, dispose), not an over-engineered framework. Reuse shared simulation shell and controls across all experiments. Use one animation loop per active canvas, cancel it on unmount, and pause background previews when offscreen or when the document is hidden. For reduced-motion preferences, avoid autoplay previews and allow users to start them explicitly.

### Performance approach

- Start with modest defaults (e.g. 250–500 boids/particles; 1,000–3,000 field agents depending on engine and grid size). Tune based on actual results, not theoretical agent counts.
- Avoid an all-pairs neighbour scan at high populations; use spatial buckets for boids and particle life.
- Reuse buffers and limit device-pixel ratio (e.g. 2); resize safely and avoid allocating objects every frame in hot loops.
- Use bounded timestep/updates and prevent large catch-up loops after tab suspension.
- Keep only one live landing preview and use static, engine-generated thumbnails or lazy previews elsewhere.
- Aim for smooth interaction at defaults. Measure FPS if shown; never hard-code a performance claim. Use lower safe population/grid limits if necessary. WebGL2 and workers are optional optimizations only if a real bottleneck justifies them after P0.

## 7. Implementation order

1. Inspect the workspace, this overview and the design-system reference. Reuse existing project conventions where applicable. Check Node/package manager and available browser-test tooling. Produce a short implementation plan, then implement without unnecessary confirmation loops.
2. Establish shared tokens, typography, layout and static export. Build the common studio shell and a real boids engine first to validate the architecture end to end.
3. Implement ant colony, slime mould and particle life, reusing utilities and inspector components; add presets and interactions for each.
4. Finish landing, explore and learn pages with simulation-backed visuals and concise educational content.
5. Run basic QA and fix actual blockers. Add P1 only if there is remaining capacity, then recheck affected flows.

Treat the five-hour window as a budget, not a guarantee. Prioritize genuine working simulations, responsive UI and deployability over feature count. Do not wait for approval between phases unless explicitly required by the user or tool mode.

## 8. Token and time optimization guidelines

The objective is **less token consumption without sacrificing core functionality or visual quality**.

- Read this overview and the design reference once in full at the beginning. Keep a short working summary of constraints and decisions; reopen only relevant sections if needed.
- Inspect the existing project tree and targeted files before editing. Avoid repeated broad scans, rereading entire files after small edits, or inspecting generated directories (`node_modules`, `.next`, `out`, coverage, lockfiles unless relevant).
- Use concise planning: one short execution checklist with priorities. Do not generate lengthy design proposals, duplicate documentation or speculative architecture analyses.
- Scaffold once and reuse existing utilities, UI components, engine contracts, state logic and route patterns. Do not build parallel implementations or multiple alternative designs.
- Install dependencies in a single sensible batch; pin compatible versions through the lockfile. Do not research or upgrade packages without a concrete need.
- Prefer focused edits and targeted searches. Do not dump full source files, large diffs, extensive logs, screenshots or test output into the conversation unless necessary to resolve a failure.
- Batch related changes and tool calls where safe. Use concise command output; inspect errors and relevant stack traces rather than rerunning broad diagnostics repeatedly.
- Validate each engine with a quick smoke check, then run the shared verification suite once near completion. Rerun only affected checks after localized fixes; run the production build again after final build-affecting changes.
- Fix real root causes with minimal changes. Avoid unrelated refactors, micro-optimizations, excessive abstractions and premature WebGL/worker migrations.
- Keep user updates short and meaningful: completed work, next step or blocker. Do not narrate routine tool calls. Preserve any existing user changes.
- If context compaction occurs, retain P0/P1 scope, UI tokens/reference path, architecture decisions, completed files, remaining tasks and known blockers.
- Never save tokens by skipping real simulation logic, accessibility basics, responsive behaviour or the final production build. Stop adding features before compromising these essentials.

## 9. QA — lightweight release checks

Do not create an exhaustive test suite. Focus on basic functionality and UI responsiveness. Fix critical and obvious issues; avoid repeated cosmetic review loops.

### Automated checks

- Run available lint/type-check scripts (`tsc --noEmit` or equivalent), a small Vitest suite, and the production build. Ensure the static export exists and required routes are generated.
- Minimal engine tests: seeded initialization reproducibility, bounded/finite agent state after representative steps, basic expected behaviour for an isolated rule or trail update, and valid/default handling of malformed parameters. Use small fixtures, not expensive long simulations.
- Playwright smoke coverage: landing CTA/navigation, all four P0 simulations opening and running, play/pause/reset, a parameter change and preset selection. Check that no uncaught page errors occur during these flows.
- Serve and smoke-test the exported `out/` build, including configured base-path assets if deploying under a repository path. If browser tooling is unavailable, report the limitation; do not claim a check was run.

### Basic visual and responsive checks

Inspect at representative sizes: desktop 1440×900, tablet 768×1024 and mobile 390×844 (also check ~320px width for overflow if feasible).

- Hero typography fits without clipping; navigation and CTAs remain usable.
- Simulation canvas is visible and correctly sized after resize/orientation change; sidebar stacks on smaller screens.
- Sliders, numeric values, selectors and buttons do not overlap or overflow. Touch controls are usable, with sensible tap targets.
- Dark surfaces, text contrast, borders and fonts follow the supplied design reference. No generic colourful dashboard chrome, broken assets or placeholder content.
- Canvas interactions, pause/reset and parameter changes visibly work. Switching simulations does not leave multiple running loops or stale controls.
- Check keyboard focus, reduced-motion behaviour and obvious console errors.

Use a small number of representative screenshots/browser checks only. No deep accessibility audit, exhaustive device/browser matrix, pixel-perfect screenshot suite, load testing or broad performance benchmarking is required for this MVP.

## 10. Definition of done

- Four P0 simulations are genuinely interactive with controls, presets and explanations; navigation works.
- Resend-inspired styling is consistent across required pages, with readable and responsive layouts.
- No backend, API keys or runtime third-party service is needed; the static export works.
- Basic type/lint/test/build checks and representative browser smoke checks have been attempted; critical failures fixed and any remaining failures disclosed.
- No misleading metrics, nonfunctional controls, dead routes or placeholders presented as completed features.

Provide a concise final implementation report: completed routes/simulations, commands to run/build/deploy, checks actually run and their outcomes, deferred features, known issues and any deviations from this brief. Include a short README only if needed for setup and deployment. Do not reproduce the source code or this overview in the final report.
