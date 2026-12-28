import { describe, expect, it } from 'vitest'
import bondVectors from '../../tests/conformance/v1/bonds.json'
import { FinancialError } from '../core/errors'
import {
	bondAccruedInterest,
	bondAccruedInterestStrict,
	bondCleanPrice,
	bondCleanPriceStrict,
	bondDirtyPrice,
	bondDirtyPriceStrict,
	bondYtm,
	bondYtmStrict,
} from './bonds'

describe('bond fixed-income conformance', () => {
	it('matches the independent semiannual bond vector', () => {
		const vector = bondVectors.vectors[0]
		const settlement = new Date(`${vector.settlement}T00:00:00Z`)
		const maturity = new Date(`${vector.maturity}T00:00:00Z`)

		expect(
			bondAccruedInterest(
				settlement,
				maturity,
				vector.couponRate,
				vector.couponFrequency,
				{ dayCountConvention: 'actual/365-fixed' },
			),
		).toBeCloseTo(vector.accruedInterest, 12)
		expect(
			bondDirtyPrice(
				settlement,
				maturity,
				vector.couponRate,
				vector.couponFrequency,
				vector.yieldRate,
				{
					dayCountConvention: 'actual/365-fixed',
					yieldConvention: 'nominal',
					redemptionValue: 100,
				},
			),
		).toBeCloseTo(vector.dirtyPrice, 8)
		expect(
			bondCleanPrice(
				settlement,
				maturity,
				vector.couponRate,
				vector.couponFrequency,
				vector.yieldRate,
				{ dayCountConvention: 'actual/365-fixed' },
			),
		).toBeCloseTo(vector.cleanPrice, 8)

		const ytm = bondYtmStrict(
			settlement,
			maturity,
			vector.couponRate,
			vector.couponFrequency,
			vector.dirtyPrice,
			{
				dayCountConvention: 'actual/365-fixed',
				yieldConvention: 'nominal',
				redemptionValue: 100,
			},
			{
				initialGuess: 0.08,
				tolerance: { absolute: '1e-10', relative: '1e-10' },
			},
		)
		expect(ytm.converged).toBe(true)
		expect(ytm.root).not.toBeNull()
		expect(ytm.root as number).toBeCloseTo(vector.yieldRate, 8)
		expect(
			bondYtm(
				settlement,
				maturity,
				vector.couponRate,
				vector.couponFrequency,
				vector.dirtyPrice,
				{ yieldConvention: 'nominal', redemptionValue: 100 },
			),
		).toBeCloseTo(vector.yieldRate, 8)
	})

	it('uses named conventions and supports strict/legacy error boundaries', () => {
		const settlement = new Date('2024-01-01T00:00:00Z')
		const maturity = new Date('2026-01-01T00:00:00Z')

		expect(
			bondDirtyPriceStrict(settlement, maturity, 0.05, 2, 0.08, {
				yieldConvention: 'periodic',
			}),
		).toBeGreaterThan(0)
		expect(bondAccruedInterest(settlement, maturity, 0.05, 2)).toBe(0)
		expect(bondCleanPrice(settlement, maturity, 0.05, 2, 0.08)).toBeGreaterThan(
			0,
		)
		expect(
			bondDirtyPrice(new Date('invalid'), maturity, 0.05, 2, 0.08),
		).toBeNaN()
		expect(() =>
			bondAccruedInterestStrict(settlement, maturity, 0.05, 3),
		).toThrowError(FinancialError)
		expect(() =>
			bondCleanPriceStrict(settlement, maturity, -0.01, 2, 0.08),
		).toThrowError(FinancialError)
		expect(() => bondYtmStrict(settlement, maturity, 0.05, 2, 0)).toThrowError(
			FinancialError,
		)
		expect(() =>
			bondDirtyPriceStrict(settlement, new Date('2023-01-01'), 0.05, 2, 0.08),
		).toThrowError(FinancialError)
	})

	it('does not mutate caller-owned dates', () => {
		const settlement = Object.freeze(new Date('2024-01-01T00:00:00Z'))
		const maturity = Object.freeze(new Date('2026-01-01T00:00:00Z'))
		const settlementTime = settlement.getTime()
		const maturityTime = maturity.getTime()

		expect(bondDirtyPrice(settlement, maturity, 0.05, 2, 0.08)).toBeTypeOf(
			'number',
		)
		expect(settlement.getTime()).toBe(settlementTime)
		expect(maturity.getTime()).toBe(maturityTime)
	})

	it('supports midpoint accrual, maturity, end-of-month and periodic yields', () => {
		const maturity = new Date('2026-01-31T00:00:00Z')
		expect(
			bondAccruedInterest(new Date('2024-04-30T00:00:00Z'), maturity, 0.05, 2, {
				dayCountConvention: '30/360-us',
				endOfMonth: true,
			}),
		).toBeGreaterThanOrEqual(0)
		expect(
			bondDirtyPrice(
				new Date('2024-04-30T00:00:00Z'),
				maturity,
				0.05,
				2,
				0.04,
				{ yieldConvention: 'periodic', endOfMonth: true },
			),
		).toBeGreaterThan(0)
		expect(bondAccruedInterest(maturity, maturity, 0.05, 2)).toBe(0)
		expect(bondDirtyPrice(maturity, maturity, 0.05, 2, 0.08)).toBeGreaterThan(0)
	})

	it('rejects invalid strict bond options', () => {
		const settlement = new Date('2024-01-01T00:00:00Z')
		const maturity = new Date('2026-01-01T00:00:00Z')
		expect(() =>
			bondAccruedInterestStrict(settlement, maturity, 0.05, 2, {
				endOfMonth: <any>'yes',
			}),
		).toThrowError(FinancialError)
		expect(() =>
			bondDirtyPriceStrict(settlement, maturity, 0.05, 2, 0.08, {
				yieldConvention: <any>'unsupported',
			}),
		).toThrowError(FinancialError)
		expect(() =>
			bondAccruedInterestStrict(settlement, maturity, 0.05, 2, {
				redemptionValue: 0,
			}),
		).toThrowError(FinancialError)
		expect(() =>
			bondAccruedInterestStrict(settlement, maturity, 0.05, 2, {
				redemptionValue: 100,
				priceScale: 0,
			}),
		).toThrowError(FinancialError)
		expect(() =>
			bondDirtyPriceStrict(settlement, maturity, 0.05, 2, -1),
		).toThrowError(FinancialError)
		expect(() =>
			bondDirtyPriceStrict(settlement, maturity, <any>'NaN', 2, 0.08),
		).toThrowError(FinancialError)
		expect(() =>
			bondDirtyPriceStrict(settlement, maturity, 0.05, 2, 0.08, {
				dayCountConvention: <any>'unsupported',
			}),
		).toThrowError(FinancialError)
		expect(bondYtm(settlement, maturity, 0.05, 2, Number.NaN)).toBeNaN()
		expect(bondYtm(settlement, maturity, 0.05, 2, 100_000)).toBeNaN()
		expect(bondCleanPrice(settlement, maturity, 0.05, 2, Number.NaN)).toBeNaN()
		expect(
			bondAccruedInterest(new Date('invalid'), maturity, 0.05, 2),
		).toBeNaN()
	})
})
