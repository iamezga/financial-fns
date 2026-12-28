import { npv, irrStrict } from 'financial-fns'

const output = document.querySelector('#output')

if (!(output instanceof HTMLElement)) {
	throw new Error('Missing #output element')
}

const legacyNpv = npv([-100, 110], 0.1)
const strictIrr = irrStrict([-100, 110])

if (
	strictIrr.status !== 'converged' ||
	typeof strictIrr.root !== 'number' ||
	Math.abs(strictIrr.root - 0.1) > 1e-8
) {
	throw new Error(`Unexpected IRR result: ${JSON.stringify(strictIrr)}`)
}

output.textContent = [
	`NPV: ${legacyNpv}`,
	`IRR status: ${strictIrr.status}`,
	`IRR root: ${strictIrr.root}`,
].join('\n')
