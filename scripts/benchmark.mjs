import { performance } from 'node:perf_hooks'
import { fv, irr, npv, pv } from '../dist/index.mjs'

const iterations = 1_000

const benchmarks = [
	['fv', () => fv(0.05 / 12, 360, -1000, 50000)],
	['pv', () => pv(0.05 / 12, 360, -1000, 50000)],
	['npv', () => npv([-10000, 2750, 4250, 3250, 2750], 0.1)],
	['irr', () => irr([-10000, 2750, 4250, 3250, 2750])],
]

for (const [name, operation] of benchmarks) {
	const start = performance.now()
	for (let index = 0; index < iterations; index += 1) {
		operation()
	}
	const elapsed = performance.now() - start
	console.log(`${name}: ${elapsed.toFixed(2)} ms / ${iterations} calls`)
}
