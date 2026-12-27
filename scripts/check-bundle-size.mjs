import { statSync } from 'node:fs'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const repositoryRoot = resolve(fileURLToPath(new URL('..', import.meta.url)))

const budgetPath = resolve(repositoryRoot, 'config/bundle-budget.json')
const budget = JSON.parse(readFileSync(budgetPath, 'utf8'))
const reportPath = resolve(repositoryRoot, 'reports/bundle-size.json')
mkdirSync(resolve(repositoryRoot, 'reports'), { recursive: true })

const report = {
	limitBytes: budget.limitBytes,
	bundles: {},
}

for (const [bundle, bundleLimitBytes] of Object.entries(budget.bundles)) {
	const bundlePath = resolve(repositoryRoot, bundle)
	const size = statSync(bundlePath).size

	report.bundles[bundle] = {
		bytes: size,
		limitBytes: bundleLimitBytes,
		passed: size <= bundleLimitBytes,
	}

	if (size > bundleLimitBytes) {
		throw new Error(
			`${bundle} exceeds the ${bundleLimitBytes / 1024} KiB limit (${size} bytes)`,
		)
	}

	console.log(
		`${bundle}: ${size} bytes (${bundleLimitBytes - size} bytes headroom)`,
	)
}

writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`)
