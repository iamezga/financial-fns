import { Decimal, DecimalLike } from '../core/decimal'
import { FinancialError } from '../core/errors'

/** Standards-based decimal rounding modes supported by money APIs. */
export type RoundingMode =
	| 'ceil'
	| 'floor'
	| 'expand'
	| 'trunc'
	| 'halfCeil'
	| 'halfFloor'
	| 'halfExpand'
	| 'halfEven'

/** Configurable options for locale-aware money presentation. */
export interface MoneyFormatOptions {
	readonly locale?: string | readonly string[]
	readonly currency?: string
	readonly currencyDisplay?: 'symbol' | 'narrowSymbol' | 'code' | 'name'
	readonly scale?: number | 'currency' | 'preserve'
	readonly roundingMode?: RoundingMode
	readonly useGrouping?: boolean
	readonly signDisplay?: 'auto' | 'never' | 'exceptZero' | 'negative'
}

/** Options for exact decimal quantization. */
export interface QuantizeOptions {
	readonly roundingMode?: RoundingMode
}

const ROUNDING_MODES: readonly RoundingMode[] = [
	'ceil',
	'floor',
	'expand',
	'trunc',
	'halfCeil',
	'halfFloor',
	'halfExpand',
	'halfEven',
]

const assertRoundingMode = (roundingMode: RoundingMode): void => {
	if (!ROUNDING_MODES.includes(roundingMode)) {
		throw new FinancialError(
			'INVALID_ROUNDING_MODE',
			'Unsupported rounding mode',
			{ roundingMode },
		)
	}
}

const assertScale = (scale: number): void => {
	if (
		typeof scale !== 'number' ||
		!Number.isFinite(scale) ||
		!Number.isSafeInteger(scale) ||
		scale < 0 ||
		scale > 20
	) {
		throw new FinancialError(
			'INVALID_SCALE',
			'scale must be a safe integer from 0 through 20',
			{ scale },
		)
	}
}

const parseFiniteDecimal = (
	value: DecimalLike,
): {
	negative: boolean
	digits: bigint
	scale: number
	text: string
} => {
	const decimal = new Decimal(value)
	if (!decimal.isFinite()) {
		throw new FinancialError('INVALID_NUMBER', 'value must be finite', {
			value,
		})
	}
	const text = decimal.toString()
	const negative = text.startsWith('-')
	const unsigned = negative ? text.slice(1) : text
	const split = unsigned.split('.')
	const integer = split[0]
	const fraction = split.length === 2 ? split[1] : ''
	return {
		negative,
		digits: BigInt(`${integer}${fraction}`),
		scale: fraction.length,
		text,
	}
}

const reconstructDecimal = (
	negative: boolean,
	coefficient: bigint,
	scale: number,
): Decimal => {
	if (coefficient === 0n) return new Decimal(0)
	const absolute = coefficient.toString()
	let text: string
	if (scale === 0) {
		text = absolute
	} else {
		const digits = absolute.padStart(scale + 1, '0')
		text = `${digits.slice(0, -scale)}.${digits.slice(-scale)}`
	}
	return new Decimal(`${negative ? '-' : ''}${text}`)
}

/**
 * Strictly quantizes a finite decimal value to an explicit scale.
 *
 * Quantization is exact for decimal strings, bigint and `Decimal` inputs.
 * Numbers are parsed using the existing `Decimal` compatibility conversion.
 * The operation does not mutate the input or depend on locale settings.
 *
 * @param value Finite decimal-like value.
 * @param scale Decimal places from 0 through 20.
 * @param options Named rounding mode; defaults to `halfExpand`.
 * @returns Exact quantized `Decimal`.
 * @throws {FinancialError} For invalid values, scales or rounding modes.
 */
export const quantizeStrict = (
	value: DecimalLike,
	scale: number,
	options: QuantizeOptions = {},
): Decimal => {
	assertScale(scale)
	const roundingMode = options.roundingMode ?? 'halfExpand'
	assertRoundingMode(roundingMode)
	const parsed = parseFiniteDecimal(value)
	if (parsed.digits === 0n) return new Decimal(0)

	if (parsed.scale <= scale) {
		const coefficient = parsed.digits * 10n ** BigInt(scale - parsed.scale)
		return reconstructDecimal(parsed.negative, coefficient, scale)
	}

	const divisor = 10n ** BigInt(parsed.scale - scale)
	let quotient = parsed.digits / divisor
	const remainder = parsed.digits % divisor
	let increment = false

	if (roundingMode === 'ceil') {
		increment = remainder !== 0n && !parsed.negative
	} else if (roundingMode === 'floor') {
		increment = remainder !== 0n && parsed.negative
	} else if (roundingMode === 'expand') {
		increment = remainder !== 0n
	} else if (roundingMode === 'trunc') {
		increment = false
	} else if (roundingMode === 'halfCeil') {
		increment =
			remainder * 2n > divisor ||
			(remainder * 2n === divisor && !parsed.negative)
	} else if (roundingMode === 'halfFloor') {
		increment =
			remainder * 2n > divisor ||
			(remainder * 2n === divisor && parsed.negative)
	} else if (roundingMode === 'halfExpand') {
		increment = remainder * 2n >= divisor
	} else {
		increment =
			remainder * 2n > divisor ||
			(remainder * 2n === divisor && quotient % 2n !== 0n)
	}

	if (increment) quotient += 1n
	return reconstructDecimal(parsed.negative, quotient, scale)
}

