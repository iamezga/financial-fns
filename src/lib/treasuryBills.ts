import { Decimal, DecimalLike } from '../core/decimal'
import { FinancialError } from '../core/errors'
import { assertFiniteNumber, assertDate } from '../core/validation'

/** Annual day-count basis used for treasury-bill yield calculations. */
export type TreasuryBillYearBasis = 360 | 365

/** Named conventions for treasury-bill discount, investment and money-market yields. */
export interface TreasuryBillOptions {
	readonly yearBasis: TreasuryBillYearBasis
	readonly redemptionValue?: DecimalLike
}

const copyDate = (date: Date): Date => new Date(date.getTime())

const elapsedActualDays = (settlement: Date, maturity: Date): number => {
	assertDate(settlement, 'settlement')
	assertDate(maturity, 'maturity')
	const settlementTime = copyDate(settlement).getTime()
	const maturityTime = copyDate(maturity).getTime()
	if (maturityTime <= settlementTime) {
		throw new FinancialError(
			'DATES_NOT_ASCENDING',
			'Maturity must be after settlement',
		)
	}
	return (maturityTime - settlementTime) / (1000 * 60 * 60 * 24)
}

const assertTreasuryBillPrice = (price: DecimalLike, name: string): Decimal => {
	assertFiniteNumber(price, 'INVALID_NUMBER', name)
	const value = new Decimal(price)
	if (value.isNegative() || value.isZero()) {
		throw new FinancialError('INVALID_NUMBER', `${name} must be positive`, {
			[name]: price,
		})
	}
	return value
}

const normalizeTreasuryBillArguments = (
	settlement: Date,
	maturity: Date,
	price: DecimalLike,
	options: TreasuryBillOptions,
): {
	days: number
	price: Decimal
	redemption: Decimal
	yearBasis: TreasuryBillYearBasis
} => {
	const days = elapsedActualDays(settlement, maturity)
	const priceValue = assertTreasuryBillPrice(price, 'price')
	if (options.yearBasis !== 360 && options.yearBasis !== 365) {
		throw new FinancialError('INVALID_NUMBER', 'yearBasis must be 360 or 365', {
			yearBasis: options.yearBasis,
		})
	}
	const redemption = new Decimal(options.redemptionValue ?? 100)
	if (
		redemption.isNegative() ||
		redemption.isZero() ||
		redemption.isNaN() ||
		redemption.isInfinite()
	) {
		throw new FinancialError(
			'INVALID_NUMBER',
			'redemptionValue must be a positive finite number',
			{ redemptionValue: options.redemptionValue },
		)
	}
	return {
		days,
		price: priceValue,
		redemption,
		yearBasis: options.yearBasis,
	}
}

/**
 * Calculates a Treasury-bill bank-discount rate.
 *
 * Formula: `(redemption - price) / redemption * yearBasis / actualDays`.
 * The result is a discount rate, not an investment or money-market yield.
 *
 * @param settlement UTC settlement date.
 * @param maturity UTC maturity date after settlement.
 * @param price Bill price per the selected redemption scale.
 * @param options Settlement/maturity dates, redemption scale and explicit 360/365 basis.
 * @returns Discount rate, or `NaN` for invalid inputs.
 */
export const treasuryBillDiscountRate = (
	settlement: Date,
	maturity: Date,
	price: DecimalLike,
	options: TreasuryBillOptions,
): number => {
	try {
		return treasuryBillDiscountRateStrict(settlement, maturity, price, options)
	} catch {
		return NaN
	}
}

/** Strictly calculates a Treasury-bill bank-discount rate. */
export const treasuryBillDiscountRateStrict = (
	settlement: Date,
	maturity: Date,
	price: DecimalLike,
	options: TreasuryBillOptions,
): number => {
	const values = normalizeTreasuryBillArguments(
		settlement,
		maturity,
		price,
		options,
	)
	return values.redemption
		.minus(values.price)
		.div(values.redemption)
		.mul(values.yearBasis)
		.div(values.days)
		.toNumber()
}

/**
 * Calculates a Treasury-bill investment yield using the selected 360/365 basis.
 *
 * Formula: `(redemption - price) / price * yearBasis / actualDays`.
 *
 * @returns Investment yield, or `NaN` for invalid inputs.
 */
export const treasuryBillInvestmentYield = (
	settlement: Date,
	maturity: Date,
	price: DecimalLike,
	options: TreasuryBillOptions,
): number => {
	try {
		return treasuryBillInvestmentYieldStrict(
			settlement,
			maturity,
			price,
			options,
		)
	} catch {
		return NaN
	}
}

/** Strictly calculates a Treasury-bill investment yield. */
export const treasuryBillInvestmentYieldStrict = (
	settlement: Date,
	maturity: Date,
	price: DecimalLike,
	options: TreasuryBillOptions,
): number => {
	const values = normalizeTreasuryBillArguments(
		settlement,
		maturity,
		price,
		options,
	)
	return values.redemption
		.minus(values.price)
		.div(values.price)
		.mul(values.yearBasis)
		.div(values.days)
		.toNumber()
}

/**
 * Calculates a Treasury-bill money-market yield on an explicit 360-day basis.
 *
 * Formula: `(redemption - price) / price * 360 / actualDays`.
 * This is intentionally separate from discount rate and investment yield.
 *
 * @returns Money-market yield, or `NaN` for invalid inputs.
 */
export const treasuryBillMoneyMarketYield = (
	settlement: Date,
	maturity: Date,
	price: DecimalLike,
	options: TreasuryBillOptions,
): number => {
	try {
		return treasuryBillMoneyMarketYieldStrict(
			settlement,
			maturity,
			price,
			options,
		)
	} catch {
		return NaN
	}
}

/** Strictly calculates a Treasury-bill money-market yield. */
export const treasuryBillMoneyMarketYieldStrict = (
	settlement: Date,
	maturity: Date,
	price: DecimalLike,
	options: TreasuryBillOptions,
): number => {
	const values = normalizeTreasuryBillArguments(
		settlement,
		maturity,
		price,
		options,
	)
	return values.redemption
		.minus(values.price)
		.div(values.price)
		.mul(360)
		.div(values.days)
		.toNumber()
}
