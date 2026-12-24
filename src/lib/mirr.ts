import { Decimal } from '../core/decimal'
import { assertCashFlow } from '../core/validation'
import { FinancialError } from '../core/errors'

/**
 * Calculates the modified internal rate of return.
 * @param cashFlows Ordered periodic cash flows with at least one negative and one positive value.
 * @param financeRate Rate used to discount negative cash flows. It must be greater than -1.
 * @param reinvestRate Rate used to compound positive cash flows. It must be greater than -1.
 * @returns The modified internal rate of return, or `NaN` for invalid inputs or missing signs.
 */
export const mirr = (
	cashFlows: readonly number[],
	financeRate: number,
	reinvestRate: number,
): number => {
	try {
		assertCashFlow(cashFlows)
		if (
			!Number.isFinite(financeRate) ||
			!Number.isFinite(reinvestRate) ||
			financeRate <= -1 ||
			reinvestRate <= -1
		) {
			throw new FinancialError(
				'INVALID_RATE',
				'Finance and reinvestment rates must be finite and greater than -1',
			)
		}
		let positiveCount = 0
		let negativeCount = 0
		let negativePresentValue = new Decimal(0)
		let positiveFutureValue = new Decimal(0)
		cashFlows.forEach((cashFlow, index) => {
			const value = new Decimal(cashFlow)
			if (value.isNegative()) {
				negativeCount += 1
				negativePresentValue = negativePresentValue.add(
					value.div(new Decimal(financeRate).add(1).pow(index)),
				)
			} else if (!value.isZero()) {
				positiveCount += 1
				positiveFutureValue = positiveFutureValue.add(
					value.mul(
						new Decimal(reinvestRate).add(1).pow(cashFlows.length - 1 - index),
					),
				)
			}
		})
		if (positiveCount === 0 || negativeCount === 0) {
			throw new FinancialError(
				'NO_ROOT',
				'MIRR requires at least one positive and one negative cash flow',
			)
		}
		const ratio = positiveFutureValue.div(negativePresentValue.mul(-1))
		return ratio
			.pow(1 / (cashFlows.length - 1))
			.minus(1)
			.toNumber()
	} catch {
		return NaN
	}
}
