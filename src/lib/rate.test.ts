import { describe, expect, it } from 'vitest'
import { rate, rateStrict } from './rate'
import { FinancialError } from '../core/errors'

describe('rate', () => {
	it('exposes a strict solver result', () => {
		const result = rateStrict(48, -200, 8000)
		expect(result.converged).toBe(true)
		expect(result.status).toBe('converged')
	})
	it('throws structured errors for invalid strict inputs', () => {
		expect(rate(0, -200, 8000)).toBeNaN()
		expect(rate(48, -200, 8000, 10000)).toBeNaN()
		expect(() => rateStrict(0, -200, 8000)).toThrowError(FinancialError)
		expect(() => rateStrict(48.5, -200, 8000)).toThrowError(FinancialError)
		expect(() => rateStrict(48, -200, 8000, Infinity)).toThrowError(
			FinancialError,
		)
		expect(() => rateStrict(48, 200, 8000)).toThrowError(FinancialError)
		expect(() => rateStrict(48, -200, 8000, 0, 2)).toThrowError(FinancialError)
		expect(() => rateStrict(48, -200, 8000, 0, 0, -1)).toThrowError(
			FinancialError,
		)
	})
	it('Should be NaN "Periods must be a number greater or equal than 1"', () => {
		expect(rate(0 * 12, -200, 8000)).toBe(NaN)
	})
	it('Should be NaN "For payment and present value, at least one of these must be negative and the other positive."', () => {
		expect(rate(4 * 12, 200, 8000)).toBe(NaN)
	})
	it('Should be NaN "For payment and present value, at least one of these must be negative and the other positive."', () => {
		expect(rate(4 * 12, -200, -8000)).toBe(NaN)
	})
	it('Finds the rate independently of a finite initial guess', () => {
		expect(rate(4 * 12, -200, 8000, 0, 0, 200)).toBeCloseTo(0.00770147248820137)
	})
	it('Should be close to 0.00770147248820137 (Excel) - Monthly rate', () => {
		expect(rate(4 * 12, -200, 8000)).toBeCloseTo(0.00770147248820137)
	})
	it('Should be close to 0.00770147248819591 (Excel) - Monthly rate with guess 0', () => {
		expect(rate(4 * 12, -200, 8000, 0, 0, 0)).toBeCloseTo(0.00770147248819591)
	})
	it('Should be close to 0.0924176698584164 (Excel) - Annual rate', () => {
		expect(rate(4 * 12, -200, 8000) * 12).toBeCloseTo(0.0924176698584164)
	})
	it('Should be close to 0.0924176698583509 (Excel) - Monthly rate with guess 0', () => {
		expect(rate(4 * 12, -200, 8000, 0, 0, 0) * 12).toBeCloseTo(
			0.0924176698583509,
		)
	})
	it('Should be close to 0.0015215494055775700 (Excel) - Monthly rate with guess 0', () => {
		expect(rate(276, -1991, 446386, 3135, 1, 0.05)).toBeCloseTo(
			0.00152154940557757,
		)
	})
})
