import { describe, expect, it } from 'vitest'
import fixedIncome from '../../tests/conformance/v1/fixed-income.json'
import { convexity, macaulayDuration, modifiedDuration } from './duration'

describe('duration and fixed-income conformance', () => {
	it('matches the v1 fixed-income vector', () => {
		const vector = fixedIncome.vectors[0]
		expect(
			macaulayDuration(vector.cashFlows, vector.yieldRate, vector.frequency),
		).toBeCloseTo(vector.macaulayDuration, 4)
		expect(
			modifiedDuration(vector.cashFlows, vector.yieldRate, vector.frequency),
		).toBeCloseTo(vector.modifiedDuration, 4)
		expect(
			convexity(vector.cashFlows, vector.yieldRate, vector.frequency),
		).toBeCloseTo(vector.convexity, 3)
	})

	it('supports frequency and rejects invalid duration inputs', () => {
		expect(macaulayDuration([5, 105], 0.06, 2)).toBeGreaterThan(0)
		expect(modifiedDuration([5, 105], 0.06, 2)).toBeGreaterThan(0)
		expect(convexity([5, 105], 0.06, 2)).toBeGreaterThan(0)
		expect(macaulayDuration([], 0.05)).toBeNaN()
		expect(modifiedDuration([5], -1)).toBeNaN()
		expect(convexity([5], 0.05, 0)).toBeNaN()
		expect(macaulayDuration([0, 0], 0.05)).toBeNaN()
		expect(modifiedDuration([0, 0], 0.05)).toBeNaN()
		expect(convexity([0, 0], 0.05)).toBeNaN()
	})

	it('accepts frozen cash-flow arrays without mutation', () => {
		const cashFlows = Object.freeze([5, 5, 105])
		const snapshot = [...cashFlows]

		expect(macaulayDuration(cashFlows, 0.05)).toBeGreaterThan(0)
		expect(modifiedDuration(cashFlows, 0.05)).toBeGreaterThan(0)
		expect(convexity(cashFlows, 0.05)).toBeGreaterThan(0)
		expect(cashFlows).toEqual(snapshot)
	})
})
