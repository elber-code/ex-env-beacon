import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ExEnvBeacon } from './beacon';
import { BeaconConfig, BeaconPosition } from './types';

// ── Position helpers ──────────────────────────────────────────────────────────

function positionStyle(position: BeaconPosition) {
  switch (position) {
    case 'top-left':     return { top: 56, left: 16 };
    case 'bottom-right': return { bottom: 56, right: 16 };
    case 'bottom-left':  return { bottom: 56, left: 16 };
    case 'top-right':
    default:             return { top: 56, right: 16 };
  }
}

// ── Pulsing dot ───────────────────────────────────────────────────────────────

function PulseDot({ color, pulse }: { color: string; pulse: boolean }) {
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(scale,   { toValue: 1.5, duration: 900, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 0,   duration: 900, useNativeDriver: true }),
        ]),
        Animated.parallel([
          Animated.timing(scale,   { toValue: 1,   duration: 0,   useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 0.6, duration: 0,   useNativeDriver: true }),
        ]),
      ]),
    ).start();
  }, [scale, opacity]);

  return (
    <View style={s.dotWrap}>
      {pulse && (
        <Animated.View
          style={[s.pulse, { backgroundColor: color, transform: [{ scale }], opacity }]}
        />
      )}
      <View style={[s.dot, { backgroundColor: color }]} />
    </View>
  );
}

// ── Modal ─────────────────────────────────────────────────────────────────────

function BeaconModal({
  config,
  visible,
  onClose,
}: {
  config: BeaconConfig;
  visible: boolean;
  onClose: () => void;
}) {
  const customBody = ExEnvBeacon.bodyInfo?.(config.color, config.text);

  return (
    <Modal transparent animationType="fade" visible={visible} onRequestClose={onClose}>
      <Pressable style={s.backdrop} onPress={onClose}>
        <Pressable style={s.card} onPress={() => {}}>
          {/* Header */}
          <View style={s.cardHeader}>
            <View style={[s.headerDot, { backgroundColor: config.color }]} />
            <Text style={[s.headerLabel, { color: config.color }]}>{config.text}</Text>
          </View>

          <View style={[s.divider, { backgroundColor: config.color + '33' }]} />

          {/* Body — custom or default */}
          <View style={s.body}>
            {customBody ?? (
              <Text style={s.defaultBody}>
                Este entorno está marcado como{' '}
                <Text style={[s.defaultBodyBold, { color: config.color }]}>
                  {config.text}
                </Text>
                .{'\n\n'}
                Usa{' '}
                <Text style={s.code}>ExEnvBeacon.bodyInfo</Text>
                {' '}para mostrar información personalizada aquí.
              </Text>
            )}
          </View>

          {/* Close */}
          <Pressable
            style={({ pressed }) => [s.closeBtn, { borderColor: config.color }, pressed && { opacity: 0.6 }]}
            onPress={onClose}
          >
            <Text style={[s.closeBtnText, { color: config.color }]}>Cerrar</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

// ── EnvBeacon (main export) ────────────────────────────────────────────────────

/**
 * Place once at the root of your app (outside any ScrollView).
 * Renders nothing until ExEnvBeacon.set() is called.
 *
 * @example
 * // App.tsx
 * ExEnvBeacon.set({ color: '#f59e0b', text: 'DEV' });
 *
 * return (
 *   <>
 *     <Stack />
 *     <EnvBeacon />
 *   </>
 * );
 */
export function EnvBeacon() {
  const [config, setConfig] = useState<BeaconConfig | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    ExEnvBeacon._subscribe(setConfig);
    return () => ExEnvBeacon._unsubscribe();
  }, []);

  const handlePress = useCallback(() => setModalOpen(true), []);

  if (!config) return null;

  const pos = positionStyle(config.position ?? 'top-right');

  return (
    <>
      <Pressable
        style={[s.floatingBtn, pos]}
        onPress={handlePress}
        hitSlop={12}
      >
        <PulseDot color={config.color} pulse={config.pulse ?? true} />
        <Text style={[s.floatingLabel, { color: config.color }]}>{config.text}</Text>
      </Pressable>

      <BeaconModal
        config={config}
        visible={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────

const DOT = 10;
const PULSE = 20;

const s = StyleSheet.create({
  // Floating button
  floatingBtn: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    zIndex: 9999,
    elevation: 9999,
  },
  floatingLabel: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },

  // Dot + pulse
  dotWrap: {
    width: PULSE,
    height: PULSE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulse: {
    position: 'absolute',
    width: PULSE,
    height: PULSE,
    borderRadius: PULSE / 2,
  },
  dot: {
    width: DOT,
    height: DOT,
    borderRadius: DOT / 2,
  },

  // Modal
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    width: '100%',
    maxWidth: 360,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 20,
    paddingBottom: 16,
  },
  headerDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  headerLabel: {
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  divider: {
    height: 1,
    marginHorizontal: 20,
  },
  body: {
    padding: 20,
  },
  defaultBody: {
    fontSize: 14,
    color: '#555',
    lineHeight: 22,
  },
  defaultBodyBold: {
    fontWeight: '700',
  },
  code: {
    fontFamily: 'Courier',
    fontSize: 12,
    backgroundColor: '#f3f4f6',
    color: '#374151',
  },
  closeBtn: {
    margin: 16,
    marginTop: 0,
    borderRadius: 12,
    borderWidth: 1.5,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
