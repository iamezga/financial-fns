import { Decimal } from '../core/decimal'
import { FinancialError } from '../core/errors'
import { assertFiniteNumber, assertRateAboveMinusOne } from '../core/validation'
import { DueDate } from './annuity'

/**
 * NPER - Number of periods
 * **Excel**:
 * - =NPER (English)
 * - =NPER (Spanish)
 *
 * Returns the number of periods for an investment based on periodic, constant payments and a constant interest rate.
 * - Reference: [Microsoft Support - NPER Function](https://support.microsoft.com/en-us/office/nper-function-240535b5-6653-4d2d-bfcf-b6a38151d815)
 *
 * @param rate Periodic interest rate.
 * @param payment Constant payment per period. It must be non-zero.
 * @param presentValue Present value of the annuity.
 * @param futureValue Cash balance remaining after the final payment.
 * @param dueDateType `0` for end-of-period payments, or `1` for beginning-of-period payments.
 * @returns The number of periods, or `NaN` if the inputs do not define a valid result.
 */
export const nper = (
	rate: number,
	payment: number,
	presentValue: number,
	futureValue: number = 0,
	dueDateType: DueDate = 0,
): number => {
	try {
		assertRateAboveMinusOne(rate, 'rate')
		assertFiniteNumber(payment, 'INVALID_NUMBER', 'payment')
		assertFiniteNumber(presentValue, 'INVALID_NUMBER', 'presentValue')
		assertFiniteNumber(futureValue, 'INVALID_NUMBER', 'futureValue')
		if (dueDateType !== 0 && dueDateType !== 1) {
			throw new FinancialError('INVALID_NUMBER', 'dueDateType must be 0 or 1', {
				dueDateType,
			})
		}
		if (payment === 0) {
			// Payment cannot be 0
			return NaN
		}

		const presentValueD = new Decimal(presentValue)
		const futureValueD = new Decimal(futureValue)
		const paymentD = new Decimal(payment)
		const rateD = new Decimal(rate)

		if (rate === 0) {
			return presentValueD.add(futureValueD).mul(-1).div(paymentD).toNumber()
		}

		const rateToAdd = dueDateType
			? paymentD.mul(rateD.add(1)).div(rateD)
			: paymentD.div(rateD)

		let futureValueTemp = futureValueD.mul(-1).add(rateToAdd)
		let presentValueTemp = presentValueD.add(rateToAdd)

		if (futureValueTemp.lessThan(0) && presentValueTemp.lessThan(0)) {
			futureValueTemp = futureValueTemp.mul(-1)
			presentValueTemp = presentValueTemp.mul(-1)
		}
		if (
			futureValueTemp.lessThanOrEqualTo(0) ||
			presentValueTemp.lessThanOrEqualTo(0)
		) {
			//Cannot Calculate NPER
			return NaN
		}

		return futureValueTemp
			.naturalLogarithm()
			.minus(presentValueTemp.naturalLogarithm())
			.div(rateD.add(1).naturalLogarithm())
			.toNumber()
	} catch {
		return NaN
	}
}
