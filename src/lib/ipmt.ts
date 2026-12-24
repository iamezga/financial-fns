import { Decimal } from '../core/decimal'
import { assertAnnuityArguments, DueDate, paymentAtPeriod } from './annuity'

/**
 * Calculates the interest portion of a payment period.
 * @param rate Periodic interest rate, greater than -1.
 * @param period One-based payment period within `totalPeriods`.
 * @param totalPeriods Positive number of payment periods.
 * @param presentValue Present value of the annuity.
 * @param futureValue Cash balance remaining after the final payment.
 * @param dueDateType `0` for end-of-period payments, or `1` for beginning-of-period payments.
 * @returns The interest portion, or `NaN` for invalid inputs.
 */
export const ipmt = (
	rate: number,
	period: number,
	totalPeriods: number,
	presentValue: number,
	futureValue: number = 0,
	dueDateType: DueDate = 0,
): number => {
	try {
		assertAnnuityArguments(rate, totalPeriods, dueDateType)
		if (!Number.isInteger(period) || period < 1 || period > totalPeriods) {
			throw new Error('invalid period')
		}
		const payment = paymentAtPeriod(
			rate,
			totalPeriods,
			presentValue,
			futureValue,
			dueDateType,
		)
		if (rate === 0) {
			return 0
		}
		if (dueDateType === 1 && period === 1) {
			return 0
		}
		const elapsed = dueDateType === 1 ? period - 2 : period - 1
		let balance = new Decimal(presentValue)
			.mul(new Decimal(rate).add(1).pow(elapsed))
			.add(
				new Decimal(payment)
					.mul(new Decimal(rate).add(1).pow(elapsed).minus(1))
					.div(rate),
			)
		if (dueDateType === 1) {
			balance = new Decimal(presentValue)
				.mul(new Decimal(rate).add(1).pow(period - 1))
				.add(
					new Decimal(payment)
						.mul(new Decimal(rate).add(1))
						.mul(
							new Decimal(rate)
								.add(1)
								.pow(period - 1)
								.minus(1),
						)
						.div(rate),
				)
		}
		return balance.mul(rate).mul(-1).toNumber()
	} catch {
		return NaN
	}
}
