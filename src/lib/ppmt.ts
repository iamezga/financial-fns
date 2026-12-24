import { ipmt } from './ipmt'
import { pmt } from './pmt'

/**
 * Calculates the principal portion of a payment period.
 * @param rate Periodic interest rate, greater than -1.
 * @param period One-based payment period within `totalPeriods`.
 * @param totalPeriods Positive number of payment periods.
 * @param presentValue Present value of the annuity.
 * @param futureValue Cash balance remaining after the final payment.
 * @param dueDateType `0` for end-of-period payments, or `1` for beginning-of-period payments.
 * @returns The principal portion, or `NaN` for invalid inputs.
 */
export const ppmt = (
	rate: number,
	period: number,
	totalPeriods: number,
	presentValue: number,
	futureValue: number = 0,
	dueDateType: 0 | 1 = 0,
): number => {
	const payment = pmt(
		rate,
		totalPeriods,
		presentValue,
		futureValue,
		dueDateType,
	)
	const interest = ipmt(
		rate,
		period,
		totalPeriods,
		presentValue,
		futureValue,
		dueDateType,
	)
	if (!Number.isFinite(payment) || !Number.isFinite(interest)) {
		return NaN
	}
	return payment - interest
}
