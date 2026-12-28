import { describe, expect, it } from 'vitest'
import { dayCountByDateTime } from './dayCountByDateTime'

describe('daysCountByDateTime', () => {
	it('does not mutate Date instances', () => {
		const from = new Date('2022-12-08T22:00:00Z')
		const to = new Date('2022-12-18T22:30:00Z')
		const fromTime = from.getTime()
		const toTime = to.getTime()

		expect(dayCountByDateTime(from, to)).toBeGreaterThan(10)
		expect(from.getTime()).toBe(fromTime)
		expect(to.getTime()).toBe(toTime)
	})
	it('returns NaN for invalid dates', () => {
		expect(
			dayCountByDateTime(new Date('invalid'), new Date('2022-12-09')),
		).toBeNaN()
	})
	it('Should be less than 1 (0.71)', () => {
		expect(
			dayCountByDateTime(
				new Date('2022-12-08 22:00:00'),
				new Date('2022-12-09 15:00:00'),
			),
		).toBeLessThan(1)
	})
	it('Should be 10', () => {
		expect(
			dayCountByDateTime(
				new Date('2022-12-08 22:00:00'),
				new Date('2022-12-18 22:00:00'),
			),
		).toBe(10)
	})
	it('Should be 10', () => {
		expect(
			dayCountByDateTime(
				new Date('2022-12-08 22:00:00'),
				new Date('2022-12-18 22:00:10'),
			),
		).toBe(10)
	})
	it('Should be greater than 10', () => {
		expect(
			dayCountByDateTime(
				new Date('2022-12-08 22:00:00'),
				new Date('2022-12-18 22:30:00'),
			),
		).toBeGreaterThan(10)
	})
	it('Should be -5', () => {
		expect(
			dayCountByDateTime(
				new Date('2022-03-04 22:00:00'),
				new Date('2022-02-27 22:00:00'),
			),
		).toBe(-5)
	})
	it('Should be 5 (abs=true', () => {
		expect(
			dayCountByDateTime(
				new Date('2022-03-04 22:00:00'),
				new Date('2022-02-27 22:00:00'),
				true,
			),
		).toBe(5)
	})
})
