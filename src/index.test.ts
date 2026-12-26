import { describe, expect, it } from 'vitest'
import * as financialFns from './index'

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
				'sln',
				'syd',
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
})
