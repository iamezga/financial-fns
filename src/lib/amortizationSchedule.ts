import { ipmt } from './ipmt'
import { pmt } from './pmt'
import { ppmt } from './ppmt'

/**
 * One row of an amortization schedule.
 */
export interface AmortizationPayment {
	readonly period: number
	readonly payment: number
	readonly principal: number
	readonly interest: number
	readonly balance: number
}

/**
 * Builds a one-based amortization schedule for a constant-rate annuity.
 * @param rate Periodic interest rate, greater than -1.
 * @param totalPeriods Positive number of payment periods.
 * @param presentValue Present value of the annuity.
 * @param futureValue Cash balance remaining after the final payment.
 * @param dueDateType `0` for end-of-period payments, or `1` for beginning-of-period payments.
 * @returns Rows with payment, principal, interest and remaining balance, or an empty array for invalid inputs.
 */
export const amortizationSchedule = (
	rate: number,
	totalPeriods: number,
	presentValue: number,
	futureValue: number = 0,
	dueDateType: 0 | 1 = 0,
): AmortizationPayment[] => {
	const payment = pmt(
		rate,
		totalPeriods,
		presentValue,
		futureValue,
		dueDateType,
	)
	if (!Number.isFinite(payment)) {
		return []
	}

	let balance = presentValue
	const schedule: AmortizationPayment[] = []
	for (let period = 1; period <= totalPeriods; period += 1) {
		const interest = ipmt(
			rate,
			period,
			totalPeriods,
			presentValue,
			futureValue,
			dueDateType,
		)
		const principal = ppmt(
			rate,
			period,
			totalPeriods,
			presentValue,
			futureValue,
			dueDateType,
		)
		balance += principal
		schedule.push({
			period,
			payment,
			principal,
			interest,
			balance,
		})
	}
	return schedule
}
