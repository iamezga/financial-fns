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
 * Calculates the net present value of an investment or project. Negative cash
 * flows represent payments or investment outlays; positive cash flows represent
 * proceeds or income. The rate is a decimal fraction for each payment period.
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
 * // Initial project outlay of 112 currency units and later operating proceeds.
 * const cashFlows = [-112, 44.05, 41.81, 39.57]
 * npv(cashFlows, 0) // 13.43
 * ```
 * Excel compatibility: `=NPV(0, range)` in English or `=VNA(0, range)` in
 * Spanish can be used to verify a suitable fixture. The first flow is not
 * discounted by this library's 1.x period-zero convention.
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
