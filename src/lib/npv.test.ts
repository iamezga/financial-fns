import { describe, expect, it } from 'vitest'
import { irr } from './irr'
import { npv, npvStrict } from './npv'
import { FinancialError } from '../core/errors'

describe('npv', () => {
	it('supports explicit period conventions without changing the 1.x default', () => {
		const cashFlow = [-100, 50, 50]
		expect(npv(cashFlow, 0.1)).toBe(npvStrict(cashFlow, 0.1))
		expect(npv(cashFlow, 0.1, { convention: 'period-zero' })).toBe(
			npvStrict(cashFlow, 0.1, { convention: 'period-zero' }),
		)
		expect(npv(cashFlow, 0.1, { convention: 'period-one' })).toBe(
			npvStrict(cashFlow, 0.1, { convention: 'period-one' }),
		)
		expect(npv(cashFlow, 0.1, { convention: 'period-one' })).toBeCloseTo(
			-100 / 1.1 + 50 / 1.1 ** 2 + 50 / 1.1 ** 3,
			12,
		)
	})
	it('throws structured strict errors for invalid NPV domains', () => {
		expect(() => npvStrict([], 0.1)).toThrowError(FinancialError)
		expect(() => npvStrict([-1, 2], -1)).toThrowError(FinancialError)
		expect(() =>
			npvStrict([-1, 2], 0.1, <any>{ convention: 'unsupported' }),
		).toThrowError(FinancialError)
		expect(() =>
			npvStrict([1e308, 1e308], 0, { convention: 'period-zero' }),
		).toThrowError(FinancialError)
		expect(() =>
			npvStrict([1e308, 1e308], 0, { convention: 'period-one' }),
		).toThrowError(FinancialError)
	})
	it('uses the shared finite-domain policy', () => {
		expect(npv([-1, 2], -1)).toBeNaN()
		expect(npv([-1, 2], Infinity)).toBeNaN()
		expect(npv([-1, Infinity], 0.1)).toBeNaN()
		expect(npv([], 0.1)).toBeNaN()
	})
	it('accepts frozen cash flows without mutation', () => {
		const cashFlow = Object.freeze([-100, 110])
		const snapshot = [...cashFlow]

		expect(npv(cashFlow, 0.1)).toBeTypeOf('number')
		expect(cashFlow).toEqual(snapshot)
	})
	it('returns NaN for invalid domain values', () => {
		expect(npv([], 0.1)).toBeNaN()
		expect(npv([-1, Infinity], 0.1)).toBeNaN()
		expect(npv([-1, 2], -1)).toBeNaN()
		expect(npv([-1, 2], Infinity)).toBeNaN()
	})
	it('Must be close to -7.67 (excel)', () => {
		expect(npv([-112, 44.05, 41.81, 39.57], 0.1)).toBeCloseTo(-7.67)
	})
	it('Must be 0 if the rate is equal to the IRR', () => {
		expect(
			npv([-112, 44.05, 41.81, 39.57], irr([-112, 44.05, 41.81, 39.57])),
		).toBeCloseTo(0)
	})
	it('Must be close to 808.41 (excel)', () => {
		expect(
			npv([
				-1333.11, 178.46, 178.46, 178.46, 178.46, 178.46, 178.46, 178.46,
				178.46, 178.46, 178.46, 178.46, 178.46,
			]),
		).toBeCloseTo(808.41, 5)
	})
	it('Must be 0 if the rate is equal to the IRR', () => {
		expect(
			npv(
				[
					-1333.11, 178.46, 178.46, 178.46, 178.46, 178.46, 178.46, 178.46,
					178.46, 178.46, 178.46, 178.46, 178.46,
				],
				irr([
					-1333.11, 178.46, 178.46, 178.46, 178.46, 178.46, 178.46, 178.46,
					178.46, 178.46, 178.46, 178.46, 178.46,
				]),
			),
		).toBeCloseTo(0)
	})
	it('Must be close to 47.39 (excel)', () => {
		expect(npv([-420.94, 164.01, 156.11, 148.21])).toBeCloseTo(47.39, 5)
	})
	it('Must be 0 if the rate is equal to the IRR', () => {
		expect(
			npv(
				[-420.94, 164.01, 156.11, 148.21],
				irr([-420.94, 164.01, 156.11, 148.21]),
			),
		).toBeCloseTo(0)
	})
	it('Must be close to -98.24 (excel)', () => {
		expect(npv([-375, 200, 0, 160, -37], 0.1)).toBeCloseTo(-98.24)
	})
	it('Must be 0 if the rate is equal to the IRR', () => {
		expect(
			npv([-375, 200, 0, 160, -37], irr([-375, 200, 0, 160, -37])),
		).toBeCloseTo(0)
	})
	it('Must be close to 1307.29 (excel)', () => {
		expect(npv([-10000, 3000, 4200, 6800], 0.1)).toBeCloseTo(1307.29)
	})
	it('Must be 0 if the rate is equal to the IRR', () => {
		expect(
			npv([-10000, 3000, 4200, 6800], irr([-10000, 3000, 4200, 6800])),
		).toBeCloseTo(0)
	})
	it('Must be close to 1922.06 (excel)', () => {
		expect(npv([-40000, 8000, 9200, 10000, 12000, 14500], 0.08)).toBeCloseTo(
			1922.06,
		)
	})
	it('Must be 0 if the rate is equal to the IRR', () => {
		expect(
			npv(
				[-40000, 8000, 9200, 10000, 12000, 14500],
				irr([-40000, 8000, 9200, 10000, 12000, 14500], 0.08),
			),
		).toBeCloseTo(0)
	})
	it('Must be close to -3749.47 (excel)', () => {
		expect(
			npv([-40000, 8000, 9200, 10000, 12000, 14500, -9000], 0.08),
		).toBeCloseTo(-3749.47)
	})
	it('Must be 0 if the rate is equal to the IRR', () => {
		expect(
			npv(
				[-40000, 8000, 9200, 10000, 12000, 14500, -9000],
				irr([-40000, 8000, 9200, 10000, 12000, 14500, -9000], 0.08),
			),
		).toBeCloseTo(0)
	})
})
