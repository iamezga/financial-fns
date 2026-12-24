import { describe, expect, it } from 'vitest'
import { irr, irrStrict } from './irr'
import { FinancialError } from '../core/errors'

describe('IRR', () => {
	it('exposes a strict solver result', () => {
		const result = irrStrict([-112, 44.05, 41.81, 39.57])
		expect(result.converged).toBe(true)
		expect(result.root).not.toBeNull()
		expect(result.status).toBe('converged')
	})
	it('throws structured errors for invalid strict inputs', () => {
		expect(() => irrStrict([])).toThrowError(FinancialError)
		expect(() => irrStrict([-1])).toThrowError(FinancialError)
		expect(() => irrStrict([-1, -2])).toThrowError(FinancialError)
		expect(() => irrStrict([-1, 2], -1)).toThrowError(FinancialError)
	})
	it('Should be NaN - "There must be at least two values (1 negative and 1 positive number)."', () => {
		expect(irr([-112])).toBe(NaN)
	})
	it('Should be NaN - "The first value must be a negative number."', () => {
		expect(irr([112, 44.05, 41.81, 39.57])).toBe(NaN)
	})
	it('Should be NaN - "At least one transaction must be a positive number."', () => {
		expect(irr([-112, -44.05, -41.81, -39.57])).toBe(NaN)
	})
	it('Finds a root for a larger initial investment', () => {
		expect(irr([-1120, 44.05, 41.81, 39.57])).toBeCloseTo(-0.6191192, 5)
	})
	it('Must be NaN', () => {
		expect(irr([-112, 44.05, 41.81, -39000.57])).toEqual(NaN)
	})
	it('Must be close to 0.0599562 (excel)', () => {
		expect(irr([-112, 44.05, 41.81, 39.57])).toBeCloseTo(0.0599562, 5)
	})
	it('Must be close to 0.0599562 (excel) - adding guess=0.5', () => {
		expect(irr([-112, 44.05, 41.81, 39.57], 0.5)).toBeCloseTo(0.0599562, 5)
	})
	it('Must be close to 0.0817018 (excel)', () => {
		expect(
			irr([
				-1333.11, 178.46, 178.46, 178.46, 178.46, 178.46, 178.46, 178.46,
				178.46, 178.46, 178.46, 178.46, 178.46,
			]),
		).toBeCloseTo(0.0817018, 5)
	})
	it('Must be close to 0.0562908 (excel)', () => {
		expect(irr([-420.94, 164.01, 156.11, 148.21])).toBeCloseTo(0.0562908, 5)
	})
	it('Must be close to -0.0854988 (excel)', () => {
		expect(irr([-375, 200, 0, 160, -37])).toBeCloseTo(-0.0854988, 5)
	})
})
