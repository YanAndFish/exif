import { defineConfig } from 'tsdown'

export default defineConfig([{
  entry: ['src/index.ts'],
  outDir: 'dist',
  format: ['esm', 'cjs'],
  dts: true,
}, {
  entry: ['src/cli.ts'],
  outDir: 'dist',
  format: ['esm', 'cjs'],
  dts: false,
}])
