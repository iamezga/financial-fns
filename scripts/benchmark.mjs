import { performance } from 'node:perf_hooks'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { arch, cpus, platform, release, type } from 'node:os'
import { Decimal, fv, irr, npv, pv } from '../dist/index.mjs'

const iterations = 1_000
const decimalIterations = 100
const repositoryRoot = resolve(fileURLToPath(new URL('..', import.meta.url)))
const policyPath = resolve(repositoryRoot, 'config/benchmark-policy.json')
const policy = JSON.parse(readFileSync(policyPath, 'utf8'))
const reportPath = resolve(repositoryRoot, 'reports/benchmark.json')
const comparisonPath = resolve(
	repositoryRoot,
	'reports/benchmark-comparison.json',
)
const packageVersion = JSON.parse(
	readFileSync(resolve(repositoryRoot, 'package.json'), 'utf8'),
).version
const cpuModel = cpus()[0]?.model ?? 'unknown'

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
	packageVersion,
	schemaVersion: 1,
	node: process.version,
	platform: platform(),
	arch: arch(),
	osType: type(),
	osRelease: release(),
	cpuModel,
	runs: policy.runs,
	warmupRuns: policy.warmupRuns,
	tolerancePercent: policy.tolerancePercent,
}

console.log(
	`benchmark metadata: node=${metadata.node} platform=${metadata.platform} arch=${metadata.arch}`,
)

const report = {
	schemaVersion: 1,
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
const comparison = {
	schemaVersion: 1,
	baselineKey,
	packageVersion,
	tolerancePercent: policy.tolerancePercent,
	benchmarks: {},
}

mkdirSync(resolve(repositoryRoot, 'reports'), { recursive: true })
writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`)

const violations = []
if (baseline) {
	for (const [name, measurement] of Object.entries(report.benchmarks)) {
		const baselineMs = baseline[name]
		if (typeof baselineMs !== 'number') {
			comparison.benchmarks[name] = {
				status: 'not-configured',
				medianMs: measurement.medianMs,
			}
			continue
		}
		const limitMs = baselineMs * (1 + policy.tolerancePercent / 100)
		const passed = measurement.medianMs <= limitMs
		comparison.benchmarks[name] = {
			status: passed ? 'passed' : 'failed',
			baselineMs,
			limitMs,
			medianMs: measurement.medianMs,
		}
		if (!passed) violations.push(name)
		console.log(
			`${name}: baseline ${baselineMs.toFixed(2)} ms, limit ${limitMs.toFixed(2)} ms, median ${measurement.medianMs.toFixed(2)} ms`,
		)
	}
} else {
	for (const [name, measurement] of Object.entries(report.benchmarks)) {
		comparison.benchmarks[name] = {
			status: 'not-configured',
			medianMs: measurement.medianMs,
		}
	}
	console.log(`benchmark comparison: no baseline configured for ${baselineKey}`)
}

writeFileSync(comparisonPath, `${JSON.stringify(comparison, null, 2)}\n`)

if (violations.length > 0) {
	throw new Error(`Benchmark comparison failed for: ${violations.join(', ')}`)
}
