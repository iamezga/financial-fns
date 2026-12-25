import { Decimal } from '../core/decimal'
import {
	assertCashFlow,
	assertPositiveInteger,
	assertRateAboveMinusOne,
} from '../core/validation'

const assertDurationArguments = (
	cashFlows: readonly number[],
	yieldRate: number,
	frequency: number,
): void => {
	assertCashFlow(cashFlows)
	assertRateAboveMinusOne(yieldRate, 'yieldRate')
	assertPositiveInteger(frequency, 'frequency')
}

const presentValueAndWeights = (
	cashFlows: readonly number[],
	yieldRate: number,
	frequency: number,
) => {
	const periodicYield = new Decimal(yieldRate).div(frequency)
	let presentValue = new Decimal(0)
	let weightedTime = new Decimal(0)
	let convexityNumerator = new Decimal(0)
	cashFlows.forEach((cashFlow, index) => {
		const period = index + 1
		const discount = periodicYield.add(1).pow(period)
		const value = new Decimal(cashFlow).div(discount)
		presentValue = presentValue.add(value)
		weightedTime = weightedTime.add(value.mul(period))
		convexityNumerator = convexityNumerator.add(
			value.mul(period).mul(period + 1),
		)
	})
	return { presentValue, weightedTime, convexityNumerator, periodicYield }
}

/**
 * Calculates Macaulay duration for periodic cash flows.
 * @param cashFlows Payments ordered at periods 1 through n.
 * @param yieldRate Periodic yield, greater than -1.
 * @param frequency Payments per year.
 * @returns Duration in years, or `NaN` for invalid inputs or zero present value.
 */
export const macaulayDuration = (
	cashFlows: readonly number[],
	yieldRate: number,
	frequency: number = 1,
): number => {
	try {
		assertDurationArguments(cashFlows, yieldRate, frequency)
		const values = presentValueAndWeights(cashFlows, yieldRate, frequency)
		if (values.presentValue.isZero()) {
			return NaN
		}
		return values.weightedTime
			.div(values.presentValue)
			.div(frequency)
			.toNumber()
	} catch {
		return NaN
	}
}

/**
 * Calculates modified duration for periodic cash flows.
 * @param cashFlows Payments ordered at periods 1 through n.
 * @param yieldRate Periodic yield, greater than -1.
 * @param frequency Payments per year.
 * @returns Modified duration, or `NaN` for invalid inputs or zero present value.
 */
export const modifiedDuration = (
	cashFlows: readonly number[],
	yieldRate: number,
	frequency: number = 1,
): number => {
	try {
		assertDurationArguments(cashFlows, yieldRate, frequency)
		const values = presentValueAndWeights(cashFlows, yieldRate, frequency)
		if (values.presentValue.isZero()) {
			return NaN
		}
		const macaulay = values.weightedTime.div(values.presentValue).div(frequency)
		return macaulay.div(values.periodicYield.add(1)).toNumber()
	} catch {
		return NaN
	}
}

/**
 * Calculates convexity for periodic cash flows.
 * @param cashFlows Payments ordered at periods 1 through n.
 * @param yieldRate Periodic yield, greater than -1.
 * @param frequency Payments per year.
 * @returns Convexity, or `NaN` for invalid inputs or zero present value.
 */
export const convexity = (
	cashFlows: readonly number[],
	yieldRate: number,
	frequency: number = 1,
): number => {
	try {
		assertDurationArguments(cashFlows, yieldRate, frequency)
		const values = presentValueAndWeights(cashFlows, yieldRate, frequency)
		if (values.presentValue.isZero()) {
			return NaN
		}
		return values.convexityNumerator
			.div(values.presentValue)
			.div(new Decimal(frequency).pow(2))
			.div(values.periodicYield.add(1).pow(2))
			.toNumber()
	} catch {
		return NaN
	}
}
