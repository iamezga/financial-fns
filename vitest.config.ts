import { defineConfig } from 'vitest/config'

export default defineConfig({
	test: {
		environment: 'node',
		globals: false,
		testTimeout: 30_000,
		coverage: {
			provider: 'v8',
			include: ['src/{lib,core}/**/*.ts'],
			exclude: ['src/{lib,core}/**/*.test.ts'],
			reporter: ['text', 'html', 'lcov'],
			thresholds: {
				statements: 100,
				branches: 100,
				functions: 100,
				lines: 100,
			},
		},
	},
})
