import { Decimal, DecimalLike } from '../core/decimal'
import { FinancialError } from '../core/errors'
import { findRoots, FunctionOptions, SolverResult } from '../core/solvers'
import { assertFiniteNumber, assertRateAboveMinusOne } from '../core/validation'
import {
	assertDayCountConvention,
	DayCountConvention,
	dayCountFractionStrict,
} from './dayCountConvention'

/** Coupon frequencies supported by bond calculations. */
export type BondCouponFrequency = 1 | 2 | 4 | 12

/** Yield annualization used for bond cash-flow discounting. */
export type BondYieldConvention = 'nominal' | 'periodic'

/** Common named settlement and convention options for bond calculations. */
export interface BondOptions {
	readonly couponFrequency?: BondCouponFrequency
	readonly settlement?: Date
	readonly maturity?: Date
	readonly couponRate?: DecimalLike
	readonly dayCountConvention?: DayCountConvention
	readonly endOfMonth?: boolean
	readonly redemptionValue?: DecimalLike
	readonly priceScale?: DecimalLike
	readonly yieldConvention?: BondYieldConvention
	readonly yieldRate?: DecimalLike
	readonly cleanPrice?: DecimalLike
}

/** Named options for accrued-interest calculations. */
export type BondAccruedInterestOptions = Omit<
	BondOptions,
	'yieldRate' | 'cleanPrice' | 'yieldConvention'
>

/** Named options for clean, dirty and YTM calculations. */
export type BondPriceOptions = BondOptions

const COUPON_FREQUENCIES: readonly BondCouponFrequency[] = [1, 2, 4, 12]

const copyDate = (date: Date): Date => new Date(date.getTime())

const assertCouponFrequency = (frequency: number): void => {
	assertFiniteNumber(frequency, 'INVALID_PERIOD', 'couponFrequency')
	if (!COUPON_FREQUENCIES.includes(frequency as BondCouponFrequency)) {
		throw new FinancialError(
			'INVALID_PERIOD',
			'couponFrequency must be 1, 2, 4 or 12',
			{ couponFrequency: frequency },
		)
	}
}

const assertNonNegative = (value: DecimalLike, name: string): void => {
	assertFiniteNumber(value, 'INVALID_NUMBER', name)
	if (new Decimal(value).isNegative()) {
		throw new FinancialError('INVALID_NUMBER', `${name} must not be negative`, {
			[name]: value,
		})
	}
}

const assertBondDates = (settlement: Date, maturity: Date): void => {
	if (
		!(settlement instanceof Date) ||
		!Number.isFinite(settlement.getTime()) ||
		!(maturity instanceof Date) ||
		!Number.isFinite(maturity.getTime())
	) {
		throw new FinancialError(
			'INVALID_DATE',
			'Settlement and maturity must be valid dates',
		)
	}
	if (maturity.getTime() < settlement.getTime()) {
		throw new FinancialError(
			'DATES_NOT_ASCENDING',
			'Maturity must not precede settlement',
		)
	}
}

const assertBondConvention = (
	options: Pick<
		BondOptions,
		'dayCountConvention' | 'endOfMonth' | 'yieldConvention'
	>,
): void => {
	assertDayCountConvention(
		options.dayCountConvention
			? { convention: options.dayCountConvention }
			: {},
	)
	if (
		options.endOfMonth !== undefined &&
		typeof options.endOfMonth !== 'boolean'
	) {
		throw new FinancialError('INVALID_NUMBER', 'endOfMonth must be a boolean', {
			endOfMonth: options.endOfMonth,
		})
	}
	if (
		options.yieldConvention !== undefined &&
		options.yieldConvention !== 'nominal' &&
		options.yieldConvention !== 'periodic'
	) {
		throw new FinancialError('INVALID_NUMBER', 'Unsupported yield convention', {
			yieldConvention: options.yieldConvention,
		})
	}
}

const monthInterval = (frequency: BondCouponFrequency): number => 12 / frequency

const isLastDayOfMonth = (date: Date): boolean =>
	new Date(
		Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0),
	).getUTCDate() === date.getUTCDate()

