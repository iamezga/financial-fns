import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const repositoryRoot = resolve(fileURLToPath(new URL('..', import.meta.url)))
const policyPath = resolve(repositoryRoot, 'config/node-lts-policy.json')
const packagePath = resolve(repositoryRoot, 'package.json')
const ciPath = resolve(repositoryRoot, '.github/workflows/ci.yml')

const policy = JSON.parse(readFileSync(policyPath, 'utf8'))
const packageJson = JSON.parse(readFileSync(packagePath, 'utf8'))
const ciWorkflow = readFileSync(ciPath, 'utf8')

const matrixMatch = ciWorkflow.match(
	/matrix:\s*\n\s+node:\s*\n((?:\s+-\s+\d+\s*\n)+)/,
)
if (!matrixMatch) {
	throw new Error('CI Node.js matrix is missing')
}

const ciMatrix = [...matrixMatch[1].matchAll(/^\s+-\s+(\d+)\s*$/gm)].map(
	match => match[1],
)

const uniqueMatrix = new Set(ciMatrix)
if (
	ciMatrix.length !== policy.maintainedMatrix.length ||
	ciMatrix.some((line, index) => line !== policy.maintainedMatrix[index]) ||
	uniqueMatrix.size !== ciMatrix.length
) {
	throw new Error(
		`CI Node.js matrix must match config/node-lts-policy.json: ${policy.maintainedMatrix.join(', ')}`,
	)
}

if (!packageJson.engines?.node) {
	throw new Error('package.json engines.node is required')
}

const expectedEngine = `>=${policy.supportFloor}`
if (packageJson.engines.node !== expectedEngine) {
	throw new Error(
		`package.json engines.node must be "${expectedEngine}" for support floor ${policy.supportFloor}`,
	)
}

if (!policy.maintainedMatrix.includes(policy.publishLine)) {
	throw new Error('publishLine must be included in maintainedMatrix')
}

for (const field of [
	'noticePolicy',
	'minimumCoverageWindow',
	'reviewCadence',
	'removalPolicy',
	'upgradePolicy',
	'securityPolicy',
	'consumerPolicy',
]) {
	if (typeof policy[field] !== 'string' || policy[field].trim() === '') {
		throw new Error(`Node.js policy ${field} must be documented`)
	}
}

if (policy.noticePolicy !== '12 months') {
	throw new Error('Node.js support removal notice must be at least 12 months')
}

const publishMatches = [...ciWorkflow.matchAll(/node-version:\s*(\d+)\b/g)].map(
	match => match[1],
)
if (!publishMatches.every(line => policy.maintainedMatrix.includes(line))) {
	throw new Error('CI setup-node lines must all belong to maintainedMatrix')
}

console.log(
	`Node.js policy: floor=${policy.supportFloor} matrix=${policy.maintainedMatrix.join(',')} publish=${policy.publishLine}`,
)
