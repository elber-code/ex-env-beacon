import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['cjs', 'esm'],
  dts: true,
  outDir: 'lib',
  outExtension({ format }) {
    return { js: format === 'cjs' ? '.js' : '.mjs' };
  },
  external: ['react', 'react-native'],
  jsx: 'preserve',
  sourcemap: true,
  clean: true,
  tsconfig: './tsconfig.json',
});
