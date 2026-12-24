import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['cjs', 'esm'],
  dts: true,
  outDir: 'lib',
  outExtension({ format }) {
    return { js: format === 'cjs' ? '.cjs' : '.mjs' };
  },
  external: ['react', 'react-native'],
  esbuildOptions(options) {
    options.jsx = 'automatic';
  },
  sourcemap: true,
  clean: true,
  tsconfig: './tsconfig.json',
});