/**
 * Adds strict decimal rounding to the compatibility `round()` API.
 * @param value Finite decimal-like value.
 * @param places Decimal places from 0 through 20.
 * @param options Named exact rounding mode.
 * @returns Quantized JavaScript number.
 * @throws {FinancialError} For invalid values, scales or rounding modes.
 */
export const roundStrict = (
	value: DecimalLike,
	places: number = 2,
	options: QuantizeOptions = {},
): number => quantizeStrict(value, places, options).toNumber()

const validateLocale = (
	locale: string | readonly string[] | undefined,
): string | string[] => {
	if (locale === undefined) return 'en-US'
	const locales = typeof locale === 'string' ? [locale] : [...locale]
	if (locales.length === 0) {
		throw new FinancialError(
			'INVALID_LOCALE',
			'locale must contain at least one locale',
			{ locale },
		)
	}
	try {
		new Intl.NumberFormat(locales)
		return locales
	} catch {
		throw new FinancialError(
			'INVALID_LOCALE',
			'locale must be a valid BCP 47 locale',
			{ locale },
		)
	}
}

const validateCurrency = (currency: string): string => {
	if (!/^[A-Za-z]{3}$/.test(currency)) {
		throw new FinancialError(
			'INVALID_CURRENCY',
			'currency must be a three-letter ISO code',
			{ currency },
		)
	}
	try {
		const normalized = currency.toUpperCase()
		const supportedValues = (
			Intl as typeof Intl & {
				supportedValuesOf: (key: 'currency') => string[]
			}
		).supportedValuesOf('currency')
		if (!supportedValues.includes(normalized)) {
			throw new FinancialError(
				'INVALID_CURRENCY',
				'currency is not a supported ISO 4217 code',
				{ currency },
			)
		}
		new Intl.NumberFormat('en-US', {
			style: 'currency',
			currency: currency.toUpperCase(),
		})
		return currency.toUpperCase()
	} catch {
		throw new FinancialError(
			'INVALID_CURRENCY',
			'currency is not supported by Intl',
			{ currency },
		)
	}
}

const resolveScale = (
	value: DecimalLike,
	options: MoneyFormatOptions,
): number => {
	if (options.scale === undefined) {
		if (options.currency) {
			const currency = validateCurrency(options.currency)
			const locale = validateLocale(options.locale)
			return new Intl.NumberFormat(locale, {
				style: 'currency',
				currency,
			}).resolvedOptions().minimumFractionDigits as number
		}
		return 2
	}
	if (typeof options.scale === 'number') {
		assertScale(options.scale)
		return options.scale
	}
	if (options.scale === 'preserve') {
		const parsed = parseFiniteDecimal(value)
		return parsed.scale
	}
	if (options.scale === 'currency') {
		if (!options.currency) {
			throw new FinancialError(
				'INVALID_OPTION',
				'scale: currency requires an explicit currency',
				{ scale: options.scale },
			)
		}
		const currency = validateCurrency(options.currency)
		const locale = validateLocale(options.locale)
		return new Intl.NumberFormat(locale, {
			style: 'currency',
			currency,
		}).resolvedOptions().minimumFractionDigits as number
	}
	throw new FinancialError('INVALID_SCALE', 'Unsupported scale', {
		scale: options.scale,
	})
}

/**
 * Strictly formats a finite decimal-like value for locale/currency presentation.
 *
 * Exact quantization happens before `Intl` formatting. `Intl` controls locale
 * presentation only and does not determine decimal tie rounding.
 *
 * @param value Finite decimal-like value.
 * @param options Locale, currency, scale, rounding and presentation options.
 * @returns Locale-formatted string.
 * @throws {FinancialError} For invalid values or presentation options.
 */
export const formatMoneyStrict = (
	value: DecimalLike,
	options: MoneyFormatOptions = {},
): string => {
	const locale = validateLocale(options.locale)
	const scale = resolveScale(value, options)
	const roundingMode = options.roundingMode ?? 'halfExpand'
	assertRoundingMode(roundingMode)
	const quantized = quantizeStrict(value, scale, { roundingMode })

	const numberFormatOptions: Intl.NumberFormatOptions = {
		minimumFractionDigits: scale,
		maximumFractionDigits: scale,
	}
	if (options.useGrouping !== undefined) {
		numberFormatOptions.useGrouping = options.useGrouping
	}
	if (options.signDisplay !== undefined) {
		numberFormatOptions.signDisplay =
			options.signDisplay as Intl.NumberFormatOptions['signDisplay']
	}
	if (options.currency) {
		numberFormatOptions.style = 'currency'
		numberFormatOptions.currency = validateCurrency(options.currency)
		if (options.currencyDisplay !== undefined) {
			numberFormatOptions.currencyDisplay = options.currencyDisplay
		}
	} else if (options.currencyDisplay !== undefined) {
		throw new FinancialError(
			'INVALID_OPTION',
			'currencyDisplay requires an explicit currency',
			{ currencyDisplay: options.currencyDisplay },
		)
	}

	const formatter = new Intl.NumberFormat(locale, numberFormatOptions)
	return (formatter as unknown as { format(value: string): string }).format(
		quantized.toString(),
	)
}

/**
 * Formats money using the legacy compatibility policy.
 * @returns Locale-formatted string, or `"NaN"` for invalid inputs.
 */
export const formatMoney = (
	value: DecimalLike,
	options: MoneyFormatOptions = {},
): string => {
	try {
		return formatMoneyStrict(value, options)
	} catch {
		return 'NaN'
	}
}
