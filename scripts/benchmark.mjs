import { performance } from 'node:perf_hooks'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Decimal, fv, irr, npv, pv } from '../dist/index.mjs'

const iterations = 1_000
const decimalIterations = 100
const repositoryRoot = resolve(fileURLToPath(new URL('..', import.meta.url)))
const policyPath = resolve(repositoryRoot, 'config/benchmark-policy.json')
const policy = JSON.parse(readFileSync(policyPath, 'utf8'))
const reportPath = resolve(repositoryRoot, 'reports/benchmark.json')

const median = values => {
	const sorted = [...values].sort((left, right) => left - right)
	return sorted[Math.floor(sorted.length / 2)]
}

const measure = operation => {
	for (let index = 0; index < policy.warmupRuns; index += 1) operation()
	const elapsedSamples = []
	for (let run = 0; run < policy.runs; run += 1) {
		const start = performance.now()
		operation()
		elapsedSamples.push(performance.now() - start)
	}
	return elapsedSamples
}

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

const metadata = {
	node: process.version,
	platform: process.platform,
	arch: process.arch,
	runs: policy.runs,
	warmupRuns: policy.warmupRuns,
	tolerancePercent: policy.tolerancePercent,
}

console.log(
	`benchmark metadata: node=${metadata.node} platform=${metadata.platform} arch=${metadata.arch}`,
)

const report = {
	metadata,
	benchmarks: {},
}

for (const [name, operation] of benchmarks) {
	const elapsedSamples = measure(() => {
		for (let index = 0; index < iterations; index += 1) operation()
	})
	const elapsedMedian = median(elapsedSamples)
	report.benchmarks[name] = {
		medianMs: elapsedMedian,
		samplesMs: elapsedSamples,
		calls: iterations,
	}
	console.log(
		`${name}: ${elapsedMedian.toFixed(2)} ms median / ${iterations} calls (${policy.runs} runs)`,
	)
}

for (const [name, operation, size] of decimalBenchmarks) {
	const elapsedSamples = measure(() => {
		for (let index = 0; index < decimalIterations; index += 1) operation()
	})
	const elapsedMedian = median(elapsedSamples)
	report.benchmarks[name] = {
		medianMs: elapsedMedian,
		samplesMs: elapsedSamples,
		calls: decimalIterations,
		detail: size,
	}
	console.log(
		`${name}: ${elapsedMedian.toFixed(2)} ms median / ${decimalIterations} calls (${size}; ${policy.runs} runs)`,
	)
}

const baselineKey = `${metadata.node}-${metadata.platform}-${metadata.arch}`
const baseline = policy.baselines[baselineKey]
if (baseline) {
	for (const [name, measurement] of Object.entries(report.benchmarks)) {
		const baselineMs = baseline[name]
		if (typeof baselineMs !== 'number') continue
		const limitMs = baselineMs * (1 + policy.tolerancePercent / 100)
		if (measurement.medianMs > limitMs) {
			throw new Error(
				`${name} median ${measurement.medianMs.toFixed(2)} ms exceeds baseline ${baselineMs.toFixed(2)} ms plus ${policy.tolerancePercent}% (${limitMs.toFixed(2)} ms)`,
			)
		}
		console.log(
			`${name}: baseline ${baselineMs.toFixed(2)} ms, limit ${limitMs.toFixed(2)} ms, median ${measurement.medianMs.toFixed(2)} ms`,
		)
	}
}

mkdirSync(resolve(repositoryRoot, 'reports'), { recursive: true })
writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`)
