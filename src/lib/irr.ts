import { Decimal } from '../core/decimal'
import { FinancialError } from '../core/errors'
import { findRoots, FunctionOptions, SolverResult } from '../core/solvers'
import { assertCashFlow, assertFiniteNumber } from '../core/validation'
import { CashFlow } from '../types'

/**
 * ### Internal Rate of Return (IRR)
 *
 * **Excel**:
 * - =IRR (English)
 * - =TIR (Spanish)
 *
 * Returns the internal rate of return for a series of cash flows represented by the numbers in values.
 * These cash flows do not have to be even, as they would be for an annuity.
 * However, the cash flows must occur at regular intervals, such as monthly or annually.
 * The internal rate of return is the interest rate received for an investment consisting of
 * payments (negative values) and income (positive values) that occur at regular periods.
 * - Reference: [Microsoft Support - IRR Function](https://support.microsoft.com/en-us/office/irr-function-64925eaa-9988-495b-b290-3ad0c163c1bc)
 *
 * @param cashFlow
 * @param guess
 * @returns
 * @example
 * ```ts
 * const cashflow = [ -112, 44.05, 41.81, 39.57 ]
 * const IRR_FinancialFns = irr(cashflow) //  0.05995620665655559
 * const IRR_Excel = 0.05995620665637970 // =IRR(range)
 *
 * // Check with NPV with IRR as rate the result must be 0 (zero)
 * const NPVWithIRR_FinancialFns = npv(cashflow, irr(cashflow)) // 5.47e-16 (0.0000000000000005)
 * const NPVWithIRR_Excel = 0.00000000003377
 *
 * ```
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
	assertFiniteNumber(guess, 'INVALID_RATE', 'guess')
	if (guess <= -1) {
		throw new FinancialError(
			'INVALID_RATE',
			'IRR guess must be greater than -1',
			{ guess },
		)
	}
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
