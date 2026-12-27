import { describe, expect, it } from 'vitest'
import * as fc from 'fast-check'
import cashFlowVectors from '../../tests/conformance/v1/cash-flows.json'
import { FinancialError } from '../core/errors'
import {
	cashFlowsEqual,
	cashFlowsEqualStrict,
	cashFlowSignChanges,
	cashFlowSignChangesStrict,
	cumulativeCashFlows,
	cumulativeCashFlowsStrict,
	discountedCashFlowSummary,
	discountedCashFlowSummaryStrict,
} from './cashFlows'

describe('cash-flow helpers', () => {
	it('preserves deterministic public cash-flow invariants', () => {
		fc.assert(
			fc.property(
				fc.array(fc.integer({ min: -10_000, max: 10_000 }), {
					minLength: 1,
					maxLength: 12,
				}),
				cashFlow => {
					expect(cashFlowsEqual(cashFlow, cashFlow)).toBe(true)

					const cumulative = cumulativeCashFlows(cashFlow)
					expect(cumulative).toHaveLength(cashFlow.length)
					expect(cumulative[cumulative.length - 1]).toBe(
						cashFlow.reduce((total, value) => total + value, 0),
					)

					const changes = cashFlowSignChanges(cashFlow)
					expect(changes).toBeGreaterThanOrEqual(0)
					expect(changes).toBeLessThanOrEqual(cashFlow.length - 1)
				},
			),
			{ seed: 0x5f3759df, numRuns: 200 },
		)
	})

	it('matches independent equality, sign-change and cumulative vectors', () => {
		const vector = cashFlowVectors.vectors[0]
		expect(cashFlowsEqual(vector.left, vector.right, vector.tolerance)).toBe(
			vector.equal,
		)
		expect(cashFlowSignChanges(vector.cashFlow)).toBe(vector.signChanges)
		expect(cumulativeCashFlows(vector.cashFlow)).toEqual(vector.cumulative)
	})

	it('supports strict equality and named tolerance behavior', () => {
		expect(cashFlowsEqualStrict([-100, 110], [-100, 110])).toBe(true)
		expect(
			cashFlowsEqual([-100, 110], [-100.0000000005, 110.0000000005], {
				absolute: '1e-9',
				relative: '1e-12',
			}),
		).toBe(true)
		expect(
			cashFlowsEqual([-100], [-101], { absolute: '0', relative: '0' }),
		).toBe(false)
		expect(
			cashFlowsEqual([-101], [-100], { absolute: '2', relative: '0' }),
		).toBe(true)
		expect(() => cashFlowsEqualStrict([-100], [-100, 1])).toThrowError(
			FinancialError,
		)
		expect(cashFlowsEqual([], [])).toBe(false)
		expect(() =>
			cashFlowsEqualStrict([-100], [-100], { relative: '-1' }),
		).toThrowError(FinancialError)
		expect(() =>
			cashFlowsEqualStrict([-100], [-100], { absolute: 'NaN' }),
		).toThrowError(FinancialError)
	})

	it('counts consecutive non-zero sign transitions deterministically', () => {
		expect(cashFlowSignChanges([-100, 0, 50, 20, -10, -5, 100])).toBe(3)
		expect(cashFlowSignChanges([0, 0, 0])).toBe(0)
		expect(cashFlowSignChangesStrict([-1, 2])).toBe(1)
		expect(cashFlowSignChanges([])).toBeNaN()
		expect(cashFlowSignChanges([Number.NaN])).toBeNaN()
	})

	it('creates frozen cumulative arrays and rejects invalid inputs', () => {
		const input = Object.freeze([-100, 10, 20])
		const snapshot = [...input]
		const result = cumulativeCashFlows(input)
		expect(result).toEqual([-100, -90, -70])
		expect(Object.isFrozen(result)).toBe(true)
		expect(input).toEqual(snapshot)
		expect(cumulativeCashFlowsStrict(input)).toEqual([-100, -90, -70])
		expect(cumulativeCashFlows([])).toEqual([])
		expect(cumulativeCashFlows([1e308, 1e308])).toEqual([])
		expect(() => cumulativeCashFlowsStrict([])).toThrowError(FinancialError)
		expect(() => cumulativeCashFlowsStrict([1e308, 1e308])).toThrowError(
			FinancialError,
		)
		expect(() => cumulativeCashFlowsStrict([Number.NaN])).toThrowError(
			FinancialError,
		)
	})

	it('builds periodic and dated discounted summaries', () => {
		const periodic = discountedCashFlowSummary([-100, 60, 60], 0.1, {
			convention: 'period-zero',
		})
		expect(periodic.inflows).toBe(120)
		expect(periodic.outflows).toBe(-100)
		expect(periodic.discountedInflows).toBeCloseTo(104.132231405, 8)
		expect(periodic.discountedOutflows).toBe(-100)
		expect(periodic.netPresentValue).toBeCloseTo(4.132231405, 8)

		const periodOne = discountedCashFlowSummaryStrict([-100, 60, 60], 0.1, {
			convention: 'period-one',
		})
		expect(periodOne.discountedOutflows).toBeCloseTo(-90.9090909091, 8)
		expect(periodOne.netPresentValue).toBeCloseTo(3.756574004507889, 8)

		const dates = [
			new Date('2024-01-01T00:00:00Z'),
			new Date('2024-07-01T00:00:00Z'),
			new Date('2025-01-01T00:00:00Z'),
		]
		const dated = discountedCashFlowSummaryStrict([-100, 60, 60], 0.1, {
			dates,
			dayCountConvention: 'actual/365-fixed',
		})
		expect(dated.netPresentValue).toBeTypeOf('number')
		expect(dated.discountedInflows).toBeGreaterThan(0)
		expect(dated.discountedOutflows).toBe(-100)
		expect(Object.isFrozen(dated)).toBe(true)

		const zeroAndMixed = discountedCashFlowSummary([100, 0, -60], 0.1, {
			convention: 'period-zero',
		})
		expect(zeroAndMixed.inflows).toBe(100)
		expect(zeroAndMixed.outflows).toBe(-60)

		const datedMixed = discountedCashFlowSummaryStrict([0, 60, -60], 0.1, {
			dates: [
				new Date('2024-01-01T00:00:00Z'),
				new Date('2024-07-01T00:00:00Z'),
				new Date('2025-01-01T00:00:00Z'),
			],
		})
		expect(datedMixed.discountedInflows).toBeGreaterThan(0)
		expect(datedMixed.discountedOutflows).toBeLessThan(0)
	})

	it('preserves legacy and strict summary error boundaries', () => {
		expect(discountedCashFlowSummary([], 0.1)).toEqual({
			inflows: NaN,
			outflows: NaN,
			discountedInflows: NaN,
			discountedOutflows: NaN,
			netPresentValue: NaN,
		})
		expect(() => discountedCashFlowSummaryStrict([], 0.1)).toThrowError(
			FinancialError,
		)
		expect(() => discountedCashFlowSummaryStrict([-100, 100], -1)).toThrowError(
			FinancialError,
		)
		expect(() =>
			discountedCashFlowSummaryStrict([-100, 100], 0.1, {
				dates: [new Date('2024-01-01T00:00:00Z')],
			}),
		).toThrowError(FinancialError)
		expect(() =>
			discountedCashFlowSummaryStrict([-100, 100], 0.1, {
				convention: <any>'unsupported',
			}),
		).toThrowError(FinancialError)
		expect(cashFlowSignChanges([Number.NaN])).toBeNaN()
	})
})
