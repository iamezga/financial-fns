import { describe, expect, it } from 'vitest'
import { xirr } from './xirr'
import { xnpv, xnpvStrict } from './xnpv'
import { FinancialError } from '../core/errors'

describe('xnpv', () => {
	it('supports explicit additive day-count conventions', () => {
		const dates = [
			new Date('2024-01-01T00:00:00Z'),
			new Date('2024-07-01T00:00:00Z'),
		]
		const actual365 = xnpv([-100, 100], dates, 0.1)
		const actual360 = xnpv([-100, 100], dates, 0.1, {
			convention: 'actual/360',
		})
		expect(actual360).not.toBe(actual365)
		expect(
			xnpvStrict([-100, 100], dates, 0.1, {
				convention: '30/360-us',
			}),
		).toBeTypeOf('number')
	})
	it('supports strict structured XNPV validation', () => {
		const dates = [new Date('2024-01-01'), new Date('2025-01-01')]
		expect(xnpvStrict([-100, 110], dates, 0.1)).toBe(
			xnpv([-100, 110], dates, 0.1),
		)
		expect(() => xnpvStrict([], [])).toThrowError(FinancialError)
		expect(() =>
			xnpvStrict([-1, 2], [new Date('2024-01-01')], 0.1),
		).toThrowError(FinancialError)
		expect(() =>
			xnpvStrict(
				[-1, 2],
				[new Date('2024-01-01'), new Date('2024-01-01')],
				0.1,
			),
		).toThrowError(FinancialError)
		expect(() =>
			xnpvStrict(
				[1e308, 1e308],
				[new Date('2024-01-01'), new Date('2025-01-01')],
				0,
			),
		).toThrowError(FinancialError)
	})
	it('uses the shared finite and ascending-date policy', () => {
		const first = new Date('2024-01-01')
		expect(xnpv([-1, 2], [first, new Date('2024-02-01')], -1)).toBeNaN()
		expect(xnpv([-1, 2], [first, new Date('invalid')], 0.1)).toBeNaN()
		expect(xnpv([-1, 2], [first, first], 0.1)).toBeNaN()
		expect(xnpv([-1, 2], [new Date('2024-02-01'), first], 0.1)).toBeNaN()
	})
	it('accepts frozen cash flows and dates without mutation', () => {
		const cashFlow = Object.freeze([-100, 110])
		const dates = Object.freeze([
			new Date('2024-01-01T00:00:00Z'),
			new Date('2025-01-01T00:00:00Z'),
		])
		const dateTimes = dates.map(date => date.getTime())

		expect(xnpv(cashFlow, dates, 0.1)).toBeTypeOf('number')
		expect(cashFlow).toEqual([-100, 110])
		expect(dates.map(date => date.getTime())).toEqual(dateTimes)
	})
	it('returns NaN for invalid domain values', () => {
		expect(xnpv([], [])).toBeNaN()
		expect(xnpv([-1, 2], [new Date('2024-01-01')])).toBeNaN()
		expect(
			xnpv([-1, 2], [new Date('2024-02-01'), new Date('2024-01-01')]),
		).toBeNaN()
		expect(
			xnpv([-1, 2], [new Date('2024-01-01'), new Date('2024-01-01')]),
		).toBeNaN()
		expect(
			xnpv([-1, Infinity], [new Date('2024-01-01'), new Date('2024-02-01')]),
		).toBeNaN()
	})
	it('Must be close to 5.53790067583623 (excel)', () => {
		expect(
			xnpv(
				[-112, 44.05, 41.81, 39.57],
				[
					new Date('2008-01-01'),
					new Date('2008-03-01'),
					new Date('2008-10-30'),
					new Date('2009-02-15'),
				],
				0.1,
			),
		).toBeCloseTo(5.53790067583623)
	})
	it('Must be close to 3000 (excel)', () => {
		expect(
			xnpv(
				[-10000, 2750, 4250, 3250, 2750],
				[
					new Date('2008-01-01'),
					new Date('2008-03-01'),
					new Date('2008-10-30'),
					new Date('2009-02-15'),
					new Date('2009-04-01'),
				],
			),
		).toBeCloseTo(3000)
	})
	it('Must be close to 1994.5100406 (excel)', () => {
		expect(
			xnpv(
				[-10000, 2750, 4250, 3250, 2750],
				[
					new Date('2008-01-01'),
					new Date('2008-03-01'),
					new Date('2008-10-30'),
					new Date('2009-02-15'),
					new Date('2009-04-01'),
				],
				0.1,
			),
		).toBeCloseTo(1994.5100406)
	})
	it('Must be 0 if the rate is equal to the IRR', () => {
		expect(
			xnpv(
				[-10000, 2750, 4250, 3250, 2750],

				[
					new Date('2008-01-01'),
					new Date('2008-03-01'),
					new Date('2008-10-30'),
					new Date('2009-02-15'),
					new Date('2009-04-01'),
				],
				xirr(
					[-10000, 2750, 4250, 3250, 2750],
					[
						new Date('2008-01-01'),
						new Date('2008-03-01'),
						new Date('2008-10-30'),
						new Date('2009-02-15'),
						new Date('2009-04-01'),
					],
				),
			),
		).toBeCloseTo(0)
	})
})
