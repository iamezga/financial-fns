import { describe, expect, it } from 'vitest'
import * as fc from 'fast-check'
import { fv } from './fv'
import { pv } from './pv'
import { pmt } from './pmt'

describe('FV', () => {
	it('preserves deterministic zero-rate annuity identities', () => {
		fc.assert(
			fc.property(
				fc.integer({ min: 1, max: 120 }),
				fc.integer({ min: -100_000, max: 100_000 }),
				fc.integer({ min: -100_000, max: 100_000 }),
				(totalPeriods, payment, presentValue) => {
					const futureValue = fv(0, totalPeriods, payment, presentValue, 0)
					expect(futureValue).toBeCloseTo(
						-(presentValue + payment * totalPeriods),
						8,
					)

					const recoveredPresentValue = pv(
						0,
						totalPeriods,
						payment,
						futureValue,
						0,
					)
					expect(recoveredPresentValue).toBeCloseTo(presentValue, 8)

					const recoveredPayment = pmt(
						0,
						totalPeriods,
						presentValue,
						futureValue,
						0,
					)
					expect(recoveredPayment).toBeCloseTo(payment, 8)
				},
			),
			{ seed: 0xbb67ae85, numRuns: 200 },
		)
	})

	it('Must be close to 2581.40337406 (excel)', () => {
		expect(fv(0.06 / 12, 10, -200, -500, 1)).toBeCloseTo(2581.40337406)
	})
	it('Must be close to 12682.50301320 (excel)', () => {
		expect(fv(0.12 / 12, 12, -1000)).toBeCloseTo(12682.5030132)
	})
	it('Must be close to 12000 (excel)', () => {
		expect(fv(0, 12, -1000)).toBeCloseTo(12000)
	})
	it('combines the end-of-period payment and present value independently', () => {
		expect(fv(0.05, 10, -100, 1000, 0)).toBeCloseTo(-371.105373222558)
	})
	it('returns NaN for invalid finite domains', () => {
		expect(fv(-1, 12, -100)).toBeNaN()
		expect(fv(0.05, 0, -100)).toBeNaN()
		expect(fv(0.05, 12.5, -100)).toBeNaN()
		expect(fv(0.05, 12, Infinity)).toBeNaN()
		expect(fv(0.05, 12, -100, NaN)).toBeNaN()
		expect(fv(0.05, 12, -100, 0, <any>2)).toBeNaN()
	})
})
