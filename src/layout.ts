import type { BeaconPosition } from './types';

export type Size = { width: number; height: number };
export type Offset = { x: number; y: number };

/** Where the button rests: a side edge and a height from 0 (top) to 1 (bottom) */
export type Spot = { side: 'left' | 'right'; ratio: number };

/** Margins that keep the beacon clear of the status bar, notch and home bar */
export function resolveOffset(bounds: Size, offset?: { x?: number; y?: number }): Offset {
  const landscape = bounds.width > bounds.height;
  return {
    x: offset?.x ?? (landscape ? 56 : 16),
    y: offset?.y ?? (landscape ? 24 : 56),
  };
}

export function cornerStyle(position: BeaconPosition, { x, y }: Offset) {
  const [vertical, side] = position.split('-') as ['top' | 'bottom', 'left' | 'right'];
  return { [vertical]: y, [side]: x };
}

export function initialSpot(position: BeaconPosition): Spot {
  return {
    side: position.endsWith('left') ? 'left' : 'right',
    ratio: position.startsWith('top') ? 0 : 1,
  };
}

export function spotToPoint(spot: Spot, bounds: Size, size: number, offset: Offset) {
  const travel = Math.max(0, bounds.height - size - offset.y * 2);
  return {
    x: spot.side === 'left' ? offset.x : bounds.width - size - offset.x,
    y: offset.y + spot.ratio * travel,
  };
}

/** Snaps a dropped button to the nearest side edge, keeping its height */
export function pointToSpot(
  point: { x: number; y: number },
  bounds: Size,
  size: number,
  offset: Offset,
): Spot {
  const travel = Math.max(1, bounds.height - size - offset.y * 2);
  return {
    side: point.x + size / 2 < bounds.width / 2 ? 'left' : 'right',
    ratio: Math.min(1, Math.max(0, (point.y - offset.y) / travel)),
  };
}
