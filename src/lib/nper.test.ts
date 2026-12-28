import { describe, expect, it } from 'vitest'
import { nper } from './nper'

describe('nper', () => {
	it('Should be NaN - "Payment cannot be 0"', () => {
		expect(nper(0, 0, -25000)).toBe(NaN)
	})
	it('Should be NaN - "Cannot Calculate NPER"', () => {
		expect(nper(0.1, 0.1, -1500)).toBe(NaN)
	})
	it('Should return 50 periods with rate as 0 (Excel)', () => {
		expect(nper(0, 500, -25000)).toEqual(50)
	})
	it('Should return 59.6738657 periods (Excel) - At the beginning of the period', () => {
		expect(nper(0.12 / 12, -100, -1000, 10000, 1)).toBeCloseTo(59.6738657)
	})
	it('Should return 60.0821229 periods (Excel) - At the end of the period', () => {
		expect(nper(0.12 / 12, -100, -1000, 10000)).toBeCloseTo(60.0821229)
	})
	it('Should return -9.57859404 periods (Excel) - without future value', () => {
		expect(nper(0.12 / 12, -100, -1000)).toBeCloseTo(-9.57859404)
	})
	it('Should return 18.51139027 periods (Excel) - without future value', () => {
		expect(nper(0.018, -230, 0, 5000)).toBeCloseTo(18.51139027)
	})
	it('Should return 252.8068518 periods (Excel) - without future value', () => {
		expect(nper(0.065 / 12, -2000, 275000)).toBeCloseTo(252.8068518)
	})
	it('returns NaN for invalid finite and timing domains', () => {
		expect(nper(-1, -100, -1000)).toBeNaN()
		expect(nper(Infinity, -100, -1000)).toBeNaN()
		expect(nper(0.1, Infinity, -1000)).toBeNaN()
		expect(nper(0.1, -100, NaN)).toBeNaN()
		expect(nper(0.1, -100, -1000, NaN)).toBeNaN()
		expect(nper(0.1, -100, -1000, 10000, 2)).toBeNaN()
	})
})
