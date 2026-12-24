import type { ReactNode } from 'react';

/**
 * - `dot`: just the colored dot.
 * - `badge`: the dot plus its `text`.
 * - `button`: a bigger floating button that can be dragged around.
 */
export type BeaconVariant = 'dot' | 'badge' | 'button';

/** Corner of the screen where the beacon appears */
export type BeaconPosition =
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right';

/** Any React Native color. `null` or `undefined` hides the beacon */
export type BeaconColor = string | null | undefined;

/** What a custom icon receives */
export interface BeaconIconProps {
  /** `iconColor`, or a color that reads well on the current variant */
  color: string;
  /** Suggested icon size */
  size: number;
}

export interface EnvBeaconProps {
  /** Color of the current environment. Takes precedence over `colors` */
  color?: BeaconColor;
  /** Your palette, one color per environment. Use it together with `index` */
  colors?: readonly BeaconColor[];
  /** Which color of `colors` to show. Missing or out of range hides the beacon */
  index?: number;
  /** Short label, e.g. 'DEV' or 'STAGING' */
  text?: string;
  /** Default: `badge` when there is a `text`, `dot` otherwise */
  variant?: BeaconVariant;
  /** Default: 'top-right' */
  position?: BeaconPosition;
  /** Distance from the edges. Default: { x: 16, y: 56 }, in landscape { x: 56, y: 24 } */
  offset?: { x?: number; y?: number };
  /** Diameter of the dot or of the button */
  size?: number;
  /**
   * Custom icon instead of the dot, or inside the button.
   * @example
   * icon={({ color, size }) => <Ionicons name="bug" color={color} size={size} />}
   */
  icon?: (props: BeaconIconProps) => ReactNode;
  /** Color passed to `icon` */
  iconColor?: string;
  /** Pulse animation. Default: true, except for `button` */
  pulse?: boolean;
  /** Runs your own action on tap, instead of opening the modal */
  onPress?: () => void;
  /**
   * Your own modal content. Without it the modal shows the color and the text.
   */
  children?: ReactNode;
  /** Modal theme. Default: follows the system, but stays light with `children` */
  theme?: 'light' | 'dark';
  /** Default: 'env-beacon' */
  testID?: string;
}

/** What ExEnvBeacon.set() accepts: any of the component props */
export type BeaconConfig = EnvBeaconProps;
