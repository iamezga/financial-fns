import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const repositoryRoot = resolve(fileURLToPath(new URL('..', import.meta.url)))
const auditMode = process.argv.includes('--dev') ? 'full' : 'production'
const auditArgs =
	auditMode === 'production'
		? ['audit', '--omit=dev', '--audit-level=high', '--json']
		: ['audit', '--audit-level=low', '--json']

let report
try {
	const output = execFileSync('npm', auditArgs, {
		cwd: repositoryRoot,
		encoding: 'utf8',
		stdio: ['ignore', 'pipe', 'pipe'],
	})
	report = JSON.parse(output)
} catch (error) {
	if (error.stdout) {
		report = JSON.parse(error.stdout)
	} else {
		throw error
	}
}

const policyPath = resolve(repositoryRoot, 'config/security-policy.json')
const policy = JSON.parse(readFileSync(policyPath, 'utf8'))
const metadata = report.metadata?.vulnerabilities ?? {}

mkdirSync(resolve(repositoryRoot, 'reports'), { recursive: true })
const reportPath = resolve(repositoryRoot, 'reports/security-audit.json')
writeFileSync(
	reportPath,
	`${JSON.stringify(
		{
			mode: auditMode,
			policy,
			vulnerabilities: metadata,
		},
		null,
		2,
	)}\n`,
)

console.log(
	`security audit (${auditMode}): high=${metadata.high ?? 0} critical=${metadata.critical ?? 0} moderate=${metadata.moderate ?? 0}`,
)

if (
	auditMode === 'production' &&
	(metadata.high > 0 || metadata.critical > 0)
) {
	throw new Error(
		`Release blocked by ${metadata.high ?? 0} high and ${metadata.critical ?? 0} critical production vulnerabilities`,
	)
}
