# @elberpg/ex-env-beacon

Shows which environment your React Native / Expo app is running in: a dot, a badge or a draggable button.  
Your app decides which environment it is; the library only shows the color. No native dependencies, and nothing is collected or sent anywhere.

[![npm version](https://img.shields.io/npm/v/@elberpg/ex-env-beacon.svg)](https://www.npmjs.com/package/@elberpg/ex-env-beacon)
[![license](https://img.shields.io/npm/l/@elberpg/ex-env-beacon.svg)](./LICENSE)
[![platform](https://img.shields.io/badge/platform-React%20Native%20%7C%20Expo-blue.svg)](https://reactnative.dev)

> **Spanish docs:** [README_ES.md](./README_ES.md)

---

## Preview

One glance tells you which environment you are on. The same screen in DEV, QA and PROD:

![The same app in DEV, QA and PROD](./screenshots/environments.png)

| Dot | Badge | Button |
|:-:|:-:|:-:|
| ![Dot](./screenshots/dot.png) | ![Badge](./screenshots/badge.png) | ![Button](./screenshots/button.png) |

| Automatic modal | Your own content |
|:-:|:-:|
| ![Automatic modal](./screenshots/modal-auto.png) | ![Custom modal](./screenshots/modal-custom.png) |

---

## Installation

```bash
npm install @elberpg/ex-env-beacon
```

---

## Quick start

Place it once at the root of your app, after your screens and outside any `ScrollView`.

```tsx
import { EnvBeacon } from '@elberpg/ex-env-beacon';

export default function App() {
  return (
    <View style={{ flex: 1 }}>
      <MyScreens />
      <EnvBeacon color="#f59e0b" />
    </View>
  );
}
```

With Expo Router, put it in `app/_layout.tsx` next to `<Stack />`.

---

## Choosing the color

Pass a single `color`, or your whole palette plus the `index` you want:

```tsx
const ENV_COLORS = ['#22c55e', '#f59e0b', null]; // local, staging, production

<EnvBeacon colors={ENV_COLORS} index={ENV_INDEX} />
```

No `color`, a `null` entry or an out of range `index` renders nothing, which is how you hide it in production.

How you find out the environment is up to you: a variable, the API URL, the build profile…

```ts
const ENV_INDEX = API_URL.includes('localhost') ? 0 : API_URL.includes('staging') ? 1 : 2;
```

---

## Three variants

```tsx
// Dot: only the color
<EnvBeacon color="#f59e0b" position="bottom-left" />

// Badge: dot and text (default when there is a text)
<EnvBeacon color="#f59e0b" text="STAGING" />

// Button: bigger, can be dragged and sticks to the nearest side
<EnvBeacon color="#f59e0b" text="STG" variant="button" position="bottom-right" />
```

A dot with no `text`, no content and no `onPress` is only an indicator: it opens nothing and does not block touches.  
The other cases open a modal when tapped.

---

## Just run something

With `onPress`, tapping runs your function and no modal is opened. It works on the three variants.

```tsx
<EnvBeacon color="#f59e0b" variant="button" onPress={() => router.push('/debug')} />
```

---

## The modal

Without `children` it shows the color and the text. With `children` it is a blank card with a close button, for whatever you want to put inside:

```tsx
<EnvBeacon color="#f59e0b" variant="button">
  <Text>API: {API_URL}</Text>
  <Button title="Clear cache" onPress={clearCache} />
</EnvBeacon>
```

The automatic view follows the system light/dark mode. With your own content the card stays light so default text remains readable; use `theme="dark"` if your content is made for dark backgrounds.

---

## Custom icon

`icon` receives the color and the suggested size. It replaces the dot, or goes inside the button.

```tsx
<EnvBeacon
  color="#f59e0b"
  variant="button"
  icon={({ color, size }) => <Ionicons name="bug" color={color} size={size} />}
/>
```

On the button the color is black or white, whichever reads better on your background. Set `iconColor` to choose it.

---

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `color` | `string` | — | Color of the current environment. Takes precedence over `colors` |
| `colors` | `(string \| null)[]` | — | Your palette, one color per environment |
| `index` | `number` | — | Which color of `colors` to show |
| `text` | `string` | — | Short label |
| `variant` | `'dot' \| 'badge' \| 'button'` | `badge` with `text`, else `dot` | Look of the beacon |
| `position` | `'top-left' \| 'top-right' \| 'bottom-left' \| 'bottom-right'` | `'top-right'` | Corner of the screen |
| `offset` | `{ x?: number; y?: number }` | `{ x: 16, y: 56 }`, landscape `{ x: 56, y: 24 }` | Distance from the edges |
| `size` | `number` | dot `12`, badge `10`, button `52` | Diameter |
| `icon` | `({ color, size }) => ReactNode` | — | Custom icon |
| `iconColor` | `string` | automatic | Color passed to `icon` |
| `pulse` | `boolean` | `true`, `false` for button | Pulse animation |
| `onPress` | `() => void` | — | Runs on tap instead of opening the modal |
| `children` | `ReactNode` | — | Modal content |
| `theme` | `'light' \| 'dark'` | automatic | Modal theme |
| `testID` | `string` | `'env-beacon'` | For UI tests |

---

## Changing it from code

`ExEnvBeacon.set()` overrides the props of the mounted beacon from anywhere; `ExEnvBeacon.clear()` removes the override.

```ts
import { ExEnvBeacon } from '@elberpg/ex-env-beacon';

ExEnvBeacon.set({ color: '#ef4444', text: 'PROD API' });
ExEnvBeacon.clear();
```

---

## Good to know

- Screens presented as native modals (`presentation: 'modal'` in navigators, or React Native's `Modal`) cover the beacon.
- The dragged position is not saved: after restarting the app the button is back in `position`.
- The default margins avoid the status bar, notch and home bar. Adjust them with `offset`.
- The pulse is an endless animation. If your UI test tool waits for the app to be idle, pass `pulse={false}` in test builds.

---

## Development

Checked with **React 19.3.1**, **React Native 0.88** and **Node.js 24**. React and React Native come from your app through peer dependencies (React 18 or newer).

```bash
nvm use
npm ci
npm run typecheck
npm test
npm run build
npm pack
```
