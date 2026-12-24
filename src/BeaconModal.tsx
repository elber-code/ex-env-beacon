import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';

interface Props {
  visible: boolean;
  onClose: () => void;
  color: string;
  text?: string;
  theme?: 'light' | 'dark';
  testID: string;
  children?: React.ReactNode;
}

/**
 * Blank card for your own content. Without content it shows the color and text.
 */
export function BeaconModal({
  visible,
  onClose,
  color,
  text,
  theme,
  testID,
  children,
}: Props) {
  const scheme = useColorScheme();
  // Custom content keeps the light card, so default (black) text stays readable
  const dark = theme ? theme === 'dark' : !children && scheme === 'dark';

  return (
    <Modal
      transparent
      statusBarTranslucent
      animationType="fade"
      visible={visible}
      onRequestClose={onClose}
      // Without this, iOS only allows the modal in portrait
      supportedOrientations={['portrait', 'portrait-upside-down', 'landscape-left', 'landscape-right']}
    >
      <View style={styles.backdrop}>
        <Pressable
          testID={`${testID}-backdrop`}
          accessible={false}
          style={styles.fill}
          onPress={onClose}
        />
        <View testID={`${testID}-modal`} style={[styles.card, dark && styles.cardDark]}>
          <Pressable
            testID={`${testID}-close`}
            accessibilityRole="button"
            accessibilityLabel="Close"
            hitSlop={8}
            style={styles.close}
            onPress={onClose}
          >
            <Text style={[styles.closeIcon, dark && styles.closeIconDark]}>✕</Text>
          </Pressable>
          <ScrollView style={styles.scroll} contentContainerStyle={styles.body}>
            {children ?? (
              <View style={styles.summary}>
                <View style={[styles.swatch, { backgroundColor: color }]} />
                {!!text && <Text style={[styles.title, { color }]}>{text}</Text>}
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  fill: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  card: {
    width: '100%',
    maxWidth: 420,
    maxHeight: '90%',
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#ffffff',
  },
  cardDark: { backgroundColor: '#1c1c1e' },
  close: { alignSelf: 'flex-end', paddingTop: 14, paddingHorizontal: 18 },
  closeIcon: { fontSize: 18, color: '#6b7280' },
  closeIconDark: { color: '#a1a1aa' },
  scroll: { flexGrow: 0, flexShrink: 1 },
  body: { padding: 20, paddingTop: 8 },
  summary: { alignItems: 'center', gap: 14, paddingBottom: 12 },
  swatch: { width: 56, height: 56, borderRadius: 28 },
  title: { fontSize: 20, fontWeight: '800', letterSpacing: 2, textTransform: 'uppercase' },
});
