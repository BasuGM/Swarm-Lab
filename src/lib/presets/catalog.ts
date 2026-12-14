export const SIM_IDS = ["boids", "ants", "slime", "particles"] as const;
export type SimId = (typeof SIM_IDS)[number];

export type ParamDef = {
  key: string;
  label: string;
  hint: string;
  min: number;
  max: number;
  step: number;
};

export type PointerMode = { id: string; label: string; hint: string };

export type Preset = {
  id: string;
  label: string;
  params: Record<string, number>;
  matrix?: number[];
};

export type SimMeta = {
  id: SimId;
  name: string;
  blurb: string;
  rules: string;
  tryThis: string;
  observe: string;
  limits: string;
  boundary: string;
  canvasLabel: string;
  defaultPointer: string;
  defaultTrails: boolean;
  thumbPopulation: number;
  thumbSeed: number;
  params: ParamDef[];
  pointerModes: PointerMode[];
  presets: Preset[];
};

const boidsParams: ParamDef[] = [
  { key: "population", label: "Population", hint: "How many birds are in the flock. Changing this restarts positions.", min: 40, max: 600, step: 10 },
  { key: "separation", label: "Separation", hint: "Push away from neighbours that are too close.", min: 0, max: 3, step: 0.1 },
  { key: "alignment", label: "Alignment", hint: "Steer toward the average heading of nearby birds.", min: 0, max: 3, step: 0.1 },
  { key: "cohesion", label: "Cohesion", hint: "Steer toward the average position of nearby birds.", min: 0, max: 3, step: 0.1 },
  { key: "perception", label: "Perception", hint: "Neighbourhood radius in pixels.", min: 20, max: 140, step: 1 },
  { key: "maxSpeed", label: "Max speed", hint: "Speed cap in pixels per second.", min: 40, max: 200, step: 1 },
];

const antParams: ParamDef[] = [
  { key: "population", label: "Population", hint: "How many foragers leave the nest. Changing this restarts the colony.", min: 40, max: 800, step: 10 },
  { key: "sensorDistance", label: "Sensor distance", hint: "How far ahead, in grid cells, each ant samples the trail.", min: 4, max: 24, step: 1 },
  { key: "sensorAngle", label: "Sensor angle", hint: "Spread of the left and right sensors, in degrees.", min: 10, max: 80, step: 1 },
  { key: "deposit", label: "Trail deposit", hint: "How much pheromone an ant leaves as it walks.", min: 0.2, max: 3, step: 0.1 },
  { key: "evaporation", label: "Evaporation", hint: "How quickly trails fade, per second.", min: 0.02, max: 1.2, step: 0.01 },
  { key: "diffusion", label: "Diffusion", hint: "How fast trails blur into neighbouring cells.", min: 0, max: 2, step: 0.05 },
];

const slimeParams: ParamDef[] = [
  { key: "population", label: "Population", hint: "How many agents walk the trail field. Changing this restarts them.", min: 200, max: 2500, step: 50 },
  { key: "sensorAngle", label: "Sensor angle", hint: "Angle between the centre sensor and each side sensor, in degrees.", min: 8, max: 90, step: 1 },
  { key: "sensorDistance", label: "Sensor distance", hint: "How far ahead the sensors read the trail, in grid cells.", min: 3, max: 22, step: 1 },
  { key: "turnRate", label: "Turn rate", hint: "How sharply an agent can turn, in degrees per second.", min: 20, max: 280, step: 1 },
  { key: "deposit", label: "Deposit", hint: "How much trail each agent adds under its feet.", min: 0.2, max: 3, step: 0.1 },
  { key: "decay", label: "Decay", hint: "How quickly the trail field fades, per second.", min: 0.02, max: 1, step: 0.01 },
  { key: "speed", label: "Speed", hint: "Travel speed in grid cells per second.", min: 4, max: 28, step: 1 },
];

const particleParams: ParamDef[] = [
  { key: "population", label: "Population", hint: "Particles are split evenly across four species. Changing this restarts them.", min: 80, max: 700, step: 10 },
  { key: "radius", label: "Radius", hint: "How far a particle can feel another, in pixels.", min: 24, max: 140, step: 1 },
  { key: "strength", label: "Force", hint: "Scales both attraction and the short-range push apart.", min: 0.2, max: 2, step: 0.05 },
  { key: "damping", label: "Damping", hint: "How quickly velocity bleeds away, per second.", min: 0, max: 4, step: 0.05 },
];

export const SPECIES = [
  { id: "sand", label: "Sand", color: "#d8c7a6" },
  { id: "sage", label: "Sage", color: "#8fb9ae" },
  { id: "clay", label: "Clay", color: "#c49a96" },
  { id: "slate", label: "Slate", color: "#93a8c4" },
] as const;

