export type SimStatus = {
  fps: number;
  agents: number;
  running: boolean;
};

let status: SimStatus = { fps: 0, agents: 0, running: false };
const listeners = new Set<() => void>();

export function getStatus() {
  return status;
}

export function setStatus(next: SimStatus) {
  status = next;
  listeners.forEach((listener) => listener());
}

export function subscribeStatus(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