const shiftCouponDate = (
	maturity: Date,
	months: number,
	endOfMonth: boolean,
): Date => {
	const targetMonth =
		maturity.getUTCFullYear() * 12 + maturity.getUTCMonth() - months
	const year = Math.floor(targetMonth / 12)
	const month = ((targetMonth % 12) + 12) % 12
	if (!endOfMonth || !isLastDayOfMonth(maturity)) {
		return new Date(Date.UTC(year, month, Math.min(maturity.getUTCDate(), 28)))
	}
	const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
	return new Date(Date.UTC(year, month, lastDay))
}

const couponWindow = (
	settlement: Date,
	maturity: Date,
	frequency: BondCouponFrequency,
	endOfMonth: boolean,
): { previous: Date; next: Date } => {
	if (settlement.getTime() === maturity.getTime()) {
		return { previous: copyDate(maturity), next: copyDate(maturity) }
	}
	const interval = monthInterval(frequency)
	let monthsBack = 0
	let previous = copyDate(maturity)
	while (previous.getTime() > settlement.getTime()) {
		monthsBack += interval
		previous = shiftCouponDate(maturity, monthsBack, endOfMonth)
	}
	const next = shiftCouponDate(maturity, monthsBack - interval, endOfMonth)
	return { previous, next }
}

const remainingCouponDates = (
	settlement: Date,
	maturity: Date,
	frequency: BondCouponFrequency,
	endOfMonth: boolean,
): readonly Date[] => {
	if (settlement.getTime() === maturity.getTime()) return [copyDate(maturity)]
	const interval = monthInterval(frequency)
	const dates: Date[] = []
	for (let months = 0; months <= 1200; months += interval) {
		const date = shiftCouponDate(maturity, months, endOfMonth)
		if (
			date.getTime() > settlement.getTime() &&
			date.getTime() <= maturity.getTime()
		) {
			dates.push(date)
		}
	}
	const unique = new Map(dates.map(date => [date.getTime(), date]))
	return [...unique.values()].sort(
		(left, right) => left.getTime() - right.getTime(),
	)
}

const normalizeBondArguments = (
	settlement: Date,
	maturity: Date,
	couponRate: DecimalLike,
	couponFrequency: number,
	options: BondOptions = {} as BondOptions,
): {
	settlement: Date
	maturity: Date
	couponRate: Decimal
	couponFrequency: BondCouponFrequency
	dayCountConvention: DayCountConvention
	endOfMonth: boolean
	redemptionValue: Decimal
	priceScale: Decimal
	yieldConvention: BondYieldConvention
} => {
	assertBondDates(settlement, maturity)
	assertCouponFrequency(couponFrequency)
	assertNonNegative(couponRate, 'couponRate')
	assertBondConvention(options)
	const redemptionValue = new Decimal(options.redemptionValue ?? '100')
	const priceScale = new Decimal(options.priceScale ?? '100')
	assertNonNegative(redemptionValue, 'redemptionValue')
	assertNonNegative(priceScale, 'priceScale')
	if (redemptionValue.isZero() || priceScale.isZero()) {
		throw new FinancialError(
			'INVALID_NUMBER',
			'redemptionValue and priceScale must be positive',
		)
	}
	return {
		settlement: copyDate(settlement),
		maturity: copyDate(maturity),
		couponRate: new Decimal(couponRate),
		couponFrequency: couponFrequency as BondCouponFrequency,
		dayCountConvention: options.dayCountConvention ?? 'actual/365-fixed',
		endOfMonth: options.endOfMonth ?? false,
		redemptionValue,
		priceScale,
		yieldConvention: options.yieldConvention ?? 'nominal',
	}
}

/**
 * Calculates accrued coupon interest from the previous coupon date to settlement.
 * `couponRate` is an annual decimal rate and `redemptionValue` is the nominal
 * bond amount using `priceScale` units. For example, a 5% annual coupon on a
 * 100-scale bond is `couponRate = 0.05`.
 * @param settlement UTC settlement date used for the calculation.
 * @param maturity UTC maturity date used for coupon scheduling.
 * @param couponRate Annual decimal coupon rate.
 * @param couponFrequency Coupons per year: 1, 2, 4 or 12.
 * @param options Day-count and end-of-month conventions.
 * @returns Accrued interest in `priceScale` units, or `NaN` for invalid inputs.
 */
export const bondAccruedInterest = (
	settlement: Date,
	maturity: Date,
	couponRate: DecimalLike,
	couponFrequency: number,
	options: Omit<
		BondOptions,
		'yieldRate' | 'cleanPrice' | 'yieldConvention'
	> = {},
): number => {
	try {
		return bondAccruedInterestStrict(
			settlement,
			maturity,
			couponRate,
			couponFrequency,
			options,
		)
	} catch {
		return NaN
	}
}

