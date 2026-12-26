import { describe, expect, it } from 'vitest'
import * as financialFns from './index'
import publicApiConformance from '../tests/conformance/v1/public-api.json'

describe('1.0 public API', () => {
	it('preserves the frozen root export surface', () => {
		expect(Object.keys(financialFns).sort()).toEqual(
			[
				'FINANCIAL_MONTH_IN_DAYS',
				'FINANCIAL_YEAR_IN_DAYS',
				'FINANCIAL_YEAR_IN_MONTHS',
				'FINANCIAL_YEAR_IN_WEEKS',
				'FREQUENCIES',
				'FinancialError',
				'Decimal',
				'NATURAL_YEAR_IN_DAYS',
				'amortizationSchedule',
				'isCalendarBusinessDay',
				'isCalendarBusinessDayStrict',
				'addCalendarMonths',
				'addCalendarMonthsStrict',
				'addCalendarYears',
				'addCalendarYearsStrict',
				'addCalendarBusinessDays',
				'addCalendarBusinessDaysStrict',
				'cashFlowsEqual',
				'cashFlowsEqualStrict',
				'cashFlowSignChanges',
				'cashFlowSignChangesStrict',
				'cumulativeCashFlows',
				'cumulativeCashFlowsStrict',
				'discountedCashFlowSummary',
				'discountedCashFlowSummaryStrict',
				'bondAccruedInterest',
				'bondAccruedInterestStrict',
				'bondCleanPrice',
				'bondCleanPriceStrict',
				'bondDirtyPrice',
				'bondDirtyPriceStrict',
				'bondYtm',
				'bondYtmStrict',
				'convexity',
				'db',
				'ddb',
				'dayCountByDate',
				'dayCountByDateTime',
				'effect',
				'fv',
				'fvSchedule',
				'getDaysByFrequency',
				'getLastDateOfMonth',
				'dayCountFraction',
				'dayCountFractionStrict',
				'ipmt',
				'irr',
				'irrStrict',
				'loanBalloonPayment',
				'loanBalloonPaymentStrict',
				'loanRemainingBalance',
				'loanRemainingBalanceStrict',
				'loanTotalInterest',
				'loanTotalInterestStrict',
				'loanTotalPayments',
				'loanTotalPaymentsStrict',
				'macaulayDuration',
				'mirr',
				'modifiedDuration',
				'nper',
				'npv',
				'npvStrict',
				'pmt',
				'ppmt',
				'pv',
				'rate',
				'rateStrict',
				'round',
				'roundStrict',
				'quantizeStrict',
				'formatMoney',
				'formatMoneyStrict',
				'sln',
				'syd',
				'treasuryBillDiscountRate',
				'treasuryBillDiscountRateStrict',
				'treasuryBillInvestmentYield',
				'treasuryBillInvestmentYieldStrict',
				'treasuryBillMoneyMarketYield',
				'treasuryBillMoneyMarketYieldStrict',
				'vdb',
				'xirr',
				'xirrStrict',
				'xnpv',
				'xnpvStrict',
			].sort(),
		)
	})

	it('accepts readonly cash flows and dates without mutating caller data', () => {
		const cashFlow = Object.freeze([-100, 110]) as readonly number[]
		const dates = Object.freeze([
			new Date('2024-01-01T00:00:00.000Z'),
			new Date('2025-01-01T00:00:00.000Z'),
		]) as readonly Date[]
		const originalDates = dates.map(date => date.getTime())

		expect(financialFns.npv(cashFlow, 0.1)).toBeTypeOf('number')
		expect(financialFns.xnpv(cashFlow, dates, 0.1)).toBeTypeOf('number')
		expect(financialFns.irr(cashFlow)).toBeTypeOf('number')
		expect(financialFns.xirr(cashFlow, dates)).toBeTypeOf('number')
		expect(financialFns.fvSchedule(100, Object.freeze([0.1, 0.2]))).toBeTypeOf(
			'number',
		)
		expect(cashFlow).toEqual([-100, 110])
		expect(dates.map(date => date.getTime())).toEqual(originalDates)
	})

	it('preserves the legacy, strict and solver contract boundaries', () => {
		expect(financialFns.irr([])).toBeNaN()
		expect(financialFns.xirr([-1, 2], <any>[])).toBeNaN()
		expect(financialFns.rate(0, -200, 8000)).toBeNaN()

		expect(() => financialFns.irrStrict([])).toThrowError(
			financialFns.FinancialError,
		)
		expect(() =>
			financialFns.xirrStrict(
				[-1, 2],
				[new Date('2024-01-01'), new Date('2024-01-01')],
			),
		).toThrowError(financialFns.FinancialError)
		expect(() => financialFns.rateStrict(0, -200, 8000)).toThrowError(
			financialFns.FinancialError,
		)

		const irrResult = financialFns.irrStrict([-112, 44.05, 41.81, 39.57])
		expect(irrResult.status).toBe('converged')
		expect(irrResult.converged).toBe(true)
	})

	it('matches public NPV, XNPV and annuity conformance vectors', () => {
		const vector = publicApiConformance.vectors
		expect(
			financialFns.npv(
				vector['npv-period-zero'].cashFlows,
				vector['npv-period-zero'].rate,
				{ convention: 'period-zero' },
			),
		).toBeCloseTo(vector['npv-period-zero'].expected, 12)
		expect(
			financialFns.npv(
				vector['npv-period-one'].cashFlows,
				vector['npv-period-one'].rate,
				{ convention: 'period-one' },
			),
		).toBeCloseTo(vector['npv-period-one'].expected, 12)

		const xnpvVector = vector['xnpv-actual-365']
		expect(
			financialFns.xnpv(
				xnpvVector.cashFlows,
				xnpvVector.dates.map(date => new Date(`${date}T00:00:00Z`)),
				xnpvVector.rate,
			),
		).toBeCloseTo(xnpvVector.expected, 12)

		const annuity = vector['annuity-zero-rate']
		expect(
			financialFns.pmt(annuity.rate, annuity.periods, annuity.pv),
		).toBeCloseTo(annuity.expectedPayment)
		expect(
			financialFns.pv(annuity.rate, annuity.periods, annuity.pmt),
		).toBeCloseTo(annuity.expectedPresentValue)
	})
})
