import React from 'react';

/** Where the floating dot appears on screen */
export type BeaconPosition =
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right';

/**
 * Configuration passed to ExEnvBeacon.set().
 * If set() is never called, nothing is rendered.
 */
export interface BeaconConfig {
  /** Dot color and modal accent color */
  color: string;
  /** Short label shown on the dot and in the modal (e.g. 'DEV', 'QA', 'STG') */
  text: string;
  /** Where on screen the dot appears. Default: 'top-right' */
  position?: BeaconPosition;
  /** Show pulse animation around the dot. Default: true */
  pulse?: boolean;
}

/**
 * Optional custom modal body renderer.
 * Receives the current color and text so you can style to match.
 *
 * @example
 * ExEnvBeacon.bodyInfo = (color, text) => (
 *   <View>
 *     <Text style={{ color }}>Environment: {text}</Text>
 *     <Text>Version: {Constants.expoConfig?.version}</Text>
 *   </View>
 * );
 */
export type BodyInfoFn = (color: string, text: string) => React.ReactNode;
