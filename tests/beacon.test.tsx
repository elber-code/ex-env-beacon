import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { act, fireEvent, render } from '@testing-library/react-native';
import { EnvBeacon, ExEnvBeacon } from '../src';
import { contrastColor, resolveColor } from '../src/colors';
import { initialSpot, pointToSpot, resolveOffset, spotToPoint } from '../src/layout';

afterEach(() => act(() => ExEnvBeacon.clear()));

test('sin color no muestra nada', async () => {
  const view = await render(<EnvBeacon text="DEV" />);
  expect(view.toJSON()).toBeNull();
});

test('toma el color de la paleta por índice y se oculta si no hay índice válido', () => {
  const colors = ['#00ff00', '#ff8800', null];
  expect(resolveColor({ colors, index: 1 }, null)).toBe('#ff8800');
  expect(resolveColor({ colors, index: 2 }, null)).toBeUndefined();
  expect(resolveColor({ colors, index: 9 }, null)).toBeUndefined();
  expect(resolveColor({ colors }, null)).toBeUndefined();
  expect(resolveColor({ color: '#111111', colors, index: 1 }, null)).toBe('#111111');
  expect(resolveColor({ color: '#111111', colors }, { index: 0 })).toBe('#00ff00');
  expect(resolveColor({ color: '#111111' }, { color: null })).toBeUndefined();
});

test('el punto solo es un indicador: no abre nada', async () => {
  const view = await render(<EnvBeacon color="#f59e0b" />);
  expect(view.getByTestId('env-beacon')).toBeTruthy();
  expect(view.queryByRole('button')).toBeNull();
});

test('con texto muestra la etiqueta, abre la vista automática y se cierra', async () => {
  const view = await render(<EnvBeacon color="#f59e0b" text="QA" />);
  expect(view.getByText('QA')).toBeTruthy();
  expect(view.queryByTestId('env-beacon-modal')).toBeNull();
  await fireEvent.press(view.getByTestId('env-beacon'));
  expect(view.getByTestId('env-beacon-modal')).toBeTruthy();
  await fireEvent.press(view.getByTestId('env-beacon-close'));
  expect(view.queryByTestId('env-beacon-modal')).toBeNull();
});

test('el modal muestra el contenido propio', async () => {
  const view = await render(
    <EnvBeacon color="#f59e0b">
      <Text>API local</Text>
    </EnvBeacon>,
  );
  await fireEvent.press(view.getByTestId('env-beacon'));
  expect(view.getByText('API local')).toBeTruthy();
});

test('el botón abre el modal y le pasa el color al icono', async () => {
  const icon = jest.fn(() => <Text>icono</Text>);
  const view = await render(<EnvBeacon color="#000000" variant="button" icon={icon} />);
  expect(icon).toHaveBeenCalledWith({ color: '#ffffff', size: 26 });
  await fireEvent.press(view.getByTestId('env-beacon'));
  expect(view.getByTestId('env-beacon-modal')).toBeTruthy();
});

test('con onPress ejecuta la función y no abre el modal', async () => {
  const onPress = jest.fn();
  const view = await render(<EnvBeacon color="#f59e0b" onPress={onPress} />);
  await fireEvent.press(view.getByTestId('env-beacon'));
  expect(onPress).toHaveBeenCalledTimes(1);
  expect(view.queryByTestId('env-beacon-modal')).toBeNull();
  await view.rerender(<EnvBeacon color="#f59e0b" variant="button" onPress={onPress} />);
  await fireEvent.press(view.getByTestId('env-beacon'));
  expect(onPress).toHaveBeenCalledTimes(2);
  expect(view.queryByTestId('env-beacon-modal')).toBeNull();
});

test('set() manda sobre las props en todos los beacons y clear() las regresa', async () => {
  const view = await render(
    <>
      <EnvBeacon color="#f59e0b" text="DEV" testID="one" />
      <EnvBeacon color="#f59e0b" text="DEV" testID="two" />
    </>,
  );
  await act(() => ExEnvBeacon.set({ text: 'PROD' }));
  expect(view.getAllByText('PROD')).toHaveLength(2);
  await act(() => ExEnvBeacon.clear());
  expect(view.getAllByText('DEV')).toHaveLength(2);
});

test('el botón respeta la esquina elegida', async () => {
  const view = await render(<EnvBeacon color="#f59e0b" variant="button" position="bottom-left" />);
  await fireEvent(view.getByTestId('env-beacon-layer'), 'layout', {
    nativeEvent: { layout: { width: 400, height: 800 } },
  });
  expect(StyleSheet.flatten(view.getByTestId('env-beacon').props.style).width).toBe(52);
  expect(spotToPoint(initialSpot('bottom-left'), { width: 400, height: 800 }, 52, { x: 16, y: 56 }))
    .toEqual({ x: 16, y: 692 });
});

test('al soltar, el botón se pega al borde más cercano sin salirse', () => {
  const bounds = { width: 400, height: 800 };
  const offset = { x: 16, y: 56 };
  expect(pointToSpot({ x: 20, y: -100 }, bounds, 52, offset)).toEqual({ side: 'left', ratio: 0 });
  expect(pointToSpot({ x: 300, y: 2000 }, bounds, 52, offset)).toEqual({ side: 'right', ratio: 1 });
});

test('en horizontal los márgenes cambian para librar el notch', () => {
  expect(resolveOffset({ width: 390, height: 844 })).toEqual({ x: 16, y: 56 });
  expect(resolveOffset({ width: 844, height: 390 })).toEqual({ x: 56, y: 24 });
  expect(resolveOffset({ width: 844, height: 390 }, { x: 0 })).toEqual({ x: 0, y: 24 });
});

test('elige texto negro o blanco según el fondo', () => {
  expect(contrastColor('#fff')).toBe('#000000');
  expect(contrastColor('#f59e0b')).toBe('#000000');
  expect(contrastColor('#1d4ed8')).toBe('#ffffff');
  expect(contrastColor('red')).toBe('#ffffff');
});
