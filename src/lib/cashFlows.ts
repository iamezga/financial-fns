import { Decimal, DecimalLike } from '../core/decimal'
import { FinancialError } from '../core/errors'
import {
	assertCashFlow,
	assertFiniteNumber,
	assertRateAboveMinusOne,
} from '../core/validation'
import {
	dayCountFractionStrict,
	DayCountConvention,
} from './dayCountConvention'
import { npvStrict, NpvCashFlowConvention } from './npv'
import { xnpvStrict } from './xnpv'

/** Absolute and relative tolerance for cash-flow equality. */
export interface CashFlowTolerance {
	readonly absolute?: DecimalLike
	readonly relative?: DecimalLike
}

/** Options for periodic or dated discounted cash-flow summaries. */
export interface DiscountedCashFlowSummaryOptions {
	readonly convention?: NpvCashFlowConvention
	readonly dates?: readonly Date[]
	readonly dayCountConvention?: DayCountConvention
}

/** Named readonly discounted cash-flow summary. */
export interface DiscountedCashFlowSummary {
	readonly inflows: number
	readonly outflows: number
	readonly discountedInflows: number
	readonly discountedOutflows: number
	readonly netPresentValue: number
}

const assertMatchingCashFlows = (
	left: readonly number[],
	right: readonly number[],
): void => {
	if (left.length !== right.length) {
		throw new FinancialError(
			'MISMATCHED_LENGTHS',
			'Cash flow arrays must have the same length',
			{ leftLength: left.length, rightLength: right.length },
		)
	}
	assertCashFlow(left)
	assertCashFlow(right)
}

const toleranceValue = (
	value: DecimalLike | undefined,
	fallback: string,
): Decimal => {
	if (value === undefined) return new Decimal(fallback)
	assertFiniteNumber(value, 'INVALID_NUMBER', 'tolerance')
	const tolerance = new Decimal(value)
	if (tolerance.isNegative()) {
		throw new FinancialError('INVALID_NUMBER', 'tolerance must not be negative')
	}
	return tolerance
}

/**
 * Strictly compares cash-flow arrays using absolute and relative tolerances.
 *
 * Equality is true when `|left-right| <= absoluteTolerance +
 * relativeTolerance * max(|left|, |right|)`.
 *
 * @param left First readonly cash-flow array.
 * @param right Second readonly cash-flow array.
 * @param tolerance Named absolute/relative decimal tolerances.
 * @returns True when every corresponding value is within tolerance.
 * @throws {FinancialError} For mismatched lengths, invalid values or negative tolerances.
 */
export const cashFlowsEqualStrict = (
	left: readonly number[],
	right: readonly number[],
	tolerance: CashFlowTolerance = {},
): boolean => {
	assertMatchingCashFlows(left, right)
	const absolute = toleranceValue(tolerance.absolute, '1e-12')
	const relative = toleranceValue(tolerance.relative, '1e-12')
	for (let index = 0; index < left.length; index += 1) {
		const leftValue = new Decimal(left[index])
		const rightValue = new Decimal(right[index])
		const difference = leftValue.minus(rightValue).abs()
		const scale = leftValue.abs().greaterThan(rightValue.abs())
			? leftValue.abs()
			: rightValue.abs()
		const limit = absolute.add(relative.mul(scale))
		if (difference.greaterThan(limit)) return false
	}
	return true
}

/**
 * Compares cash-flow arrays using the compatibility API.
 * @returns True for an exact tolerance match, or false for invalid inputs.
 */
export const cashFlowsEqual = (
	left: readonly number[],
	right: readonly number[],
	tolerance: CashFlowTolerance = {},
): boolean => {
	try {
		return cashFlowsEqualStrict(left, right, tolerance)
	} catch {
		return false
	}
}

/**
 * Strictly counts sign changes between consecutive non-zero cash flows.
 * Zero values are ignored, while positive-to-negative and negative-to-positive
 * transitions each count once.
 * @returns Number of sign changes.
 * @throws {FinancialError} For empty or non-finite cash flows.
 */
export const cashFlowSignChangesStrict = (
	cashFlow: readonly number[],
): number => {
	assertCashFlow(cashFlow)
	let changes = 0
	let previousSign = 0
	for (const value of cashFlow) {
		if (value === 0) continue
		const sign = value > 0 ? 1 : -1
		if (previousSign !== 0 && sign !== previousSign) changes += 1
		previousSign = sign
	}
	return changes
}

/**
 * Counts sign changes using the compatibility API.
 * @returns Sign-change count, or `NaN` for invalid inputs.
 */
export const cashFlowSignChanges = (cashFlow: readonly number[]): number => {
	try {
		return cashFlowSignChangesStrict(cashFlow)
	} catch {
		return NaN
	}
}

/**
 * Strictly builds a fresh cumulative-sum array.
 * @returns A readonly array beginning with the first running total.
 * @throws {FinancialError} For empty, non-finite or overflowing results.
 */
