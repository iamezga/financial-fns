import { statSync } from 'node:fs'

const limitBytes = 50 * 1024
const bundles = ['dist/index.mjs', 'dist/index.cjs']

for (const bundle of bundles) {
	const size = statSync(bundle).size
	if (size > limitBytes) {
		throw new Error(`${bundle} exceeds the 50 KB limit (${size} bytes)`)
	}
	console.log(`${bundle}: ${size} bytes`)
}