/**
 * Strictly calculates accrued coupon interest.
 * @returns Accrued interest or throws `FinancialError` for invalid domains.
 */
export const bondAccruedInterestStrict = (
	settlement: Date,
	maturity: Date,
	couponRate: DecimalLike,
	couponFrequency: number,
	options: Omit<
		BondOptions,
		'yieldRate' | 'cleanPrice' | 'yieldConvention'
	> = {},
): number => {
	const normalized = normalizeBondArguments(
		settlement,
		maturity,
		couponRate,
		couponFrequency,
		options as BondOptions,
	)
	const window = couponWindow(
		normalized.settlement,
		normalized.maturity,
		normalized.couponFrequency,
		normalized.endOfMonth,
	)
	if (window.next.getTime() === window.previous.getTime()) return 0
	const elapsed = dayCountFractionStrict(
		window.previous,
		normalized.settlement,
		{ convention: normalized.dayCountConvention },
	)
	const period = dayCountFractionStrict(window.previous, window.next, {
		convention: normalized.dayCountConvention,
	})
	const coupon = normalized.redemptionValue
		.mul(normalized.couponRate)
		.div(normalized.couponFrequency)
		.div(normalized.priceScale)
		.mul(normalized.priceScale)
	return coupon.mul(elapsed).div(period).toNumber()
}

const dirtyPriceStrict = (
	settlement: Date,
	maturity: Date,
	couponRate: DecimalLike,
	couponFrequency: number,
	yieldRate: DecimalLike,
	options: Omit<BondOptions, 'cleanPrice'> = {},
): number => {
	const normalized = normalizeBondArguments(
		settlement,
		maturity,
		couponRate,
		couponFrequency,
		options as BondOptions,
	)
	assertRateAboveMinusOne(yieldRate, 'yieldRate')
	assertBondConvention(options)
	const yieldDecimal = new Decimal(yieldRate)
	const periodicYield =
		normalized.yieldConvention === 'nominal'
			? yieldDecimal.div(normalized.couponFrequency)
			: yieldDecimal
	const discountBase = periodicYield.add(1)
	const dates = remainingCouponDates(
		normalized.settlement,
		normalized.maturity,
		normalized.couponFrequency,
		normalized.endOfMonth,
	)
	const window = couponWindow(
		normalized.settlement,
		normalized.maturity,
		normalized.couponFrequency,
		normalized.endOfMonth,
	)
	const fullPeriod =
		window.previous.getTime() === window.next.getTime()
			? 1
			: dayCountFractionStrict(window.previous, window.next, {
					convention: normalized.dayCountConvention,
				})
	const remaining =
		window.previous.getTime() === window.next.getTime()
			? 1
			: dayCountFractionStrict(normalized.settlement, window.next, {
					convention: normalized.dayCountConvention,
				}) / fullPeriod
	const coupon = normalized.redemptionValue
		.mul(normalized.couponRate)
		.div(normalized.couponFrequency)
	let dirty = new Decimal(0)
	for (let index = 0; index < dates.length; index += 1) {
		const exponent = remaining + index
		const cashFlow =
			index === dates.length - 1
				? coupon.add(normalized.redemptionValue)
				: coupon
		dirty = dirty.add(cashFlow.div(discountBase.pow(exponent)))
	}
	return dirty.toNumber()
}

/**
 * Calculates a dirty bond price, including accrued coupon interest.
 * @param settlement UTC settlement date.
 * @param maturity UTC maturity date.
 * @param couponRate Annual decimal coupon rate.
 * @param couponFrequency Coupons per year.
 * @param yieldRate Nominal annual or periodic decimal yield by `yieldConvention`.
 * @param options Redemption scale, day-count, end-of-month and yield conventions.
 * @returns Dirty price in `priceScale` units, or `NaN` for invalid inputs.
 */
export const bondDirtyPrice = (
	settlement: Date,
	maturity: Date,
	couponRate: DecimalLike,
	couponFrequency: number,
	yieldRate: DecimalLike,
	options: Omit<BondOptions, 'cleanPrice'> = {},
): number => {
	try {
		return dirtyPriceStrict(
			settlement,
			maturity,
			couponRate,
			couponFrequency,
			yieldRate,
			options,
		)
	} catch {
		return NaN
	}
}

