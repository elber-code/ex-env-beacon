import type { BeaconConfig } from './types';

let _config: BeaconConfig | null = null;
const _listeners = new Set<() => void>();

function emit(config: BeaconConfig | null) {
  _config = config;
  _listeners.forEach((listener) => listener());
}

/**
 * Optional global controller, to change the beacon from anywhere in your code.
 *
 * @example
 * ExEnvBeacon.set({ color: '#f59e0b', text: 'DEV' });
 * ExEnvBeacon.clear();
 */
export const ExEnvBeacon = {
  /** Overrides the props of every <EnvBeacon /> with the fields you pass */
  set(config: BeaconConfig): void {
    emit(config);
  },

  /** Removes what set() put; the component props apply again */
  clear(): void {
    emit(null);
  },

  /** @internal */
  subscribe(listener: () => void): () => void {
    _listeners.add(listener);
    return () => {
      _listeners.delete(listener);
    };
  },

  /** @internal */
  getSnapshot(): BeaconConfig | null {
    return _config;
  },
};
