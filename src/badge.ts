import { BadgeConfig, BodyInfoFn } from './types';

type Listener = (config: BadgeConfig | null) => void;

let _config: BadgeConfig | null = null;
let _listener: Listener | null = null;
let _bodyInfo: BodyInfoFn | null = null;

/**
 * Global controller for the dev badge.
 *
 * @example
 * // Show the badge
 * ExDevBadge.set({ color: '#f59e0b', text: 'DEV' });
 *
 * // Custom modal content
 * ExDevBadge.bodyInfo = (color, text) => (
 *   <Text style={{ color }}>Running in {text}</Text>
 * );
 *
 * // Hide the badge
 * ExDevBadge.clear();
 */
export const ExDevBadge = {
  /**
   * Configure and show the badge.
   * Call this once at app startup (e.g. in App.tsx before the render).
   */
  set(config: BadgeConfig): void {
    _config = config;
    _listener?.(config);
  },

  /** Hide the badge and reset config. */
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

  // ── Internal — used by DevBadge component ─────────────────────────────────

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
