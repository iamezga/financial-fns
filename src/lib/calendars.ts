import { FinancialError } from '../core/errors'
import { assertFiniteNumber } from '../core/validation'

/** Zero-based UTC weekday: 0 Sunday through 6 Saturday. */
export type FinancialCalendarWeekday = 0 | 1 | 2 | 3 | 4 | 5 | 6

/** UTC-only calendar policy for the Phase 6 public helpers. */
export type FinancialCalendarTimezone = 'UTC'

/** Explicit weekend, holiday and end-of-month calendar options. */
export interface FinancialCalendarOptions {
	readonly timezone?: FinancialCalendarTimezone
	readonly weekends?: readonly FinancialCalendarWeekday[]
	readonly holidays?: readonly Date[]
	readonly endOfMonth?: boolean
}

const copyUtcDay = (date: Date): Date =>
	new Date(
		Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
	)

const assertCalendarDate = (date: Date, name = 'date'): void => {
	if (!(date instanceof Date) || !Number.isFinite(date.getTime())) {
		throw new FinancialError('INVALID_DATE', `${name} must be a valid Date`, {
			[name]: date,
		})
	}
}

const normalizeOptions = (
	options: FinancialCalendarOptions = {},
): {
	weekends: ReadonlySet<FinancialCalendarWeekday>
	holidays: ReadonlySet<string>
	endOfMonth: boolean
} => {
	if (options.timezone !== undefined && options.timezone !== 'UTC') {
		throw new FinancialError('INVALID_NUMBER', 'timezone must be UTC', {
			timezone: options.timezone,
		})
	}
	const weekends = options.weekends ?? ([0, 6] as const)
	if (
		weekends.some(
			weekday => !Number.isInteger(weekday) || weekday < 0 || weekday > 6,
		)
	) {
		throw new FinancialError(
			'INVALID_NUMBER',
			'weekends must contain weekday values from 0 through 6',
			{ weekends },
		)
	}
	if (
		options.endOfMonth !== undefined &&
		typeof options.endOfMonth !== 'boolean'
	) {
		throw new FinancialError('INVALID_NUMBER', 'endOfMonth must be a boolean', {
			endOfMonth: options.endOfMonth,
		})
	}
	const holidays = new Set<string>()
	for (let index = 0; index < (options.holidays?.length ?? 0); index += 1) {
		const holiday = options.holidays![index]
		assertCalendarDate(holiday, `holidays[${index}]`)
		const key = copyUtcDay(holiday).toISOString()
		if (holidays.has(key)) {
			throw new FinancialError(
				'INVALID_DATE',
				'Duplicate holidays are not allowed',
				{ holiday },
			)
		}
		holidays.add(key)
	}
	return {
		weekends: new Set(weekends),
		holidays,
		endOfMonth: options.endOfMonth ?? false,
	}
}

const isHoliday = (date: Date, holidays: ReadonlySet<string>): boolean =>
	holidays.has(copyUtcDay(date).toISOString())

/**
 * Strictly reports whether a UTC calendar date is a business day.
 * The default policy uses Saturday/Sunday weekends and no holidays.
 * @param date UTC date to test.
 * @param options Explicit UTC timezone, weekends, holidays and end-of-month policy.
 * @returns True when the date is neither a weekend nor a holiday.
 * @throws {FinancialError} For invalid dates or calendar options.
 */
export const isCalendarBusinessDayStrict = (
	date: Date,
	options: FinancialCalendarOptions = {},
): boolean => {
	assertCalendarDate(date)
	const normalized = normalizeOptions(options)
	const utcDay = copyUtcDay(date)
	return (
		!normalized.weekends.has(utcDay.getUTCDay() as FinancialCalendarWeekday) &&
		!isHoliday(utcDay, normalized.holidays)
	)
}

/** Legacy compatibility API: returns false for invalid domains. */
export const isCalendarBusinessDay = (
	date: Date,
	options: FinancialCalendarOptions = {},
): boolean => {
	try {
		return isCalendarBusinessDayStrict(date, options)
	} catch {
		return false
	}
}

/**
 * Strictly adds signed calendar months to a UTC date.
 * By default, the day of month is preserved where possible. With
 * `endOfMonth: true`, every resulting month uses its month-end day.
 * @param date UTC starting date.
 * @param months Signed whole-month count.
 * @param options UTC/weekend/holiday/end-of-month calendar policy.
 * @returns A copied UTC date; caller-owned dates are never mutated.
 * @throws {FinancialError} For invalid dates, months or calendar options.
 */
