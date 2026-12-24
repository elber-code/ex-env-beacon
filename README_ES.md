# @elberpg/ex-env-beacon

Muestra en qué ambiente está corriendo tu app de React Native / Expo: un punto, una etiqueta o un botón arrastrable.  
Tu app decide qué ambiente es; la librería solo muestra el color. Sin dependencias nativas, y no recoge ni manda nada a ningún lado.

[![npm version](https://img.shields.io/npm/v/@elberpg/ex-env-beacon.svg)](https://www.npmjs.com/package/@elberpg/ex-env-beacon)
[![license](https://img.shields.io/npm/l/@elberpg/ex-env-beacon.svg)](./LICENSE)
[![platform](https://img.shields.io/badge/platform-React%20Native%20%7C%20Expo-blue.svg)](https://reactnative.dev)

> **English docs:** [README.md](./README.md)

---

## Vista previa

De un vistazo sabes en qué ambiente estás. La misma pantalla en DEV, QA y PROD:

![La misma app en DEV, QA y PROD](./screenshots/environments.png)

| Punto | Etiqueta | Botón |
|:-:|:-:|:-:|
| ![Punto](./screenshots/dot.png) | ![Etiqueta](./screenshots/badge.png) | ![Botón](./screenshots/button.png) |

| Modal automático | Tu propio contenido |
|:-:|:-:|
| ![Modal automático](./screenshots/modal-auto.png) | ![Modal propio](./screenshots/modal-custom.png) |

---

## Instalación

```bash
npm install @elberpg/ex-env-beacon
```

---

## Uso rápido

Ponlo una sola vez en la raíz de tu app, después de tus pantallas y fuera de cualquier `ScrollView`.

```tsx
import { EnvBeacon } from '@elberpg/ex-env-beacon';

export default function App() {
  return (
    <View style={{ flex: 1 }}>
      <MisPantallas />
      <EnvBeacon color="#f59e0b" />
    </View>
  );
}
```

Con Expo Router va en `app/_layout.tsx`, junto a `<Stack />`.

---

## Elegir el color

Pasa un solo `color`, o toda tu paleta más el `index` que quieres:

```tsx
const COLORES = ['#22c55e', '#f59e0b', null]; // local, pruebas, producción

<EnvBeacon colors={COLORES} index={AMBIENTE} />
```

Sin `color`, con un valor `null` o con un `index` fuera de rango no se muestra nada: así se oculta en producción.

Cómo sabes en qué ambiente estás es cosa tuya: una variable, la URL del API, el perfil de compilación…

```ts
const AMBIENTE = API_URL.includes('localhost') ? 0 : API_URL.includes('staging') ? 1 : 2;
```

---

## Tres estilos

```tsx
// Punto: solo el color
<EnvBeacon color="#f59e0b" position="bottom-left" />

// Etiqueta: punto y texto (es el predeterminado cuando hay texto)
<EnvBeacon color="#f59e0b" text="STAGING" />

// Botón: más grande, se arrastra y se pega al lado más cercano
<EnvBeacon color="#f59e0b" text="STG" variant="button" position="bottom-right" />
```

Un punto sin `text`, sin contenido y sin `onPress` es solo un indicador: no abre nada ni estorba los toques.  
En los demás casos, al tocarlo se abre un modal.

---

## Solo ejecutar algo

Con `onPress`, al tocarlo se ejecuta tu función y no se abre ningún modal. Sirve en los tres estilos.

```tsx
<EnvBeacon color="#f59e0b" variant="button" onPress={() => router.push('/debug')} />
```

---

## El modal

Sin `children` muestra el color y el texto. Con `children` es una tarjeta en blanco con botón de cerrar, para lo que quieras poner dentro:

```tsx
<EnvBeacon color="#f59e0b" variant="button">
  <Text>API: {API_URL}</Text>
  <Button title="Borrar caché" onPress={borrarCache} />
</EnvBeacon>
```

La vista automática sigue el modo claro/oscuro del sistema. Con tu propio contenido la tarjeta se queda clara, para que el texto sin color se siga leyendo; usa `theme="dark"` si tu contenido está hecho para fondo oscuro.

---

## Icono propio

`icon` recibe el color y el tamaño sugerido. Reemplaza al punto, o va dentro del botón.

```tsx
<EnvBeacon
  color="#f59e0b"
  variant="button"
  icon={({ color, size }) => <Ionicons name="bug" color={color} size={size} />}
/>
```

En el botón el color es negro o blanco, el que se lea mejor sobre tu fondo. Con `iconColor` lo eliges tú.

---

## Props

| Prop | Tipo | Default | Descripción |
|------|------|---------|-------------|
| `color` | `string` | — | Color del ambiente actual. Tiene prioridad sobre `colors` |
| `colors` | `(string \| null)[]` | — | Tu paleta, un color por ambiente |
| `index` | `number` | — | Qué color de `colors` mostrar |
| `text` | `string` | — | Etiqueta corta |
| `variant` | `'dot' \| 'badge' \| 'button'` | `badge` con `text`, si no `dot` | Estilo del beacon |
| `position` | `'top-left' \| 'top-right' \| 'bottom-left' \| 'bottom-right'` | `'top-right'` | Esquina de la pantalla |
| `offset` | `{ x?: number; y?: number }` | `{ x: 16, y: 56 }`, en horizontal `{ x: 56, y: 24 }` | Distancia a los bordes |
| `size` | `number` | punto `12`, etiqueta `10`, botón `52` | Diámetro |
| `icon` | `({ color, size }) => ReactNode` | — | Icono propio |
| `iconColor` | `string` | automático | Color que recibe `icon` |
| `pulse` | `boolean` | `true`, `false` en botón | Animación de pulso |
| `onPress` | `() => void` | — | Se ejecuta al tocar, en vez de abrir el modal |
| `children` | `ReactNode` | — | Contenido del modal |
| `theme` | `'light' \| 'dark'` | automático | Tema del modal |
| `testID` | `string` | `'env-beacon'` | Para pruebas de interfaz |

---

## Cambiarlo desde el código

`ExEnvBeacon.set()` manda sobre las props del beacon desde cualquier parte; `ExEnvBeacon.clear()` quita ese cambio.

```ts
import { ExEnvBeacon } from '@elberpg/ex-env-beacon';

ExEnvBeacon.set({ color: '#ef4444', text: 'API PROD' });
ExEnvBeacon.clear();
```

---

## A tener en cuenta

- Las pantallas que se presentan como modal nativo (`presentation: 'modal'` en los navegadores, o el `Modal` de React Native) tapan el beacon.
- La posición a la que arrastras el botón no se guarda: al reiniciar la app vuelve a `position`.
- Los márgenes predeterminados libran la barra de estado, el notch y la barra de inicio. Ajústalos con `offset`.
- La pulsación es una animación sin fin. Si tu herramienta de pruebas de UI espera a que la app quede en reposo, usa `pulse={false}` en las compilaciones de prueba.

---

## Desarrollo

Verificado con **React 19.3.1**, **React Native 0.88** y **Node.js 24**. React y React Native los pone tu app mediante peer dependencies (React 18 o superior).

```bash
nvm use
npm ci
npm run typecheck
npm test
npm run build
npm pack
```
