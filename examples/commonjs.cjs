/* eslint-disable @typescript-eslint/no-require-imports */
const { npv, irrStrict } = require('financial-fns')

const legacyNpv = npv([-100, 110], 0.1)
const strictIrr = irrStrict([-100, 110])

if (legacyNpv !== 0) throw new Error(`Unexpected NPV: ${legacyNpv}`)
if (
	strictIrr.status !== 'converged' ||
	typeof strictIrr.root !== 'number' ||
	Math.abs(strictIrr.root - 0.1) > 1e-8
) {
	throw new Error(`Unexpected IRR result: ${JSON.stringify(strictIrr)}`)
}

console.log('NPV:', legacyNpv)
console.log('IRR status:', strictIrr.status)
console.log('IRR root:', strictIrr.root)
