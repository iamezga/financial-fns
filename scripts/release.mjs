import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const repositoryRoot = resolve(fileURLToPath(new URL('..', import.meta.url)))
const mode = process.argv.includes('--notes') ? 'notes' : 'check'

const read = path => readFileSync(resolve(repositoryRoot, path), 'utf8')
const packageJson = JSON.parse(read('package.json'))
const changelog = read('CHANGELOG.md')

const semverPattern =
	/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/

if (!semverPattern.test(packageJson.version)) {
	throw new Error(`Invalid package version: ${packageJson.version}`)
}

if (!packageJson.exports || packageJson.exports['.'] === undefined) {
	throw new Error('Package must preserve the root "." export')
}

const escapedVersion = packageJson.version.replace(
	/[.*+?^${}()|[\]\\]/g,
	'\\$&',
)
const headingPattern = new RegExp(
	`^##\\s+(?:\\[)?${escapedVersion}(?:\\])?(?:\\s|$)`,
	'm',
)
const headingMatch = headingPattern.exec(changelog)
if (!headingMatch) {
	throw new Error(
		`CHANGELOG.md has no section for package version ${packageJson.version}`,
	)
}

const sectionStart = headingMatch.index + headingMatch[0].length
const remaining = changelog.slice(sectionStart)
const nextHeadingMatch = /^##\s+|\n###\s+\[[0-9]+\.[0-9]+\.[0-9]+/m.exec(
	remaining,
)
const section = (
	nextHeadingMatch ? remaining.slice(0, nextHeadingMatch.index) : remaining
).trim()

if (!section) {
	throw new Error(
		`CHANGELOG.md section ${packageJson.version} has no release notes`,
	)
}

if (mode === 'notes') {
	process.stdout.write(`${section}\n`)
} else {
	console.log(
		JSON.stringify(
			{
				name: packageJson.name,
				version: packageJson.version,
				rootExport: packageJson.exports['.'],
				changelogSection: 'verified',
			},
			null,
			2,
		),
	)
}
