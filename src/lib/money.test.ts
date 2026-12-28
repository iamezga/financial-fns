import { describe, expect, it } from 'vitest'
import moneyVectors from '../../tests/conformance/v1/money-formatting.json'
import { FinancialError } from '../core/errors'
import {
	formatMoney,
	formatMoneyStrict,
	quantizeStrict,
	roundStrict,
} from './money'

describe('money quantization and formatting', () => {
	it('matches independent rounding conformance vectors', () => {
		for (const vector of moneyVectors.rounding) {
			const result = quantizeStrict(vector.value, vector.scale, {
				roundingMode: vector.mode as any,
			})
			expect(result.toString()).toBe(vector.expected)
		}
	})

	it('preserves round compatibility behavior and supports strict rounding', () => {
		expect(roundStrict('135.155555', 2)).toBe(135.16)
		expect(roundStrict('-1.005', 2, { roundingMode: 'halfExpand' })).toBe(-1.01)
		expect(roundStrict('2.5', 0, { roundingMode: 'halfEven' })).toBe(2)
		expect(roundStrict('3.5', 0, { roundingMode: 'halfEven' })).toBe(4)
		expect(roundStrict(1.25, 2)).toBe(1.25)
		expect(
			quantizeStrict('0.001', 2, { roundingMode: 'trunc' }).toString(),
		).toBe('0')
	})

	it('supports all approved half modes and signed edge behavior', () => {
		expect(
			quantizeStrict('-1.25', 1, { roundingMode: 'ceil' }).toString(),
		).toBe('-1.2')
		expect(
			quantizeStrict('-1.25', 1, { roundingMode: 'floor' }).toString(),
		).toBe('-1.3')
		expect(
			quantizeStrict('-1.25', 1, { roundingMode: 'expand' }).toString(),
		).toBe('-1.3')
		expect(
			quantizeStrict('-1.25', 1, { roundingMode: 'trunc' }).toString(),
		).toBe('-1.2')
		expect(
			quantizeStrict('-1.25', 1, { roundingMode: 'halfCeil' }).toString(),
		).toBe('-1.2')
		expect(
			quantizeStrict('-1.25', 1, { roundingMode: 'halfFloor' }).toString(),
		).toBe('-1.3')
		expect(
			quantizeStrict('-1.25', 1, { roundingMode: 'halfExpand' }).toString(),
		).toBe('-1.3')
		expect(
			quantizeStrict('2.5', 0, { roundingMode: 'halfEven' }).toString(),
		).toBe('2')
		expect(
			quantizeStrict('3.5', 0, { roundingMode: 'halfEven' }).toString(),
		).toBe('4')
	})

	it('formats locale and currency values independently of tie rounding', () => {
		expect(
			formatMoneyStrict('1234.56', { locale: 'en-US', useGrouping: true }),
		).toBe('1,234.56')
		expect(
			formatMoneyStrict('1234.56', { locale: 'de-DE', useGrouping: false }),
		).toBe('1234,56')
		expect(
			formatMoneyStrict('1234.5', { locale: 'en-US', currency: 'USD' }),
		).toContain('1,234.50')
		expect(
			formatMoneyStrict('1234.5', { locale: 'en-US', currency: 'JPY' }),
		).toContain('1,235')
		expect(
			formatMoneyStrict('1234.5', { locale: 'en-US', currency: 'KWD' }),
		).toContain('1,234.500')
		expect(formatMoneyStrict('1234.5', { locale: 'en-US', scale: 3 })).toBe(
			'1,234.500',
		)
		expect(formatMoney('1234.56', { locale: 'en-US', scale: 'preserve' })).toBe(
			'1,234.56',
		)
		expect(
			formatMoneyStrict('1234.5', {
				locale: ['en-US'],
				currency: 'USD',
				currencyDisplay: 'code',
				scale: 'currency',
				useGrouping: false,
				signDisplay: 'negative',
			}),
		).toContain('1234.50')
		expect(formatMoneyStrict('0', { locale: 'en-US', scale: 0 })).toBe('0')
	})

	it('preserves readonly options and rejects invalid strict domains', () => {
		const options = Object.freeze({
			locale: Object.freeze(['en-US']) as readonly string[],
			scale: 2,
			useGrouping: true,
		})
		expect(formatMoneyStrict('12.345', options)).toContain('12.35')
		expect(formatMoney('NaN', options)).toBe('NaN')
		expect(() => quantizeStrict('NaN', 2)).toThrowError(FinancialError)
		expect(() => quantizeStrict('1.25', -1)).toThrowError(FinancialError)
		expect(() => quantizeStrict('1.25', 21)).toThrowError(FinancialError)
		expect(() =>
			quantizeStrict('1.25', 2, { roundingMode: <any>'unsupported' }),
		).toThrowError(FinancialError)
		expect(() =>
			formatMoneyStrict('1.25', { locale: 'not_a_locale' }),
		).toThrowError(FinancialError)
		expect(() => formatMoneyStrict('1.25', { locale: [] })).toThrowError(
			FinancialError,
		)
		expect(() => formatMoneyStrict('1.25', { currency: 'US' })).toThrowError(
			FinancialError,
		)
		expect(() => formatMoneyStrict('1.25', { currency: 'ZZZ' })).toThrowError(
			FinancialError,
		)
		expect(() => formatMoneyStrict('1.25', { scale: 'currency' })).toThrowError(
			FinancialError,
		)
		expect(() =>
			formatMoneyStrict('1.25', { scale: <any>'unsupported' }),
		).toThrowError(FinancialError)
		expect(() =>
			formatMoneyStrict('1.25', { currencyDisplay: 'code' }),
		).toThrowError(FinancialError)
		expect(formatMoney('Infinity', { locale: 'en-US' })).toBe('NaN')
	})
})
