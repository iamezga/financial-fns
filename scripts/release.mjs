import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const repositoryRoot = resolve(fileURLToPath(new URL('..', import.meta.url)))
const mode = process.argv.includes('--notes') ? 'notes' : 'check'
const published = process.argv.includes('--published')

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
	const evidence = {
		name: packageJson.name,
		version: packageJson.version,
		rootExport: packageJson.exports['.'],
		changelogSection: 'verified',
		provenance: 'npm publish --provenance',
		publishedVerification:
			'npm run release:verify -- --published after npm publication',
	}

	if (published) {
		const spec = `${packageJson.name}@${packageJson.version}`
		const registry = spawnSync(
			'npm',
			[
				'view',
				spec,
				'name',
				'version',
				'dist.tarball',
				'dist.integrity',
				'dist.attestations',
				'--json',
			],
			{ encoding: 'utf8' },
		)

		if (registry.status !== 0) {
			throw new Error(
				`Published package ${spec} is not available in npm: ${registry.stderr.trim()}`,
			)
		}

		const registryMetadata = JSON.parse(registry.stdout)
		const metadata = Array.isArray(registryMetadata)
			? registryMetadata[0]
			: registryMetadata
		if (metadata.name !== packageJson.name) {
			throw new Error(
				`Published package name mismatch: expected ${packageJson.name}, received ${metadata.name}`,
			)
		}
		if (metadata.version !== packageJson.version) {
			throw new Error(
				`Published package version mismatch: expected ${packageJson.version}, received ${metadata.version}`,
			)
		}
		const dist = metadata.dist ?? {
			tarball: metadata['dist.tarball'],
			integrity: metadata['dist.integrity'],
			attestations: metadata['dist.attestations'],
		}
		if (!dist?.tarball || !dist.integrity) {
			throw new Error(
				`Published package ${spec} has no tarball integrity metadata`,
			)
		}
		if (!dist.attestations) {
			throw new Error(
				`Published package ${spec} has no npm provenance attestations`,
			)
		}

		evidence.published = {
			spec,
			status: 'verified',
			tarball: dist.tarball,
			integrity: dist.integrity,
			attestations: 'verified-in-registry',
		}
	}

	console.log(JSON.stringify(evidence, null, 2))
}
