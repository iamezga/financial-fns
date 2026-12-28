import { readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const repositoryRoot = resolve(fileURLToPath(new URL('..', import.meta.url)))
const sourceRoot = resolve(repositoryRoot, 'src')

const collectFiles = directory => {
	const files = []
	for (const entry of readdirSync(directory)) {
		const path = resolve(directory, entry)
		if (statSync(path).isDirectory()) {
			files.push(...collectFiles(path))
		} else if (path.endsWith('.ts')) {
			files.push(path)
		}
	}
	return files
}

const relativeSpecifierPattern =
	/(?:import|export)\s+(?:[^'"]*?\s+from\s*)?['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)/g

const violations = []

for (const file of collectFiles(sourceRoot)) {
	const source = readFileSync(file, 'utf8')
	const relativePath = file.slice(sourceRoot.length + 1).replaceAll('\\', '/')

	for (const match of source.matchAll(relativeSpecifierPattern)) {
		const specifier = match[1] ?? match[2]
		if (!specifier?.startsWith('.')) continue

		const target = resolve(dirname(file), specifier).replaceAll('\\', '/')
		const targetRelative = target.slice(sourceRoot.length + 1)

		if (
			(relativePath.startsWith('core/') || relativePath === 'core') &&
			(targetRelative.startsWith('lib/') || targetRelative === 'lib')
		) {
			violations.push(
				`${relativePath} imports upward from core to lib: ${specifier}`,
			)
		}

		if (
			(relativePath.startsWith('types/') || relativePath === 'types') &&
			(targetRelative.startsWith('lib/') || targetRelative === 'lib')
		) {
			violations.push(
				`${relativePath} imports upward from types to lib: ${specifier}`,
			)
		}

		if (relativePath === 'index.ts') {
			const normalizedTarget = target.slice(sourceRoot.length + 1)
			if (normalizedTarget !== 'lib') {
				violations.push(
					`${relativePath} must export through the public lib barrel, found: ${specifier}`,
				)
			}
		}
	}
}

if (violations.length > 0) {
	throw new Error(
		`Architecture boundary violations:\n- ${violations.join('\n- ')}`,
	)
}

console.log(
	'Architecture boundaries: core/types do not import lib; public entry is limited to lib',
)
