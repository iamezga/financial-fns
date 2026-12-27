import { describe, expect, it } from 'vitest'
import dayCountVectors from '../../tests/conformance/v1/day-count.json'
import { FinancialError } from '../core/errors'
import { dayCountFraction, dayCountFractionStrict } from './dayCountConvention'

describe('day-count conventions', () => {
	it('matches the v1 day-count conformance vectors', () => {
		const vector = dayCountVectors.vectors[0]
		const from = new Date(`${vector.from}T00:00:00Z`)
		const to = new Date(`${vector.to}T00:00:00Z`)
		expect(dayCountFraction(from, to)).toBeCloseTo(
			vector['actual/365-fixed'],
			12,
		)
		expect(
			dayCountFraction(from, to, { convention: 'actual/360' }),
		).toBeCloseTo(vector['actual/360'], 12)
		expect(
			dayCountFraction(from, to, {
				convention: 'actual/actual-isda',
			}),
		).toBeCloseTo(vector['actual/actual-isda'], 12)
	})
	it('preserves actual/365-fixed as the compatibility default', () => {
		const from = new Date('2024-01-01T00:00:00Z')
		const to = new Date('2024-07-01T00:00:00Z')
		expect(dayCountFraction(from, to)).toBeCloseTo(182 / 365, 12)
		expect(dayCountFractionStrict(from, to)).toBeCloseTo(182 / 365, 12)
	})

	it('supports actual/360 and named 30/360 variants', () => {
		const from = new Date('2024-01-01T00:00:00Z')
		const to = new Date('2024-07-01T00:00:00Z')
		expect(
			dayCountFraction(from, to, { convention: 'actual/360' }),
		).toBeCloseTo(182 / 360, 12)
		expect(dayCountFraction(from, to, { convention: '30/360-us' })).toBeCloseTo(
			180 / 360,
			12,
		)
		expect(dayCountFraction(from, to, { convention: '30/360-eu' })).toBeCloseTo(
			180 / 360,
			12,
		)
		expect(dayCountFraction(from, to, { convention: '30e/360' })).toBeCloseTo(
			180 / 360,
			12,
		)
	})

	it('supports actual/actual ISDA across leap and non-leap years', () => {
		const same = new Date('2024-01-01T00:00:00Z')
		expect(
			dayCountFraction(same, same, {
				convention: 'actual/actual-isda',
			}),
		).toBe(0)
		expect(
			dayCountFraction(
				new Date('2023-01-01T00:00:00Z'),
				new Date('2025-01-01T00:00:00Z'),
				{ convention: 'actual/actual-isda' },
			),
		).toBeCloseTo(2, 12)
		expect(
			dayCountFraction(
				new Date('2024-01-01T00:00:00Z'),
				new Date('2025-01-01T00:00:00Z'),
				{ convention: 'actual/actual-isda' },
			),
		).toBeCloseTo(1, 12)
		expect(
			dayCountFraction(
				new Date('2024-01-01T00:00:00Z'),
				new Date('2024-07-01T00:00:00Z'),
				{ convention: 'actual/actual-isda' },
			),
		).toBeCloseTo(182 / 366, 12)
	})

	it('preserves 30/360 month-end adjustments', () => {
		expect(
			dayCountFraction(
				new Date('2024-01-31T00:00:00Z'),
				new Date('2024-02-29T00:00:00Z'),
				{ convention: '30/360-us' },
			),
		).toBeCloseTo(29 / 360, 12)
		expect(
			dayCountFraction(
				new Date('2024-02-29T00:00:00Z'),
				new Date('2024-02-29T00:00:00Z'),
				{ convention: '30/360-us' },
			),
		).toBe(0)
		expect(
			dayCountFraction(
				new Date('2024-04-30T00:00:00Z'),
				new Date('2024-07-31T00:00:00Z'),
				{ convention: '30/360-us' },
			),
		).toBeCloseTo(90 / 360, 12)
		expect(
			dayCountFraction(
				new Date('2023-02-28T00:00:00Z'),
				new Date('2023-03-30T00:00:00Z'),
				{ convention: '30/360-us' },
			),
		).toBeCloseTo(30 / 360, 12)
	})

	it('returns and throws according to legacy and strict policies', () => {
		expect(
			dayCountFraction(new Date('invalid'), new Date('2024-01-01T00:00:00Z')),
		).toBeNaN()
		expect(() =>
			dayCountFractionStrict(
				new Date('2024-02-01T00:00:00Z'),
				new Date('2024-01-01T00:00:00Z'),
				{ convention: 'actual/365-fixed' },
			),
		).toThrowError(FinancialError)
		expect(() =>
			dayCountFractionStrict(
				new Date('2024-01-01T00:00:00Z'),
				new Date('2024-07-01T00:00:00Z'),
				<any>{ convention: 'unsupported' },
			),
		).toThrowError(FinancialError)
	})
})
