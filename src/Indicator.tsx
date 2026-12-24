import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

/** Animated halo behind the dot or the button */
export function Halo({ color, size }: { color: string; size: number }) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(progress, { toValue: 1, duration: 900, useNativeDriver: true }),
    );
    loop.start();
    return () => loop.stop();
  }, [progress]);

  return (
    <Animated.View
      style={[
        styles.halo,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
          opacity: progress.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0] }),
          transform: [
            { scale: progress.interpolate({ inputRange: [0, 1], outputRange: [1, 1.6] }) },
          ],
        },
      ]}
    />
  );
}

/** The small colored dot, or your icon in its place */
export function Indicator({
  color,
  size,
  pulse,
  children,
}: {
  color: string;
  size: number;
  pulse: boolean;
  children?: React.ReactNode;
}) {
  return (
    <View style={[styles.wrap, { width: size * 2, height: size * 2 }]}>
      {pulse && <Halo color={color} size={size * 1.5} />}
      {children ?? (
        <View
          style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center' },
  halo: { position: 'absolute' },
});
