import { describe, expect, it } from 'vitest'
import treasuryBillVectors from '../../tests/conformance/v1/treasury-bills.json'
import { FinancialError } from '../core/errors'
import {
	treasuryBillDiscountRate,
	treasuryBillDiscountRateStrict,
	treasuryBillInvestmentYield,
	treasuryBillInvestmentYieldStrict,
	treasuryBillMoneyMarketYield,
	treasuryBillMoneyMarketYieldStrict,
} from './treasuryBills'

describe('Treasury-bill and money-market conformance', () => {
	it('matches independent 360 and 365 basis vectors', () => {
		const vector = treasuryBillVectors.vectors[0]
		const settlement = new Date(`${vector.settlement}T00:00:00Z`)
		const maturity = new Date(`${vector.maturity}T00:00:00Z`)

		expect(
			treasuryBillDiscountRate(settlement, maturity, 98, {
				yearBasis: 360,
			}),
		).toBeCloseTo(vector.discount360, 12)
		expect(
			treasuryBillDiscountRate(settlement, maturity, 98, {
				yearBasis: 365,
			}),
		).toBeCloseTo(vector.discount365, 12)
		expect(
			treasuryBillInvestmentYield(settlement, maturity, 98, {
				yearBasis: 360,
			}),
		).toBeCloseTo(vector.investment360, 12)
		expect(
			treasuryBillInvestmentYield(settlement, maturity, 98, {
				yearBasis: 365,
			}),
		).toBeCloseTo(vector.investment365, 12)
		expect(
			treasuryBillMoneyMarketYield(settlement, maturity, 98, {
				yearBasis: 365,
			}),
		).toBeCloseTo(vector.moneyMarket360, 12)
	})

	it('supports strict variants and custom redemption scales', () => {
		const settlement = new Date('2024-01-01T00:00:00Z')
		const maturity = new Date('2024-04-01T00:00:00Z')
		const options = { yearBasis: 360 as const, redemptionValue: 1000 }

		expect(
			treasuryBillDiscountRateStrict(settlement, maturity, 980, options),
		).toBeCloseTo(0.07912087912087912, 12)
		expect(
			treasuryBillInvestmentYieldStrict(settlement, maturity, 980, options),
		).toBeCloseTo(0.08073559093967256, 12)
		expect(
			treasuryBillMoneyMarketYieldStrict(settlement, maturity, 980, options),
		).toBeCloseTo(0.08073559093967256, 12)
	})

	it('preserves legacy NaN and strict FinancialError behavior', () => {
		const settlement = new Date('2024-01-01T00:00:00Z')
		const maturity = new Date('2024-04-01T00:00:00Z')

		expect(
			treasuryBillDiscountRate(settlement, maturity, 98, {
				yearBasis: <any>364,
			}),
		).toBeNaN()
		expect(
			treasuryBillInvestmentYield(settlement, maturity, 0, {
				yearBasis: 360,
			}),
		).toBeNaN()
		expect(
			treasuryBillMoneyMarketYield(settlement, maturity, Number.NaN, {
				yearBasis: 365,
			}),
		).toBeNaN()
		expect(
			treasuryBillDiscountRate(settlement, settlement, 98, {
				yearBasis: 360,
			}),
		).toBeNaN()
		expect(
			treasuryBillDiscountRate(new Date('invalid'), maturity, 98, {
				yearBasis: 360,
			}),
		).toBeNaN()

		expect(() =>
			treasuryBillDiscountRateStrict(settlement, maturity, 98, {
				yearBasis: <any>364,
			}),
		).toThrowError(FinancialError)
		expect(() =>
			treasuryBillInvestmentYieldStrict(settlement, maturity, -1, {
				yearBasis: 360,
			}),
		).toThrowError(FinancialError)
		expect(() =>
			treasuryBillMoneyMarketYieldStrict(settlement, maturity, 98, {
				yearBasis: 360,
				redemptionValue: 0,
			}),
		).toThrowError(FinancialError)
		expect(() =>
			treasuryBillDiscountRateStrict(settlement, settlement, 98, {
				yearBasis: 360,
			}),
		).toThrowError(FinancialError)
		expect(() =>
			treasuryBillDiscountRateStrict(settlement, maturity, 'NaN', {
				yearBasis: 360,
			}),
		).toThrowError(FinancialError)
		expect(() =>
			treasuryBillDiscountRateStrict(settlement, maturity, 98, {
				yearBasis: 360,
				redemptionValue: 'Infinity',
			}),
		).toThrowError(FinancialError)
	})

	it('does not mutate caller-owned dates', () => {
		const settlement = Object.freeze(new Date('2024-01-01T00:00:00Z'))
		const maturity = Object.freeze(new Date('2024-04-01T00:00:00Z'))
		const settlementTime = settlement.getTime()
		const maturityTime = maturity.getTime()

		expect(
			treasuryBillInvestmentYield(settlement, maturity, 98, {
				yearBasis: 365,
			}),
		).toBeGreaterThan(0)
		expect(settlement.getTime()).toBe(settlementTime)
		expect(maturity.getTime()).toBe(maturityTime)
	})
})
