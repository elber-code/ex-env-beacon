import { BeaconConfig, BodyInfoFn } from './types';

type Listener = (config: BeaconConfig | null) => void;

let _config: BeaconConfig | null = null;
let _listener: Listener | null = null;
let _bodyInfo: BodyInfoFn | null = null;

/**
 * Global controller for the dev beacon.
 *
 * @example
 * // Show the beacon
 * ExEnvBeacon.set({ color: '#f59e0b', text: 'DEV' });
 *
 * // Custom modal content
 * ExEnvBeacon.bodyInfo = (color, text) => (
 *   <Text style={{ color }}>Running in {text}</Text>
 * );
 *
 * // Hide the beacon
 * ExEnvBeacon.clear();
 */
export const ExEnvBeacon = {
  /**
   * Configure and show the beacon.
   * Call this once at app startup (e.g. in App.tsx before the render).
   */
  set(config: BeaconConfig): void {
    _config = config;
    _listener?.(config);
  },

  /** Hide the beacon and reset config. */
  clear(): void {
    _config = null;
    _listener?.(null);
  },

  /**
   * Optional custom renderer for the modal body.
   * Assign a function that receives (color, text) and returns a ReactNode.
   */
  get bodyInfo(): BodyInfoFn | null {
    return _bodyInfo;
  },
  set bodyInfo(fn: BodyInfoFn | null) {
    _bodyInfo = fn;
  },

  // ── Internal — used by EnvBeacon component ─────────────────────────────────

  /** @internal */
  _subscribe(fn: Listener): void {
    _listener = fn;
    // replay current config so late-mounting components get the state
    if (_config) fn(_config);
  },

  /** @internal */
  _unsubscribe(): void {
    _listener = null;
  },
};
