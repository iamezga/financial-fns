import { describe, expect, it } from 'vitest'
import * as fc from 'fast-check'
import calendarVectors from '../../tests/conformance/v1/calendars.json'
import { FinancialError } from '../core/errors'
import {
	addCalendarBusinessDays,
	addCalendarBusinessDaysStrict,
	addCalendarMonths,
	addCalendarMonthsStrict,
	addCalendarYears,
	addCalendarYearsStrict,
	isCalendarBusinessDay,
	isCalendarBusinessDayStrict,
} from './calendars'

describe('UTC calendar helpers', () => {
	it('preserves deterministic UTC month and year invariants', () => {
		fc.assert(
			fc.property(
				fc.integer({ min: 2000, max: 2099 }),
				fc.integer({ min: 0, max: 11 }),
				fc.integer({ min: 1, max: 27 }),
				(year, month, day) => {
					const date = new Date(Date.UTC(year, month, day))
					const original = date.getTime()

					const twelveMonths = addCalendarMonthsStrict(date, 12)
					expect(twelveMonths.getUTCFullYear()).toBe(year + 1)
					expect(twelveMonths.getUTCMonth()).toBe(month)
					expect(twelveMonths.getUTCDate()).toBe(day)
					expect(date.getTime()).toBe(original)

					const previous = addCalendarMonthsStrict(twelveMonths, -12)
					expect(previous.toISOString()).toBe(date.toISOString())
				},
			),
			{ seed: 0x6a09e667, numRuns: 200 },
		)
	})

	it('matches independent calendar conformance vectors', () => {
		const vector = calendarVectors.vectors[0]
		const friday = new Date(`${vector.from}T12:30:00Z`)
		expect(
			isCalendarBusinessDay(friday, {
				holidays: [new Date(`${vector.holiday}T00:00:00Z`)],
			}),
		).toBe(false)
		expect(
			addCalendarBusinessDays(friday, 1, {
				holidays: [new Date(`${vector.holiday}T00:00:00Z`)],
			}).toISOString(),
		).toBe(`${vector.nextBusinessDay}T00:00:00.000Z`)

		expect(
			addCalendarMonths(new Date(`${vector.monthStart}T12:30:00Z`), 1, {
				endOfMonth: true,
				timezone: 'UTC',
			}).toISOString(),
		).toBe(`${vector.monthEnd}T00:00:00.000Z`)

		expect(
			addCalendarYears(new Date('2024-02-29T12:30:00Z'), 1).toISOString(),
		).toBe('2025-02-28T00:00:00.000Z')
	})

	it('supports custom weekends, holidays and UTC month arithmetic', () => {
		const sunday = new Date('2024-01-07T12:30:00Z')
		expect(isCalendarBusinessDayStrict(sunday)).toBe(false)
		expect(isCalendarBusinessDayStrict(sunday, { weekends: [0, 1, 6] })).toBe(
			false,
		)
		expect(
			isCalendarBusinessDayStrict(new Date('2024-01-08T00:00:00Z'), {
				weekends: [0, 6],
			}),
		).toBe(true)
		expect(
			addCalendarMonthsStrict(new Date('2024-01-31T12:30:00Z'), 1, {
				endOfMonth: true,
			}).toISOString(),
		).toBe('2024-02-29T00:00:00.000Z')
		expect(
			addCalendarMonthsStrict(
				new Date('2024-03-31T12:30:00Z'),
				-1,
			).toISOString(),
		).toBe('2024-02-29T00:00:00.000Z')
		expect(
			addCalendarMonthsStrict(
				new Date('2024-01-15T12:30:00Z'),
				1,
			).toISOString(),
		).toBe('2024-02-15T00:00:00.000Z')
		expect(
			addCalendarBusinessDaysStrict(new Date('2024-01-08T00:00:00Z'), -1, {
				weekends: [],
			}).toISOString(),
		).toBe('2024-01-07T00:00:00.000Z')
	})

	it('does not mutate caller-owned Date inputs', () => {
		const date = Object.freeze(new Date('2024-01-31T12:30:00Z'))
		const holiday = Object.freeze(new Date('2024-02-01T12:30:00Z'))
		const timestamp = date.getTime()
		const holidayTimestamp = holiday.getTime()
		expect(
			addCalendarMonths(date, 1, {
				holidays: [holiday],
				endOfMonth: true,
			}).getTime(),
		).toBe(new Date('2024-02-29T00:00:00Z').getTime())
		expect(date.getTime()).toBe(timestamp)
		expect(holiday.getTime()).toBe(holidayTimestamp)
	})

	it('preserves legacy and strict invalid-domain behavior', () => {
		expect(isCalendarBusinessDay(new Date('invalid'))).toBe(false)
		expect(addCalendarMonths(new Date('invalid'), 1).toString()).toBe(
			'Invalid Date',
		)
		expect(
			addCalendarYears(new Date('2024-01-01Z'), Number.NaN).toString(),
		).toBe('Invalid Date')
		expect(
			addCalendarBusinessDays(new Date('2024-01-01T00:00:00Z'), 1.5).toString(),
		).toBe('Invalid Date')

		expect(() => isCalendarBusinessDayStrict(new Date('invalid'))).toThrowError(
			FinancialError,
		)
		expect(() =>
			isCalendarBusinessDayStrict(new Date('2024-01-01T00:00:00Z'), {
				timezone: <any>'Europe/Madrid',
			}),
		).toThrowError(FinancialError)
		expect(() =>
			isCalendarBusinessDayStrict(new Date('2024-01-01T00:00:00Z'), {
				weekends: <any>[7],
			}),
		).toThrowError(FinancialError)
		expect(() =>
			isCalendarBusinessDayStrict(new Date('2024-01-01T00:00:00Z'), {
				holidays: [
					new Date('2024-01-02T00:00:00Z'),
					new Date('2024-01-02T12:00:00Z'),
				],
			}),
		).toThrowError(FinancialError)
		expect(() =>
			isCalendarBusinessDayStrict(new Date('2024-01-01T00:00:00Z'), {
				endOfMonth: <any>'yes',
			}),
		).toThrowError(FinancialError)
		expect(() =>
			addCalendarMonthsStrict(new Date('2024-01-01T00:00:00Z'), 1.5),
		).toThrowError(FinancialError)
		expect(() =>
			addCalendarYearsStrict(new Date('2024-01-01T00:00:00Z'), 1.5),
		).toThrowError(FinancialError)
		expect(() =>
			addCalendarBusinessDaysStrict(new Date('2024-01-01T00:00:00Z'), 1.5),
		).toThrowError(FinancialError)
	})
})
