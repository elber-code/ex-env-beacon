import React, { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { ExEnvBeacon } from './beacon';
import { BeaconModal } from './BeaconModal';
import { contrastColor, resolveColor } from './colors';
import { DraggableButton } from './DraggableButton';
import { Indicator } from './Indicator';
import { cornerStyle, resolveOffset, Size } from './layout';
import type { EnvBeaconProps } from './types';

/**
 * Shows which environment your app is running in.
 * Place it once at the root of your app, after your screens and outside any ScrollView.
 * Renders nothing while there is no color.
 *
 * @example
 * <>
 *   <Stack />
 *   <EnvBeacon colors={['#22c55e', '#f59e0b']} index={1} position="bottom-right" />
 * </>
 */
export function EnvBeacon(props: EnvBeaconProps) {
  const override = useSyncExternalStore(
    ExEnvBeacon.subscribe,
    ExEnvBeacon.getSnapshot,
    ExEnvBeacon.getSnapshot,
  );
  const {
    text,
    variant = text ? 'badge' : 'dot',
    position = 'top-right',
    offset,
    size,
    icon,
    iconColor,
    pulse,
    onPress,
    children,
    theme,
    testID = 'env-beacon',
  } = { ...props, ...override };
  const color = resolveColor(props, override);

  const window = useWindowDimensions();
  const [layout, setLayout] = useState<Size | null>(null);
  const [open, setOpen] = useState(false);

  const width = layout?.width ?? window.width;
  const height = layout?.height ?? window.height;
  const bounds = useMemo(() => ({ width, height }), [width, height]);
  const { x, y } = resolveOffset(bounds, offset);
  const margins = useMemo(() => ({ x, y }), [x, y]);

  useEffect(() => {
    if (!color) setOpen(false);
  }, [color]);

  if (!color) return null;

  const isButton = variant === 'button';
  // A plain dot is only an indicator: it opens nothing and lets touches through
  const pressable = isButton || !!text || !!children || !!onPress;
  const handlePress = onPress ?? (() => setOpen(true));
  const label = text ? `Environment: ${text}` : 'Environment indicator';

  let content: React.ReactNode;

  if (isButton) {
    const diameter = size ?? 52;
    const tint = iconColor ?? contrastColor(color);
    content = (
      <DraggableButton
        color={color}
        size={diameter}
        bounds={bounds}
        offset={margins}
        position={position}
        pulse={pulse ?? false}
        label={label}
        testID={testID}
        onPress={handlePress}
      >
        {icon ? (
          icon({ color: tint, size: Math.round(diameter * 0.5) })
        ) : text ? (
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            style={[styles.buttonText, { color: tint, width: diameter - 10 }]}
          >
            {text}
          </Text>
        ) : (
          <View style={[styles.ring, { borderColor: tint }]} />
        )}
      </DraggableButton>
    );
  } else {
    const diameter = size ?? (icon ? (variant === 'badge' ? 16 : 20) : variant === 'badge' ? 10 : 12);
    const body = (
      <>
        <Indicator color={color} size={diameter} pulse={pulse ?? true}>
          {icon?.({ color: iconColor ?? color, size: diameter })}
        </Indicator>
        {variant === 'badge' && !!text && (
          <Text style={[styles.badgeText, { color, fontSize: Math.max(9, diameter - 1) }]}>
            {text}
          </Text>
        )}
      </>
    );
    const style = [styles.corner, cornerStyle(position, margins)];
    content = pressable ? (
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={label}
        hitSlop={12}
        style={style}
        onPress={handlePress}
      >
        {body}
      </Pressable>
    ) : (
      <View
        testID={testID}
        accessible
        accessibilityLabel={label}
        style={[style, styles.untouchable]}
      >
        {body}
      </View>
    );
  }

  return (
    <>
      <View
        testID={`${testID}-layer`}
        style={styles.layer}
        onLayout={(event) => {
          const { width: w, height: h } = event.nativeEvent.layout;
          setLayout({ width: w, height: h });
        }}
      >
        {content}
      </View>

      {pressable && !onPress && (
        <BeaconModal
          visible={open}
          onClose={() => setOpen(false)}
          color={color}
          text={text}
          theme={theme}
          testID={testID}
        >
          {children}
        </BeaconModal>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  layer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 9999,
    elevation: 9999,
    pointerEvents: 'box-none',
  },
  corner: { position: 'absolute', flexDirection: 'row', alignItems: 'center', gap: 4 },
  untouchable: { pointerEvents: 'none' },
  badgeText: { fontWeight: '800', letterSpacing: 1.2, textTransform: 'uppercase' },
  buttonText: { fontSize: 13, fontWeight: '800', textAlign: 'center', textTransform: 'uppercase' },
  ring: { width: 14, height: 14, borderRadius: 7, borderWidth: 3 },
});
