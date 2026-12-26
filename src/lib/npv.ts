import { Decimal } from '../core/decimal'
import { CashFlow } from '../types'
import { assertCashFlow, assertRateAboveMinusOne } from '../core/validation'
import { FinancialError } from '../core/errors'

/** Cash-flow timing convention for public NPV calculations. */
export type NpvCashFlowConvention = 'period-zero' | 'period-one'

/** Additive options for NPV calculations. */
export interface NpvOptions {
	readonly convention?: NpvCashFlowConvention
}

/**
 * ### Net Present Value (NPV)
 *
 * **Excel**:
 * - =NPV (English)
 * - =VNA (Spanish)
 *
 * Calculates the net present value of an investment by using a discount rate
 * and a series of future payments (negative values) and income (positive values).
 * - Reference: [Microsoft Support - NPV Function](https://support.microsoft.com/en-us/office/npv-function-8672cb67-2576-4d07-b67b-ac28acf2a568)
 *
 * The first cash flow is treated as an initial, undiscounted value. Subsequent
 * cash flows are discounted by their period index.
 * NPV = cashFlow[0] + ∑ (cashFlow[n]/(1+rate)^n), for n >= 1.
 *
 * @param cashFlow Cash flows ordered by period. The first value is not discounted.
 * @param rate Discount rate per period. It must be finite and greater than -1.
 * @param options Cash-flow convention. Defaults to `period-zero`.
 * @returns The net present value.
 * @throws {FinancialError} For empty cash flows, invalid rates, unsupported
 * conventions or non-finite results.
 *
 * @example
 * ```ts
 *
 * const cashflow = [ -112, 44.05, 41.81, 39.57 ]
 * const NPV_FinancialFns = npv(cashflow, 0) // 13.43
 * const NPV_Excel = 13.43 // =NPV(0;range)
 * ```
 */
export const npvStrict = (
	cashFlow: CashFlow,
	rate: number = 0,
	options: NpvOptions = {},
): number => {
	assertCashFlow(cashFlow)
	assertRateAboveMinusOne(rate, 'rate')
	const convention = options.convention ?? 'period-zero'
	if (convention !== 'period-zero' && convention !== 'period-one') {
		throw new FinancialError(
			'INVALID_NUMBER',
			'NPV convention must be period-zero or period-one',
			{ convention },
		)
	}

	if (convention === 'period-zero') {
		const rateDecimal = new Decimal(rate).add(1)
		let total = new Decimal(cashFlow[0])
		for (let index = 1; index < cashFlow.length; index += 1) {
			total = total.add(
				new Decimal(cashFlow[index]).div(rateDecimal.pow(index)),
			)
		}
		const numberResult = total.toNumber()
		if (!Number.isFinite(numberResult)) {
			throw new FinancialError('INVALID_NUMBER', 'NPV result must be finite', {
				result: numberResult,
			})
		}
		return numberResult
	}

	const rateDecimal = new Decimal(rate).add(1)
	let total = new Decimal(0)
	for (let index = 0; index < cashFlow.length; index += 1) {
		total = total.add(
			new Decimal(cashFlow[index]).div(rateDecimal.pow(index + 1)),
		)
	}
	const numberResult = total.toNumber()
	if (!Number.isFinite(numberResult)) {
		throw new FinancialError('INVALID_NUMBER', 'NPV result must be finite', {
			result: numberResult,
		})
	}
	return numberResult
}

/**
 * Calculates NPV using the 1.x compatibility API.
 * `period-zero` is the default and preserves existing behavior.
 * `period-one` is an additive option that discounts every cash flow.
 */
export const npv = (
	cashFlow: CashFlow,
	rate: number = 0,
	options: NpvOptions = {},
): number => {
	try {
		return npvStrict(cashFlow, rate, options)
	} catch {
		return NaN
	}
}
