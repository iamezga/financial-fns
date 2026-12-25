import { describe, expect, it } from 'vitest'
import { fv } from './fv'

describe('FV', () => {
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
