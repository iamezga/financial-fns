import { paymentAtPeriod } from './annuity'

/**
 * Calculates the constant payment for an annuity.
 * @param rate Periodic interest rate, greater than -1.
 * @param totalPeriods Positive number of payment periods.
 * @param presentValue Present value of the annuity.
 * @param futureValue Cash balance remaining after the final payment.
 * @param dueDateType `0` for end-of-period payments, or `1` for beginning-of-period payments.
 * @returns The periodic payment, or `NaN` for invalid inputs.
 */
export const pmt = (
	rate: number,
	totalPeriods: number,
	presentValue: number,
	futureValue: number = 0,
	dueDateType: 0 | 1 = 0,
): number => {
	try {
		return paymentAtPeriod(
			rate,
			totalPeriods,
			presentValue,
			futureValue,
			dueDateType,
		)
	} catch {
		return NaN
	}
}
