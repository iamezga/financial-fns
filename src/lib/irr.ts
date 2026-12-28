import { Decimal } from '../core/decimal'
import { FinancialError } from '../core/errors'
import { findRoots, FunctionOptions, SolverResult } from '../core/solvers'
import { assertCashFlow, assertRateAboveMinusOne } from '../core/validation'
import { CashFlow } from '../types'

/**
 * ### Internal Rate of Return (IRR)
 *
 * Calculates the periodic rate that sets the present value of a recurring
 * investment schedule to zero. Negative values are payments or outlays and
 * positive values are proceeds or receipts. The returned rate has the same
 * period as the cash-flow schedule.
 *
 * @param cashFlow Ordered periodic cash flows. Requires at least two values
 * and both negative and positive signs.
 * @param guess Initial estimate for the periodic rate. It must be finite and
 * greater than -1.
 * @param options Absolute/relative tolerance and root-search limits.
 * @returns A structured solver result. Invalid domains throw `FinancialError`.
 * @example
 * ```ts
 * // 112 currency units invested today and four annual proceeds.
 * const cashFlows = [-112, 44.05, 41.81, 39.57]
 * const periodicRate = irr(cashFlows)
 * npv(cashFlows, periodicRate) // approximately 0
 * ```
 * Excel compatibility: `=IRR(range, guess)` in English or `=TIR(range, guess)`
 * in Spanish may verify a fixture with matching periods and signs.
 */
export const irrStrict = (
	cashFlow: readonly number[],
	guess: number = 0.1,
	options: FunctionOptions = {},
): SolverResult => {
	assertCashFlow(cashFlow)
	if (cashFlow.length < 2) {
		throw new FinancialError(
			'INVALID_PERIOD',
			'IRR requires at least two cash flows',
			{ length: cashFlow.length },
		)
	}
	assertRateAboveMinusOne(guess, 'guess')
	if (
		!cashFlow.some(value => value < 0) ||
		!cashFlow.some(value => value > 0)
	) {
		throw new FinancialError(
			'NO_ROOT',
			'IRR requires at least one negative and one positive cash flow',
		)
	}

	const evaluate = (rate: Decimal): Decimal => {
		let result = new Decimal(cashFlow[0])
		const base = rate.add(1)
		for (let index = 1; index < cashFlow.length; index += 1) {
			result = result.add(new Decimal(cashFlow[index]).div(base.pow(index)))
		}
		return result
	}

	return findRoots(evaluate, {
		...options,
		initialGuess: options.initialGuess ?? guess,
	})
}

/**
 * Calculates IRR using the compatibility API.
 * @param cashFlow Periodic cash flows. Requires at least two values and both negative and positive signs.
 * @param guess Initial estimate for the periodic rate.
 * @returns The first/closest selected root, or `NaN` if no valid converged result exists.
 */
export const irr = (cashFlow: CashFlow, guess: number = 0.1): number => {
	try {
		if (cashFlow.length < 2 || cashFlow[0] >= 0) {
			return NaN
		}
		const result = irrStrict(cashFlow, guess)
		return result.converged && result.root !== null
			? new Decimal(result.root).toNumber()
			: NaN
	} catch {
		return NaN
	}
}
