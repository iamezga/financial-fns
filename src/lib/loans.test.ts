import { describe, expect, it } from 'vitest'
import { amortizationSchedule } from './amortizationSchedule'
import { ipmt } from './ipmt'
import { mirr } from './mirr'
import { pmt } from './pmt'
import { ppmt } from './ppmt'
import { pv } from './pv'

describe('loan functions', () => {
	it('PV, PMT, IPMT and PPMT match standard annuity calculations', () => {
		const payment = pmt(0.005, 60, 100_000)
		expect(payment).toBeCloseTo(-1933.28, 2)
		expect(pv(0.005, 60, payment)).toBeCloseTo(100_000, 2)
		expect(ipmt(0.005, 1, 60, 100_000)).toBeCloseTo(-500, 2)
		expect(ppmt(0.005, 1, 60, 100_000)).toBeCloseTo(payment + 500, 2)
	})

	it('supports beginning-of-period payments and zero rates', () => {
		expect(pmt(0, 12, 12_000)).toBe(-1000)
		expect(pv(0, 12, -1000)).toBe(12000)
		expect(ipmt(0, 1, 12, 12_000, 0, 1)).toBe(0)
		expect(ipmt(0.05, 1, 12, 12_000, 0, 1)).toBe(0)
		expect(ipmt(0, 2, 12, 12_000, 0, 1)).toBe(0)
		expect(ipmt(0.05, 2, 12, 12_000, 0, 1)).toBeLessThan(0)
		expect(ppmt(0, 1, 12, 12_000, 0, 1)).toBe(-1000)
		expect(pv(0.05, 12, -100, 0, 1)).toBeGreaterThan(0)
	})

	it('returns NaN for invalid loan domains', () => {
		expect(pmt(-1, 12, 1000)).toBeNaN()
		expect(pmt(0.05, 0, 1000)).toBeNaN()
		expect(pmt(0.05, 12.5, 1000)).toBeNaN()
		expect(pmt(0.05, 12, 1000, 0, 2)).toBeNaN()
		expect(pv(Number.NaN, 12, -100)).toBeNaN()
		expect(ipmt(0.05, 0, 12, 1000)).toBeNaN()
		expect(ipmt(0.05, 13, 12, 1000)).toBeNaN()
		expect(ipmt(0.05, 1, 12, Number.NaN)).toBeNaN()
		expect(ppmt(0.05, 0, 12, 1000)).toBeNaN()
		expect(pv(0.05, 12, Number.NaN)).toBeNaN()
		expect(pv(0.05, 12, -100, Number.NaN)).toBeNaN()
		expect(pmt(0.05, 12, 1000, 0, 1)).toBeLessThan(0)
	})

	it('calculates MIRR and rejects missing signs or invalid rates', () => {
		expect(
			mirr([-100, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10], 0.1, 0.12),
		).toBeCloseTo(0.057851, 5)
		expect(mirr([10, 10], 0.1, 0.12)).toBeNaN()
		expect(mirr([-100, -10], 0.1, 0.12)).toBeNaN()
		expect(mirr([-100, 10], -1, 0.12)).toBeNaN()
		expect(mirr([-100, 10], 0.1, Number.NaN)).toBeNaN()
		expect(mirr([-100, 0, 10], 0.1, 0.12)).toBeGreaterThan(-1)
	})

	it('accepts frozen MIRR cash flows without mutation', () => {
		const cashFlows = Object.freeze([-100, 10, 10, 10])
		const snapshot = [...cashFlows]

		expect(mirr(cashFlows, 0.1, 0.12)).toBeTypeOf('number')
		expect(cashFlows).toEqual(snapshot)
	})

	it('creates an amortization schedule and handles an invalid principal', () => {
		const schedule = amortizationSchedule(0.005, 3, 300)
		expect(schedule).toHaveLength(3)
		expect(schedule[0].period).toBe(1)
		expect(schedule[2].balance).toBeCloseTo(0, 8)
		expect(amortizationSchedule(-1, 12, 1000)).toEqual([])
	})
})
