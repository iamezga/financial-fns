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
				'ipmt',
				'irr',
				'irrStrict',
				'macaulayDuration',
				'mirr',
				'modifiedDuration',
				'nper',
				'npv',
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
			].sort(),
		)
	})
})
