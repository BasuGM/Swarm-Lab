# SwarmLab

![Node.js 22](https://img.shields.io/badge/Node.js-22-43853D?logo=nodedotjs&logoColor=white)
![Next.js 16](https://img.shields.io/badge/Next.js-16-111827?logo=nextdotjs&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-087EA4?logo=react&logoColor=white)
![TypeScript 5](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-0F766E?logo=tailwindcss&logoColor=white)
![Canvas](https://img.shields.io/badge/Canvas_2D-simulation-C4B5A0?logo=html5&logoColor=white)
[![Next.js CI](https://github.com/BasuGM/Swarm-Lab/actions/workflows/nextjs.yml/badge.svg)](https://github.com/BasuGM/Swarm-Lab/actions/workflows/nextjs.yml)

**Simple rules. Infinite complexity.** [SwarmLab](https://basugm.github.io/Swarm-Lab/) is a browser laboratory for emergence. Four agents follow only local rules, and the flock, the trail, and the cluster appear anyway.

- **Watch a flock form.** Separation, alignment, and cohesion are the whole rule. Nothing in a bird knows the shape of the group.
- **Follow a fading trail.** Ants leave home and food pheromones. The path is a memory stored in the ground.
- **Grow a network.** A physarum-inspired mould turns toward stronger trail and leaves more of it behind.
- **Edit a force table.** Four particle species attract and repel through a small matrix. Clusters and chases fall out of that table.

![SwarmLab home page, with the headline Intelligence without a leader beside a live flock of triangular birds](docs/images/hero.png)

**Home.** The landing page introduces the idea and runs a live bird-flocking preview beside the two ways in: the studio and the catalog.

## Quick start

Use Node.js 22 or later.

```sh
npm ci
npm run dev
```

Open [SwarmLab in development](http://127.0.0.1:3000). Build the static export with:

```sh
npm run build
```

The build writes the site to `out/`. Serve that folder with any static host that supports directory indexes, because the routes use trailing slashes. Fonts, simulation code, and preview stills are bundled. After the build, the site does not call an API.

## Screens

![Explore catalog with engine-drawn stills of bird flocking and an ant colony](docs/images/explore.png)

**Explore.** Four cards, each with a still drawn by the same engine the studio runs. Open a card to land in the studio with that simulation, preset, and seed.

![Studio running particle life, with clusters on the canvas and the species force matrix in the inspector](docs/images/studio.png)

**Studio.** One workspace for every model. Choose a simulation and a preset, pause or reset, then drag the canvas. The inspector edits the local rules. On a narrow screen those controls move into a drawer. The status line reports agent count and measured frame rate without putting the animation loop through React.

![Learn page explaining the bird flocking rules, what to try, what to watch, and the limits of the model](docs/images/learn.png)

**Learn.** Each model has the rule, something to try, something to watch for, and an explicit limit. These are educational simulations, not biological studies.

## Stack

| Area | Tools |
| --- | --- |
| Application | Next.js 16 App Router, React 19, static export |
| Language and interface | TypeScript 5, Tailwind CSS 4, shadcn/ui, Base UI |
| Simulation | Canvas 2D, typed arrays, spatial hash, scalar fields |
| Studio state | Zustand, Zod |
| Type | Instrument Serif, Geist, Inter, Commit Mono |
| Checks and delivery | ESLint, Vitest, GitHub Actions, GitHub Pages |

## Architecture

The pages share one simulation contract. Home and Explore only borrow it for a preview or a still. Studio is the interactive path: the URL selects a model, a preset, and a seed, and the canvas owns the frame loop.

```mermaid
flowchart TD
  visitor[Visitor] --> home[Home]
  visitor --> explore[Explore]
  visitor --> studio[Studio]
  visitor --> learn[Learn]
  home --> preview[Live boids preview]
  explore --> stills[Offline engine stills]
  studio --> query["Query: sim, preset, seed"]
  query --> zod[Zod parse]
  zod --> store[Zustand store]
  store --> canvas[Live canvas]
  learn --> notes[Rules, observations, limits]
  canvas --> engines[Simulation engines]
  engines --> surface[Canvas 2D]
```

Each engine implements the same steps: reset from a seed, resize, apply parameters, accept a pointer, step, and paint. Bird flocking and particle life find neighbours with a spatial hash. The ant colony and the slime mould read and write scalar fields. React does not re-render on every frame. The canvas reads the latest controls from the store, and a separate status subscription publishes frame rate about twice a second.

```mermaid
flowchart LR
  subgraph frame [One animation frame]
    read[Read controls]
    step[Step the agents]
    paint[Paint the canvas]
    read --> step --> paint
  end
  subgraph shared [Shared pieces]
    rng[Seeded mulberry32]
    hash[Spatial hash]
    field[Double-buffered field]
  end
  step --> rng
  step --> hash
  step --> field
  step --> status[Throttled status]
  status --> bar[Status bar]
```

```mermaid
flowchart TB
  contract[SimulationEngine]
  contract --> boids[Bird flocking]
  contract --> ants[Ant colony]
  contract --> slime[Slime mould]
  contract --> life[Particle life]
  boids --> neighbours[Separation, alignment, cohesion]
  ants --> pheromone[Home and food pheromones]
  slime --> sensors[Three sensors and a decaying trail]
  life --> matrix[Four-species force matrix]
```

A studio link can carry the setup in the query string, for example `/studio/?sim=slime&preset=network&seed=11`. Unknown values fall back to a known simulation, preset, and seed.

## Verification

```sh
npm run lint
npm run typecheck
npm test
npm run build
```

The unit tests check that a seed reproduces the same agent state, that parameters stay inside their bounds, and that the local rules behave as the notes describe.

## GitHub Actions and Pages

[Next.js CI](.github/workflows/nextjs.yml) runs lint, type checks, unit tests, and the static build on pushes and pull requests to `main`. It verifies both an origin-root export and a `/Swarm-Lab` project-path export.

[Deploy SwarmLab to Pages](.github/workflows/pages.yml) builds `out/` with the base path GitHub Pages reports, then deploys it through the `github-pages` environment. It runs on pushes to `main` and can also be started by hand from that branch. Set the repository Pages source to **Settings → Pages → Build and deployment → Source → GitHub Actions**. The published site is [basugm.github.io/Swarm-Lab](https://basugm.github.io/Swarm-Lab/).

To preview the project-site export locally:

```sh
NEXT_PUBLIC_BASE_PATH=/Swarm-Lab npm run build
```

Serve `out/` and open `/Swarm-Lab/`. For an origin-root export, omit `NEXT_PUBLIC_BASE_PATH`.
