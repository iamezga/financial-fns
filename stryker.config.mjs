/** @type {import('@stryker-mutator/api/core').PartialStrykerOptions} */
const config = {
	packageManager: 'npm',
	testRunner: 'vitest',
	plugins: ['@stryker-mutator/vitest-runner'],
	mutate: ['src/core/decimal.ts', 'src/core/solvers.ts'],
	reporters: ['clear-text', 'progress', 'json'],
	jsonReporter: {
		fileName: 'reports/mutation/mutation.json',
	},
	coverageAnalysis: 'perTest',
	concurrency: 8,
	timeoutMS: 120_000,
	incremental: true,
	incrementalFile: 'reports/mutation/incremental.json',
	thresholds: {
		high: 80,
		low: 80,
		break: 80,
	},
}

export default config
