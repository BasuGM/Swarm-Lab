let send: ((name: string) => void) | null = null;

export function bindCommands(fn: ((name: string) => void) | null) {
  send = fn;
}

export function sendCommand(name: string) {
  send?.(name);
}
