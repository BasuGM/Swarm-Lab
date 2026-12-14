export interface SimulationEngine {
  reset(seed: number): void;
  resize(width: number, height: number): void;
  configure(params: Record<string, number>, matrix?: ArrayLike<number>): void;
  setTrails(on: boolean): void;
  pointer(x: number, y: number, down: boolean, mode: string): void;
  command(name: string): void;
  step(dt: number): void;
  render(ctx: CanvasRenderingContext2D): void;
  readonly agentCount: number;
  dispose(): void;
}
