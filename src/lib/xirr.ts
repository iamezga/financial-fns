import { Decimal } from '../core/decimal'
import { FinancialError } from '../core/errors'
import { findRoots, FunctionOptions, SolverResult } from '../core/solvers'
import {
	assertAscendingDates,
	assertCashFlow,
	assertFiniteNumber,
} from '../core/validation'
import { CashFlow } from '../types'
import { NATURAL_YEAR_IN_DAYS } from './constants'
import { dayCountByDate } from './dayCountByDate'

/**
 * Calculates XIRR using the compatibility API.
 * **Excel:** `=XIRR(cashFlow, dates, guess)`.
 * Returns the internal rate of return for a schedule that is not necessarily periodic.
 * @param cashFlow Cash flows paired one-to-one with `dates`.
 * @param dates Ascending, unique dates for the cash flows.
 * @param guess Initial estimate for the annualized rate.
 * @returns The selected converged root, or `NaN` for invalid input or no convergence.
 */
export const xirr = (
	cashFlow: CashFlow,
	dates: readonly Date[],
	guess: number = 0.1,
): number => {
	try {
		const result = xirrStrict(cashFlow, dates, guess)
		return result.converged && result.root !== null
			? new Decimal(result.root).toNumber()
			: NaN
	} catch {
		return NaN
	}
}

/**
 * Calculates XIRR and returns structured solver details.
 * Throws `FinancialError` for invalid cash flows, mismatched lengths or date errors.
 * @param cashFlow Cash flows paired one-to-one with `dates`.
 * @param dates Ascending, unique dates with at least two entries.
 * @param guess Initial estimate for the annualized rate.
 * @param options Absolute/relative tolerance and root-search limits.
 * @returns A `SolverResult` describing convergence and selected roots.
 */
export const xirrStrict = (
	cashFlow: readonly number[],
	dates: readonly Date[],
	guess: number = 0.1,
	options: FunctionOptions = {},
): SolverResult => {
	assertCashFlow(cashFlow)
	if (cashFlow.length < 2) {
		throw new FinancialError(
			'INVALID_PERIOD',
			'XIRR requires at least two cash flows',
		)
	}
	if (cashFlow.length !== dates.length) {
		throw new FinancialError(
			'MISMATCHED_LENGTHS',
			'Cash flow and date lengths must match',
			{ cashFlowLength: cashFlow.length, datesLength: dates.length },
		)
	}
	assertAscendingDates(dates)
	assertFiniteNumber(guess, 'INVALID_RATE', 'guess')
	if (guess <= -1) {
		throw new FinancialError(
			'INVALID_RATE',
			'XIRR guess must be greater than -1',
		)
	}
	if (
		!cashFlow.some(value => value < 0) ||
		!cashFlow.some(value => value > 0)
	) {
		throw new FinancialError(
			'NO_ROOT',
			'XIRR requires at least one negative and one positive cash flow',
		)
	}

	const periods = dates.map(
		date => dayCountByDate(dates[0], date) / NATURAL_YEAR_IN_DAYS,
	)
	const evaluate = (rate: Decimal): Decimal => {
		const base = rate.add(1)
		let result = new Decimal(0)
		for (let index = 0; index < cashFlow.length; index += 1) {
			result = result.add(
				new Decimal(cashFlow[index]).div(base.pow(periods[index])),
			)
		}
		return result
	}

	return findRoots(evaluate, {
		...options,
		initialGuess: options.initialGuess ?? guess,
	})
}
