import { FinancialError } from '../core/errors'
import { assertDate } from '../core/validation'

/**
 * Established day-count conventions supported by the public calendar API.
 */
export type DayCountConvention =
	| 'actual/365-fixed'
	| 'actual/360'
	| 'actual/actual-isda'
	| '30/360-us'
	| '30/360-eu'
	| '30e/360'

/** Options for calendar day-count calculations. */
export interface DayCountOptions {
	readonly convention?: DayCountConvention
}

const isLeapYear = (year: number): boolean =>
	(year % 4 === 0 && year % 100 !== 0) || year % 400 === 0

const isLastDayOfFebruary = (date: Date): boolean =>
	date.getUTCMonth() === 1 &&
	date.getUTCDate() === (isLeapYear(date.getUTCFullYear()) ? 29 : 28)

export const getDayCountConvention = (
	options: DayCountOptions = {},
): DayCountConvention => options.convention ?? 'actual/365-fixed'

export const assertDayCountConvention = (
	options: DayCountOptions = {},
): void => {
	const convention = getDayCountConvention(options)
	const supported: readonly DayCountConvention[] = [
		'actual/365-fixed',
		'actual/360',
		'actual/actual-isda',
		'30/360-us',
		'30/360-eu',
		'30e/360',
	]
	if (!supported.includes(convention)) {
		throw new FinancialError(
			'INVALID_NUMBER',
			'Unsupported day-count convention',
			{ convention },
		)
	}
}

const actualDays = (from: Date, to: Date): number =>
	(to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24)

const actualActualIsda = (from: Date, to: Date): number => {
	if (to.getTime() <= from.getTime()) {
		return actualDays(from, to)
	}
	let result = 0
	let cursor = new Date(from.getTime())
	while (cursor.getUTCFullYear() < to.getUTCFullYear()) {
		const yearEnd = new Date(Date.UTC(cursor.getUTCFullYear() + 1, 0, 1))
		const segmentEnd = yearEnd.getTime() < to.getTime() ? yearEnd : to
		const segmentStartTime = cursor.getTime()
		const segmentDays =
			(segmentEnd.getTime() - segmentStartTime) / (1000 * 60 * 60 * 24)
		const denominator = isLeapYear(cursor.getUTCFullYear()) ? 366 : 365
		result += segmentDays / denominator
		cursor = new Date(segmentEnd.getTime())
	}
	const denominator = isLeapYear(to.getUTCFullYear()) ? 366 : 365
	result +=
		(to.getTime() - cursor.getTime()) / (1000 * 60 * 60 * 24) / denominator
	return result
}

const thirty360 = (
	from: Date,
	to: Date,
	convention: DayCountConvention,
): number => {
	let d1 = from.getUTCDate()
	let d2 = to.getUTCDate()
	const m1 = from.getUTCMonth() + 1
	const m2 = to.getUTCMonth() + 1
	const y1 = from.getUTCFullYear()
	const y2 = to.getUTCFullYear()

	if (convention === '30/360-us') {
		if (isLastDayOfFebruary(from) && isLastDayOfFebruary(to)) {
			d1 = 30
			d2 = 30
		} else if (isLastDayOfFebruary(from)) d1 = 30
		else if (d2 === 31 && d1 >= 30) d2 = 30
		if (d1 === 31) d1 = 30
	} else if (convention === '30/360-eu') {
		d1 = Math.min(d1, 30)
		d2 = Math.min(d2, 30)
	} else {
		d1 = Math.min(d1, 30)
		d2 = Math.min(d2, 30)
	}

	const days = 360 * (y2 - y1) + 30 * (m2 - m1) + (d2 - d1)
	return days / 360
}

/** Strictly calculates elapsed days or a year fraction for one convention. */
export const dayCountFractionStrict = (
	from: Date,
	to: Date,
	options: DayCountOptions = {},
): number => {
	assertDate(from, 'from')
	assertDate(to, 'to')
	assertDayCountConvention(options)
	const convention = getDayCountConvention(options)

	if (to.getTime() < from.getTime()) {
		throw new FinancialError(
			'DATES_NOT_ASCENDING',
			'Ending date must not precede starting date',
		)
	}

	const days = actualDays(from, to)
	switch (convention) {
		case 'actual/365-fixed':
			return days / 365
		case 'actual/360':
			return days / 360
		case 'actual/actual-isda':
			return actualActualIsda(from, to)
		case '30/360-us':
		case '30/360-eu':
		case '30e/360':
			return thirty360(from, to, convention)
	}
}

/** Legacy day-count fraction: returns NaN for invalid inputs or conventions. */
export const dayCountFraction = (
	from: Date,
	to: Date,
	options: DayCountOptions = {},
): number => {
	try {
		return dayCountFractionStrict(from, to, options)
	} catch {
		return NaN
	}
}
