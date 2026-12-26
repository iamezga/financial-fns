import { performance } from 'node:perf_hooks'
import { Decimal, fv, irr, npv, pv } from '../dist/index.mjs'

const iterations = 1_000
const decimalIterations = 100

console.log(
	`benchmark metadata: node=${process.version} platform=${process.platform} arch=${process.arch}`,
)

const benchmarks = [
	['fv', () => fv(0.05 / 12, 360, -1000, 50000)],
	['pv', () => pv(0.05 / 12, 360, -1000, 50000)],
	['npv', () => npv([-10000, 2750, 4250, 3250, 2750], 0.1)],
	['irr', () => irr([-10000, 2750, 4250, 3250, 2750])],
]

const decimalBenchmarks = [
	[
		'decimal small add/div',
		() => new Decimal('0.1').add('0.2').div('3').toString(),
		'coefficient=1 scale=1 and scale=40',
	],
	[
		'decimal large coefficient',
		() =>
			new Decimal('123456789012345678901234567890.123456789')
				.mul('1.000000000000000000000000000000000000001')
				.toString(),
		'coefficient length=36 scale=9',
	],
	[
		'decimal very small',
		() => new Decimal('1e-40').mul('1e-40').toString(),
		'value=1e-40 scale=40',
	],
	[
		'decimal repeated scale growth',
		() => {
			let value = new Decimal('1')
			for (let index = 0; index < decimalIterations; index += 1) {
				value = value.add('1e-40')
			}
			return value.toString()
		},
		`iteration count=${decimalIterations} increment=1e-40`,
	],
	[
		'decimal transcendental',
		() =>
			new Decimal('10').naturalLogarithm().exp().toDecimalPlaces(12).toString(),
		'value=10 series limit=200 convergence=1e-38',
	],
]

for (const [name, operation] of benchmarks) {
	const start = performance.now()
	for (let index = 0; index < iterations; index += 1) {
		operation()
	}
	const elapsed = performance.now() - start
	console.log(`${name}: ${elapsed.toFixed(2)} ms / ${iterations} calls`)
}

for (const [name, operation, size] of decimalBenchmarks) {
	const start = performance.now()
	for (let index = 0; index < decimalIterations; index += 1) {
		operation()
	}
	const elapsed = performance.now() - start
	console.log(
		`${name}: ${elapsed.toFixed(2)} ms / ${decimalIterations} calls (${size})`,
	)
}
