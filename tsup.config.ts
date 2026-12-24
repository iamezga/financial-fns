import { defineConfig } from 'tsup'

export default defineConfig({
	entry: ['src/index.ts'],
	format: ['esm', 'cjs'],
	target: 'es2022',
	outDir: 'dist',
	dts: true,
	sourcemap: true,
	clean: true,
	splitting: false,
	sourcemapExcludeSources: false,
	outExtension({ format }) {
		return {
			js: format === 'esm' ? '.mjs' : '.cjs',
		}
	},
})
