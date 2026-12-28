import { Decimal } from '../core/decimal'
import { assertFiniteNumber } from '../core/validation'
import { assertAnnuityArguments, DueDate } from './annuity'

/**
 * Calculates the future value of a savings plan or lump-sum investment.
 * Use negative payment values for deposits and positive values for withdrawals,
 * while keeping the same sign convention for `presentValue`.
 * @param rate Periodic interest rate. It must be finite and greater than -1.
 * @param totalPeriods Positive integer number of payment periods.
 * @param payment Constant payment made each period.
 * @param presentValue Present value or lump sum at period zero.
 * @param dueDateType `0` for end-of-period payments or `1` for beginning-of-period payments.
 * @returns The future value, or `NaN` for invalid rates, periods, timing or
 * non-finite values.
 * @example
 * ```ts
 * // Twelve monthly deposits of 100 currency units at 1% per month.
 * fv(0.01, 12, -100, 0, 0) // 1268.2503013196972
 * ```
 * Excel compatibility: `=FV(0.01,12,-100,0,0)` or `=VF(...)` can verify the
 * fixture when the payment timing and sign convention match.
 */
export const fv = (
	rate: number,
	totalPeriods: number,
	payment: number,
	presentValue: number = 0,
	dueDateType: DueDate = 0,
): number => {
	try {
		assertAnnuityArguments(rate, totalPeriods, dueDateType)
		assertFiniteNumber(payment, 'INVALID_NUMBER', 'payment')
		assertFiniteNumber(presentValue, 'INVALID_NUMBER', 'presentValue')
		if (rate === 0) return -(presentValue + payment * totalPeriods)
		const rateDecimal = new Decimal(rate)
		const term = rateDecimal.add(1).pow(totalPeriods)
		const presentValueDecimal = new Decimal(presentValue)
		if (dueDateType) {
			return -new Decimal(presentValueDecimal.mul(term))
				.add(
					new Decimal(payment)
						.mul(rateDecimal.add(1))
						.mul(term.minus(1))
						.div(rateDecimal),
				)
				.toNumber()
		}
		return -presentValueDecimal
			.mul(term)
			.add(new Decimal(payment).mul(term.minus(1)).div(rateDecimal))
			.toNumber()
	} catch {
		return NaN
	}
}
