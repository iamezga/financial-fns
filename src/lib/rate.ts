import { Decimal } from '../core/decimal'
import { FinancialError } from '../core/errors'
import { findRoots, FunctionOptions, SolverResult } from '../core/solvers'
import { assertFiniteNumber } from '../core/validation'

/**
 * ### RATE - Annual Rate
 *
 * **Excel**:
 * - =RATE (English)
 * - =TASA (Spanish)
 *
 * Returns the interest rate per period of an annuity.
 * Invalid legacy inputs return `NaN`.
 * @param nPeriods Positive number of payment periods.
 * @param payment Constant payment per period.
 * @param presentValue Present value of the annuity.
 * @param futureValue Cash balance remaining after the final payment.
 * @param dueDateType `0` for end-of-period payments, or `1` for beginning-of-period payments.
 * @param guess Initial estimate for the periodic rate.
 * @returns The periodic rate, or `NaN` if no root converges.
 */
export const rate = (
	nPeriods: number,
	payment: number,
	presentValue: number,
	futureValue: number = 0,
	dueDateType: number = 0,
	guess: number = 0.1,
): number => {
	try {
		const result = rateStrict(
			nPeriods,
			payment,
			presentValue,
			futureValue,
			dueDateType,
			guess,
		)
		return result.converged && result.root !== null
			? new Decimal(result.root).toNumber()
			: NaN
	} catch {
		return NaN
	}
}

/**
 * Calculates an annuity's periodic rate and returns structured solver details.
 * Throws `FinancialError` for invalid rates, periods, signs or payment timing.
 * @param nPeriods Positive number of payment periods.
 * @param payment Constant payment per period.
 * @param presentValue Present value of the annuity.
 * @param futureValue Cash balance remaining after the final payment.
 * @param dueDateType `0` for end-of-period payments, or `1` for beginning-of-period payments.
 * @param guess Initial estimate for the periodic rate.
 * @param options Absolute/relative tolerance and root-search limits.
 * @returns A `SolverResult` describing convergence and the selected root.
 */
export const rateStrict = (
	nPeriods: number,
	payment: number,
	presentValue: number,
	futureValue: number = 0,
	dueDateType: number = 0,
	guess: number = 0.1,
	options: FunctionOptions = {},
): SolverResult => {
	assertFiniteNumber(nPeriods, 'INVALID_PERIOD', 'nPeriods')
	if (!Number.isInteger(nPeriods) || nPeriods < 1) {
		throw new FinancialError(
			'INVALID_PERIOD',
			'nPeriods must be a positive integer',
		)
	}
	assertFiniteNumber(payment, 'INVALID_NUMBER', 'payment')
	assertFiniteNumber(presentValue, 'INVALID_NUMBER', 'presentValue')
	assertFiniteNumber(futureValue, 'INVALID_NUMBER', 'futureValue')
	assertFiniteNumber(guess, 'INVALID_RATE', 'guess')
	if (guess <= -1) {
		throw new FinancialError(
			'INVALID_RATE',
			'RATE guess must be greater than -1',
		)
	}
	if (dueDateType !== 0 && dueDateType !== 1) {
		throw new FinancialError('INVALID_NUMBER', 'dueDateType must be 0 or 1')
	}
	if (payment > 0 === presentValue > 0) {
		throw new FinancialError(
			'MISMATCHED_LENGTHS',
			'Payment and present value must have opposite signs',
		)
	}

	const evaluate = (periodicRate: Decimal): Decimal => {
		if (periodicRate.eq(0)) {
			return new Decimal(presentValue)
				.add(new Decimal(payment).mul(nPeriods))
				.add(futureValue)
		}
		const base = periodicRate.add(1)
		const growth = base.pow(nPeriods)
		const paymentFactor =
			dueDateType === 1 ? periodicRate.add(1) : new Decimal(1)
		return new Decimal(presentValue)
			.mul(growth)
			.add(
				new Decimal(payment)
					.mul(paymentFactor)
					.mul(growth.minus(1))
					.div(periodicRate),
			)
			.add(futureValue)
	}

	return findRoots(evaluate, {
		...options,
		initialGuess: options.initialGuess ?? guess,
	})
}