/** Strictly calculates a dirty bond price. */
export const bondDirtyPriceStrict = (
	settlement: Date,
	maturity: Date,
	couponRate: DecimalLike,
	couponFrequency: number,
	yieldRate: DecimalLike,
	options: Omit<BondOptions, 'cleanPrice'> = {},
): number =>
	dirtyPriceStrict(
		settlement,
		maturity,
		couponRate,
		couponFrequency,
		yieldRate,
		options,
	)

/**
 * Calculates a clean bond price by subtracting accrued interest from the dirty price.
 * @returns Clean price in `priceScale` units, or `NaN` for invalid inputs.
 */
export const bondCleanPrice = (
	settlement: Date,
	maturity: Date,
	couponRate: DecimalLike,
	couponFrequency: number,
	yieldRate: DecimalLike,
	options: Omit<BondOptions, 'cleanPrice'> = {},
): number => {
	try {
		const dirty = dirtyPriceStrict(
			settlement,
			maturity,
			couponRate,
			couponFrequency,
			yieldRate,
			options,
		)
		const accrued = bondAccruedInterestStrict(
			settlement,
			maturity,
			couponRate,
			couponFrequency,
			options,
		)
		return new Decimal(dirty).minus(accrued).toNumber()
	} catch {
		return NaN
	}
}

/** Strictly calculates a clean bond price. */
export const bondCleanPriceStrict = (
	settlement: Date,
	maturity: Date,
	couponRate: DecimalLike,
	couponFrequency: number,
	yieldRate: DecimalLike,
	options: Omit<BondOptions, 'cleanPrice'> = {},
): number => {
	const dirty = dirtyPriceStrict(
		settlement,
		maturity,
		couponRate,
		couponFrequency,
		yieldRate,
		options,
	)
	const accrued = bondAccruedInterestStrict(
		settlement,
		maturity,
		couponRate,
		couponFrequency,
		options,
	)
	return new Decimal(dirty).minus(accrued).toNumber()
}

/**
 * Solves for bond yield from a dirty or clean price.
 * The default solver scans and finds sign-changing roots; `rootSelection`
 * controls one selected root while `roots` preserves every found root.
 * @returns A structured solver result. Invalid domains throw `FinancialError`.
 */
export const bondYtmStrict = (
	settlement: Date,
	maturity: Date,
	couponRate: DecimalLike,
	couponFrequency: number,
	price: DecimalLike,
	options: Omit<BondOptions, 'yieldRate'> = {},
	functionOptions: FunctionOptions = {},
): SolverResult => {
	assertFiniteNumber(price, 'INVALID_NUMBER', 'price')
	assertNonNegative(price, 'price')
	if (new Decimal(price).isZero()) {
		throw new FinancialError('INVALID_NUMBER', 'price must be positive')
	}
	const normalized = normalizeBondArguments(
		settlement,
		maturity,
		couponRate,
		couponFrequency,
		options as BondOptions,
	)
	const yieldConvention = normalized.yieldConvention
	const evaluate = (root: Decimal): Decimal =>
		new Decimal(
			dirtyPriceStrict(
				normalized.settlement,
				normalized.maturity,
				normalized.couponRate,
				normalized.couponFrequency,
				root,
				{
					...options,
					yieldConvention,
					redemptionValue: normalized.redemptionValue,
					priceScale: normalized.priceScale,
				},
			),
		).minus(price)
	return findRoots(evaluate, functionOptions)
}

/**
 * Calculates the selected bond YTM using the legacy compatibility API.
 * `price` is a dirty or clean price according to `priceKind`.
 * @returns Selected decimal YTM, or `NaN` if no valid root exists.
 */
export const bondYtm = (
	settlement: Date,
	maturity: Date,
	couponRate: DecimalLike,
	couponFrequency: number,
	price: DecimalLike,
	options: Omit<BondOptions, 'yieldRate'> = {},
	functionOptions: FunctionOptions = {},
): number => {
	try {
		const result = bondYtmStrict(
			settlement,
			maturity,
			couponRate,
			couponFrequency,
			price,
			options,
			functionOptions,
		)
		return result.converged && result.root !== null
			? new Decimal(result.root).toNumber()
			: NaN
	} catch {
		return NaN
	}
}