export const SIMS: Record<SimId, SimMeta> = {
  boids: {
    id: "boids",
    name: "Bird flocking",
    blurb: "Separation, alignment, and cohesion, and nothing else telling them the shape of the flock.",
    rules: "Each bird reacts only to neighbours inside its perception radius. It steers away from crowding, toward the average heading, and toward the average position. There is no leader and no shared goal.",
    tryThis: "Set alignment alone, then separation alone, then raise cohesion until the flock tightens. Drag on the canvas to repel or attract.",
    observe: "A flock, a scatter, or a milling ball appears even though every bird uses the same three local rules.",
    limits: "This is Reynolds’ boids model, not a biological study of birds. It ignores wind, vision occlusion, and individual differences.",
    boundary: "The world wraps. A bird that leaves one edge returns on the opposite edge.",
    canvasLabel: "Bird flocking simulation. Drag to attract or repel the flock.",
    defaultPointer: "repel",
    defaultTrails: false,
    thumbPopulation: 140,
    thumbSeed: 7,
    params: boidsParams,
    pointerModes: [
      { id: "repel", label: "Repel", hint: "Drag on the canvas. Nearby birds steer away from the pointer." },
      { id: "attract", label: "Attract", hint: "Drag on the canvas. Nearby birds steer toward the pointer." },
    ],
    presets: [
      { id: "classic", label: "Classic flock", params: { population: 260, separation: 1.5, alignment: 1.1, cohesion: 0.85, perception: 64, maxSpeed: 120 } },
      { id: "alignment", label: "Alignment only", params: { population: 220, separation: 0, alignment: 1.8, cohesion: 0, perception: 80, maxSpeed: 130 } },
      { id: "separation", label: "Separation only", params: { population: 200, separation: 2.4, alignment: 0, cohesion: 0, perception: 50, maxSpeed: 140 } },
      { id: "murmur", label: "Tight murmur", params: { population: 340, separation: 1.8, alignment: 0.8, cohesion: 1.7, perception: 42, maxSpeed: 90 } },
    ],
  },
  ants: {
    id: "ants",
    name: "Ant colony",
    blurb: "Foragers leave fading trails between a nest and food. The path is a memory stored in the ground.",
    rules: "Ants looking for food follow the food pheromone and leave a home pheromone. Ants carrying food do the opposite. Trails evaporate and diffuse. Food within sensor range can be smelled directly, and a lost carrier drifts back toward the nest.",
    tryThis: "Wait until a trail locks onto a food source. Lower evaporation for dense trails, or paint obstacles and place new food.",
    observe: "A few ants find food by wandering. Return traffic strengthens a trail, and later ants follow it instead of searching at random.",
    limits: "This is a simplified pheromone model. Real ants use more cues, and food here does not run out.",
    boundary: "The arena is walled. Ants bounce at the rim, and trails stay inside the dish.",
    canvasLabel: "Ant colony simulation. The ring is the nest. Tan circles are food.",
    defaultPointer: "food",
    defaultTrails: true,
    thumbPopulation: 220,
    thumbSeed: 3,
    params: antParams,
    pointerModes: [
      { id: "food", label: "Place food", hint: "Tap the canvas to add a food source. Warm trails are food scent. Cool trails lead home." },
      { id: "obstacle", label: "Place obstacle", hint: "Drag to paint blocks. Ants cannot walk through them." },
    ],
    presets: [
      { id: "classic", label: "Classic forage", params: { population: 380, sensorDistance: 10, sensorAngle: 40, deposit: 1.4, evaporation: 0.18, diffusion: 0.25 } },
      { id: "dense", label: "Dense trails", params: { population: 520, sensorDistance: 12, sensorAngle: 28, deposit: 2.2, evaporation: 0.05, diffusion: 0.35 } },
      { id: "fade", label: "Fast fade", params: { population: 300, sensorDistance: 9, sensorAngle: 45, deposit: 1, evaporation: 0.7, diffusion: 0.15 } },
      { id: "wide", label: "Wide sensors", params: { population: 400, sensorDistance: 18, sensorAngle: 58, deposit: 1.2, evaporation: 0.2, diffusion: 0.2 } },
    ],
  },
  slime: {
    id: "slime",
    name: "Slime mould",
    blurb: "A physarum-inspired model. Agents turn toward stronger trail and leave more of it behind.",
    rules: "Each agent samples the trail ahead and to either side, turns toward the stronger sample, then deposits trail. The field diffuses and decays. No agent knows the network it is drawing.",
    tryThis: "Widen the sensor angle for branches. Raise decay until the network thins. Drop attractant, or clear a patch and watch it regrow.",
    observe: "Trails thicken where agents keep agreeing, and die back where they do not. Wide angles tend to branch. Narrow angles stay in veins.",
    limits: "Inspired by the Jones physarum model. It is not a cell-accurate mould, and it does not forage a real nutrient map unless you place attractant.",
    boundary: "The dish is walled. Agents turn back at the rim, and the trail does not wrap.",
    canvasLabel: "Slime mould simulation. Drag to add attractant or clear trail.",
    defaultPointer: "attractant",
    defaultTrails: true,
    thumbPopulation: 700,
    thumbSeed: 11,
    params: slimeParams,
    pointerModes: [
      { id: "attractant", label: "Attractant", hint: "Drag to drop trail. Agents will bend toward the brighter patch." },
      { id: "clear", label: "Clear trail", hint: "Drag to erase a patch of the field." },
    ],
    presets: [
      { id: "network", label: "Network", params: { population: 1400, sensorAngle: 28, sensorDistance: 10, turnRate: 140, deposit: 1.1, decay: 0.2, speed: 14 } },
      { id: "branching", label: "Branching", params: { population: 1100, sensorAngle: 58, sensorDistance: 14, turnRate: 180, deposit: 0.8, decay: 0.16, speed: 16 } },
      { id: "dense", label: "Dense veins", params: { population: 2000, sensorAngle: 16, sensorDistance: 7, turnRate: 100, deposit: 1.6, decay: 0.08, speed: 10 } },
      { id: "decay", label: "High decay", params: { population: 1200, sensorAngle: 35, sensorDistance: 9, turnRate: 160, deposit: 1.5, decay: 0.48, speed: 18 } },
    ],
  },
  particles: {
    id: "particles",
    name: "Particle life",
    blurb: "Four species pull and push through a small matrix of distances. Clusters and chases fall out of that table.",
    rules: "Inside a radius, particles repel when they are very close and otherwise attract or repel according to the species matrix. Positive values attract. The world wraps, and damping keeps speeds finite.",
    tryThis: "Start with clusters, switch to chase, then randomize the matrix or edit one row. Drag to push a group apart.",
    observe: "Same-species attraction makes blobs. A cycle of attraction makes chains that chase. Mixed signs make cells with membranes.",
    limits: "This is an educational particle-life model, not chemistry. The matrix is the whole rule. Results depend on the seed and on how you disturb the field.",
    boundary: "The world wraps, like the flock. A particle that leaves one edge returns on the other.",
    canvasLabel: "Particle life simulation. Four species interact through the force matrix.",
    defaultPointer: "push",
    defaultTrails: true,
    thumbPopulation: 200,
    thumbSeed: 5,
    params: particleParams,
    pointerModes: [
      { id: "push", label: "Push", hint: "Drag to shove nearby particles away and break a cluster." },
      { id: "pull", label: "Pull", hint: "Drag to draw nearby particles toward the pointer." },
    ],
    presets: [
      {
        id: "clusters",
        label: "Clusters",
        params: { population: 360, radius: 70, strength: 1, damping: 1.6 },
        matrix: [0.7, -0.2, -0.2, -0.2, -0.2, 0.7, -0.2, -0.2, -0.2, -0.2, 0.7, -0.2, -0.2, -0.2, -0.2, 0.7],
      },
      {
        id: "chase",
        label: "Chase",
        params: { population: 320, radius: 78, strength: 1.15, damping: 1.2 },
        matrix: [0.15, 0.9, -0.45, 0, 0, 0.15, 0.9, -0.45, -0.45, 0, 0.15, 0.9, 0.9, -0.45, 0, 0.15],
      },
      {
        id: "cells",
        label: "Cells",
        params: { population: 420, radius: 64, strength: 1.05, damping: 1.8 },
        matrix: [1, -0.45, 0.2, -0.5, -0.45, 1, -0.5, 0.2, 0.2, -0.5, 1, -0.45, -0.5, 0.2, -0.45, 1],
      },
      {
        id: "crystals",
        label: "Crystals",
        params: { population: 300, radius: 86, strength: 0.9, damping: 2 },
        matrix: [0.35, 0.65, -0.8, 0.1, 0.65, 0.2, 0.5, -0.7, -0.8, 0.5, 0.3, 0.45, 0.1, -0.7, 0.45, 0.25],
      },
    ],
  },
};

export const SIM_LIST = SIM_IDS.map((id) => SIMS[id]);

export function formatValue(value: number, step: number) {
  if (step >= 1) return String(Math.round(value));
  const digits = step >= 0.1 ? 1 : 2;
  const factor = 10 ** digits;
  return (Math.round(value * factor) / factor).toFixed(digits);
}