export const addCalendarMonthsStrict = (
	date: Date,
	months: number,
	options: FinancialCalendarOptions = {},
): Date => {
	assertCalendarDate(date)
	assertFiniteNumber(months, 'INVALID_PERIOD', 'months')
	if (!Number.isSafeInteger(months)) {
		throw new FinancialError(
			'INVALID_PERIOD',
			'months must be a safe integer',
			{ months },
		)
	}
	const normalized = normalizeOptions(options)
	const source = copyUtcDay(date)
	const wasEndOfMonth =
		source.getUTCDate() ===
		new Date(
			Date.UTC(source.getUTCFullYear(), source.getUTCMonth() + 1, 0),
		).getUTCDate()
	const absoluteMonth =
		source.getUTCFullYear() * 12 + source.getUTCMonth() + months
	const year = Math.floor(absoluteMonth / 12)
	const month = ((absoluteMonth % 12) + 12) % 12
	const useEndOfMonth = normalized.endOfMonth || wasEndOfMonth
	const day = useEndOfMonth
		? new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
		: Math.min(
				source.getUTCDate(),
				new Date(Date.UTC(year, month + 1, 0)).getUTCDate(),
			)
	return new Date(Date.UTC(year, month, day))
}

/** Legacy compatibility API: returns an invalid Date for invalid inputs. */
export const addCalendarMonths = (
	date: Date,
	months: number,
	options: FinancialCalendarOptions = {},
): Date => {
	try {
		return addCalendarMonthsStrict(date, months, options)
	} catch {
		return new Date('invalid')
	}
}

/**
 * Strictly adds whole calendar years to a UTC date.
 * Leap-day inputs use the month-end rule for February; caller dates are copied.
 */
export const addCalendarYearsStrict = (
	date: Date,
	years: number,
	options: FinancialCalendarOptions = {},
): Date => {
	assertFiniteNumber(years, 'INVALID_PERIOD', 'years')
	if (!Number.isSafeInteger(years)) {
		throw new FinancialError('INVALID_PERIOD', 'years must be a safe integer', {
			years,
		})
	}
	return addCalendarMonthsStrict(date, years * 12, options)
}

/** Legacy compatibility API for whole calendar-year arithmetic. */
export const addCalendarYears = (
	date: Date,
	years: number,
	options: FinancialCalendarOptions = {},
): Date => {
	try {
		return addCalendarYearsStrict(date, years, options)
	} catch {
		return new Date('invalid')
	}
}

/**
 * Strictly adds signed business days using explicit weekend and holiday policy.
 * @param date UTC starting date.
 * @param businessDays Signed whole-number of business days.
 * @param options Explicit calendar policy.
 * @returns Copied UTC result date.
 * @throws {FinancialError} For invalid dates, counts or calendar options.
 */
export const addCalendarBusinessDaysStrict = (
	date: Date,
	businessDays: number,
	options: FinancialCalendarOptions = {},
): Date => {
	assertCalendarDate(date)
	assertFiniteNumber(businessDays, 'INVALID_PERIOD', 'businessDays')
	if (!Number.isSafeInteger(businessDays)) {
		throw new FinancialError(
			'INVALID_PERIOD',
			'businessDays must be a safe integer',
			{ businessDays },
		)
	}
	const normalized = normalizeOptions(options)
	let cursor = copyUtcDay(date)
	let remaining = Math.abs(businessDays)
	const direction = businessDays >= 0 ? 1 : -1
	while (remaining > 0) {
		cursor = new Date(
			Date.UTC(
				cursor.getUTCFullYear(),
				cursor.getUTCMonth(),
				cursor.getUTCDate() + direction,
			),
		)
		if (
			!normalized.weekends.has(
				cursor.getUTCDay() as FinancialCalendarWeekday,
			) &&
			!isHoliday(cursor, normalized.holidays)
		) {
			remaining -= 1
		}
	}
	return cursor
}

/** Legacy compatibility API for signed business-day arithmetic. */
export const addCalendarBusinessDays = (
	date: Date,
	businessDays: number,
	options: FinancialCalendarOptions = {},
): Date => {
	try {
		return addCalendarBusinessDaysStrict(date, businessDays, options)
	} catch {
		return new Date('invalid')
	}
}
