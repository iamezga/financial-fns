import { readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const repositoryRoot = resolve(fileURLToPath(new URL('..', import.meta.url)))

const read = path => readFileSync(resolve(repositoryRoot, path), 'utf8')

const vitestConfig = read('vitest.config.ts')
const requiredThresholds = [
	['statements', '100'],
	['branches', '100'],
	['functions', '100'],
	['lines', '100'],
]

for (const [metric, value] of requiredThresholds) {
	const pattern = new RegExp(`${metric}:\\s*${value}\\b`)
	if (!pattern.test(vitestConfig)) {
		throw new Error(`vitest.config.ts must preserve ${metric}: ${value}`)
	}
}

if (!vitestConfig.includes("exclude: ['src/{lib,core}/**/*.test.ts']")) {
	throw new Error(
		'Test files must remain excluded from coverage instrumentation',
	)
}

const ignorePattern =
	/(?:\/\*\s*istanbul ignore|\/\/\s*istanbul ignore|\/\*\s*c8 ignore|\/\/\s*c8 ignore|\/\*\s*v8 ignore|\/\/\s*v8 ignore)/i

const sourceFiles = []
const collectFiles = directory => {
	for (const entry of readdirSync(directory, { withFileTypes: true })) {
		const path = join(directory, entry.name)
		if (entry.isDirectory()) {
			collectFiles(path)
		} else if (entry.isFile() && entry.name.endsWith('.ts')) {
			sourceFiles.push(path)
		}
	}
}

collectFiles(resolve(repositoryRoot, 'src/core'))
collectFiles(resolve(repositoryRoot, 'src/lib'))

for (const path of sourceFiles) {
	if (ignorePattern.test(readFileSync(path, 'utf8'))) {
		throw new Error(`Coverage ignore directive found in ${path}`)
	}
}

console.log(
	'Coverage policy: 100% statements/branches/functions/lines; no coverage-ignore directives',
)
