import { Decimal } from '../core/decimal'
import { assertFiniteNumber } from '../core/validation'
import { assertAnnuityArguments, DueDate } from './annuity'

/**
 * Calculates the present value of a series of constant payments.
 * @param rate Periodic interest rate, greater than -1.
 * @param totalPeriods Positive number of payment periods.
 * @param payment Constant payment per period.
 * @param futureValue Cash balance remaining after the final payment.
 * @param dueDateType `0` for end-of-period payments, or `1` for beginning-of-period payments.
 * @returns The present value, or `NaN` for invalid inputs.
 */
export const pv = (
	rate: number,
	totalPeriods: number,
	payment: number,
	futureValue: number = 0,
	dueDateType: DueDate = 0,
): number => {
	try {
		assertAnnuityArguments(rate, totalPeriods, dueDateType)
		assertFiniteNumber(payment, 'INVALID_NUMBER', 'payment')
		assertFiniteNumber(futureValue, 'INVALID_NUMBER', 'futureValue')
		const paymentDecimal = new Decimal(payment)
		const futureValueDecimal = new Decimal(futureValue)
		if (rate === 0) {
			return paymentDecimal
				.mul(totalPeriods)
				.add(futureValueDecimal)
				.mul(-1)
				.toNumber()
		}
		const rateDecimal = new Decimal(rate)
		const growth = rateDecimal.add(1).pow(totalPeriods)
		const dueFactor = dueDateType === 1 ? rateDecimal.add(1) : new Decimal(1)
		return futureValueDecimal
			.add(paymentDecimal.mul(dueFactor).mul(growth.minus(1)).div(rateDecimal))
			.mul(-1)
			.div(growth)
			.toNumber()
	} catch {
		return NaN
	}
}
