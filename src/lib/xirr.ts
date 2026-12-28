import { Decimal } from '../core/decimal'
import { FinancialError } from '../core/errors'
import { findRoots, FunctionOptions, SolverResult } from '../core/solvers'
import {
	assertAscendingDates,
	assertCashFlow,
	assertRateAboveMinusOne,
} from '../core/validation'
import { CashFlow } from '../types'
import { NATURAL_YEAR_IN_DAYS } from './constants'
import { dayCountByDate } from './dayCountByDate'

/**
 * Calculates the annualized internal return for dated cash flows that need not
 * occur at regular intervals. Negative values are investments or payments;
 * positive values are proceeds or receipts.
 * Excel names such as `XIRR` or `TIR.NO.PER` are compatibility references only.
 * @param cashFlow Cash flows paired one-to-one with `dates`.
 * @param dates Ascending, unique dates for the cash flows.
 * @param guess Initial estimate for the annualized rate.
 * @returns The selected converged root, or `NaN` for invalid input or no convergence.
 * @example
 * ```ts
 * // An investment dated January 1 with proceeds on specific later dates.
 * const cashFlows = [-10000, 2750, 4250, 3250, 2750]
 * const dates = [
 *   new Date('2008-01-01'),
 *   new Date('2008-03-01'),
 *   new Date('2008-10-30'),
 *   new Date('2009-02-15'),
 *   new Date('2009-04-01'),
 * ]
 * xirr(cashFlows, dates) // 0.3733625335188315
 * ```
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
 * @example
 * ```ts
 * // Use the strict variant when status and invalid-domain details are required.
 * const result = xirrStrict(
 *   [-10000, 2750, 4250, 3250, 2750],
 *   [
 *     new Date('2008-01-01'),
 *     new Date('2008-03-01'),
 *     new Date('2008-10-30'),
 *     new Date('2009-02-15'),
 *     new Date('2009-04-01'),
 *   ],
 * )
 * result.status // 'converged'
 * result.root // 0.3733625335188315
 * ```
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
	assertRateAboveMinusOne(guess, 'guess')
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
