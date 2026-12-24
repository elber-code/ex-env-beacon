import type { BeaconConfig, EnvBeaconProps } from './types';

function fromPalette({ colors, index }: EnvBeaconProps) {
  return index === undefined ? undefined : colors?.[index];
}

/** The color to show, or undefined when the beacon must stay hidden */
export function resolveColor(
  props: EnvBeaconProps,
  override: BeaconConfig | null,
): string | undefined {
  const merged = { ...props, ...override };
  if (override && 'color' in override) return override.color || undefined;
  if (override && ('colors' in override || 'index' in override)) {
    return fromPalette(merged) || undefined;
  }
  return merged.color || fromPalette(merged) || undefined;
}

/** Black or white, whichever reads better on a hex color. White for other formats */
export function contrastColor(color: string): '#000000' | '#ffffff' {
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(color);
  if (!match) return '#ffffff';
  let hex = match[1];
  if (hex.length === 3) hex = hex.replace(/./g, '$&$&');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return 0.299 * r + 0.587 * g + 0.114 * b > 150 ? '#000000' : '#ffffff';
}
