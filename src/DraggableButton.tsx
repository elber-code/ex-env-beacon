import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, PanResponder, Pressable, StyleSheet } from 'react-native';
import { Halo } from './Indicator';
import { initialSpot, Offset, pointToSpot, Size, spotToPoint } from './layout';
import type { BeaconPosition } from './types';

/** Movement, in points, from which a touch counts as a drag and not as a tap */
const DRAG_THRESHOLD = 4;

interface Props {
  color: string;
  size: number;
  bounds: Size;
  offset: Offset;
  position: BeaconPosition;
  pulse: boolean;
  label: string;
  testID: string;
  onPress: () => void;
  children: React.ReactNode;
}

export function DraggableButton({
  color,
  size,
  bounds,
  offset,
  position,
  pulse,
  label,
  testID,
  onPress,
  children,
}: Props) {
  const [spot, setSpot] = useState(() => initialSpot(position));
  const { x, y } = spotToPoint(spot, bounds, size, offset);
  const point = useRef(new Animated.ValueXY({ x, y })).current;

  // A new `position` prop sends the button back to that corner
  useEffect(() => setSpot(initialSpot(position)), [position]);

  // Follows rotation and size changes
  useEffect(() => {
    Animated.spring(point, { toValue: { x, y }, useNativeDriver: false }).start();
  }, [point, x, y]);

  const panResponder = useMemo(() => {
    const isDrag = (dx: number, dy: number) =>
      Math.abs(dx) > DRAG_THRESHOLD || Math.abs(dy) > DRAG_THRESHOLD;

    const drop = (dx: number, dy: number) => {
      const next = pointToSpot({ x: x + dx, y: y + dy }, bounds, size, offset);
      Animated.spring(point, {
        toValue: spotToPoint(next, bounds, size, offset),
        useNativeDriver: false,
      }).start();
      setSpot(next);
    };

    return PanResponder.create({
      // Takes the touch away from the Pressable only once the finger moves
      onMoveShouldSetPanResponderCapture: (_, g) => isDrag(g.dx, g.dy),
      onPanResponderMove: (_, g) => point.setValue({ x: x + g.dx, y: y + g.dy }),
      onPanResponderRelease: (_, g) => drop(g.dx, g.dy),
      onPanResponderTerminate: (_, g) => drop(g.dx, g.dy),
    });
  }, [bounds, offset, point, size, x, y]);

  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={[styles.holder, { width: size, height: size, transform: point.getTranslateTransform() }]}
    >
      {pulse && <Halo color={color} size={size} />}
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={onPress}
        style={({ pressed }) => [
          styles.button,
          { width: size, height: size, borderRadius: size / 2, backgroundColor: color },
          pressed && styles.pressed,
        ]}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  holder: { position: 'absolute', top: 0, left: 0 },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 6,
  },
  pressed: { opacity: 0.8 },
});