export const cumulativeCashFlowsStrict = (
	cashFlow: readonly number[],
): readonly number[] => {
	assertCashFlow(cashFlow)
	let total = new Decimal(0)
	const result: number[] = []
	for (const value of cashFlow) {
		total = total.add(value)
		const numberValue = total.toNumber()
		if (!Number.isFinite(numberValue)) {
			throw new FinancialError(
				'INVALID_NUMBER',
				'Cumulative cash-flow result must be finite',
			)
		}
		result.push(numberValue)
	}
	return Object.freeze(result)
}

/**
 * Builds cumulative cash flows using the compatibility API.
 * @returns Fresh readonly cumulative array, or an empty array for invalid inputs.
 */
export const cumulativeCashFlows = (
	cashFlow: readonly number[],
): readonly number[] => {
	try {
		return cumulativeCashFlowsStrict(cashFlow)
	} catch {
		return Object.freeze([])
	}
}

const sumInflows = (cashFlow: readonly number[]): number =>
	cashFlow.filter(value => value > 0).reduce((total, value) => total + value, 0)

const sumOutflows = (cashFlow: readonly number[]): number =>
	cashFlow.filter(value => value < 0).reduce((total, value) => total + value, 0)

/**
 * Strictly builds a named discounted cash-flow summary.
 *
 * Periodic summaries use NPV period-zero or period-one conventions. Dated
 * summaries use XNPV actual/365 behavior unless `convention` provides another
 * supported day-count convention through the options.
 *
 * @param cashFlow Ordered readonly cash-flow values.
 * @param rate Periodic or annual decimal discount rate, greater than -1.
 * @param options Period convention, optional ascending dates and day-count basis.
 * @returns Named readonly inflow, outflow and NPV fields.
 * @throws {FinancialError} For invalid domains or mismatched dated flows.
 */
export const discountedCashFlowSummaryStrict = (
	cashFlow: readonly number[],
	rate: number = 0,
	options: DiscountedCashFlowSummaryOptions = {},
): DiscountedCashFlowSummary => {
	assertCashFlow(cashFlow)
	assertRateAboveMinusOne(rate, 'rate')
	const convention = options.convention ?? 'period-zero'
	let netPresentValue: number
	if (options.dates !== undefined) {
		netPresentValue = xnpvStrict(
			cashFlow,
			options.dates,
			rate,
			options.dayCountConvention
				? { convention: options.dayCountConvention }
				: {},
		)
	} else {
		netPresentValue = npvStrict(cashFlow, rate, { convention })
	}

	let discountedInflows = new Decimal(0)
	let discountedOutflows = new Decimal(0)
	if (options.dates !== undefined) {
		const dates = options.dates
		for (let index = 0; index < cashFlow.length; index += 1) {
			if (cashFlow[index] === 0) continue
			const discount =
				index === 0
					? new Decimal(1)
					: new Decimal(rate).add(1).pow(
							dayCountFractionStrict(dates[0], dates[index], {
								...(options.dayCountConvention
									? { convention: options.dayCountConvention }
									: {}),
							}),
						)
			const discounted = new Decimal(cashFlow[index]).div(discount)
			if (discounted.greaterThan(0)) {
				discountedInflows = discountedInflows.add(discounted)
			} else {
				discountedOutflows = discountedOutflows.add(discounted)
			}
		}
	} else {
		const base = new Decimal(rate).add(1)
		for (let index = 0; index < cashFlow.length; index += 1) {
			const exponent =
				convention === 'period-zero' ? Math.max(index, 0) : index + 1
			if (convention === 'period-zero' && index === 0) {
				const value = new Decimal(cashFlow[index])
				if (value.greaterThan(0))
					discountedInflows = discountedInflows.add(value)
				if (value.isNegative())
					discountedOutflows = discountedOutflows.add(value)
				continue
			}
			const discounted = new Decimal(cashFlow[index]).div(base.pow(exponent))
			if (discounted.greaterThan(0)) {
				discountedInflows = discountedInflows.add(discounted)
			} else if (discounted.isNegative()) {
				discountedOutflows = discountedOutflows.add(discounted)
			}
		}
	}
	return Object.freeze({
		inflows: sumInflows(cashFlow),
		outflows: sumOutflows(cashFlow),
		discountedInflows: discountedInflows.toNumber(),
		discountedOutflows: discountedOutflows.toNumber(),
		netPresentValue,
	})
}

/**
 * Builds a discounted cash-flow summary using the compatibility API.
 * @returns Named summary with `NaN` values for invalid inputs.
 */
export const discountedCashFlowSummary = (
	cashFlow: readonly number[],
	rate: number = 0,
	options: DiscountedCashFlowSummaryOptions = {},
): DiscountedCashFlowSummary => {
	try {
		return discountedCashFlowSummaryStrict(cashFlow, rate, options)
	} catch {
		return Object.freeze({
			inflows: NaN,
			outflows: NaN,
			discountedInflows: NaN,
			discountedOutflows: NaN,
			netPresentValue: NaN,
		})
	}
}
