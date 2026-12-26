import { describe, expect, it } from 'vitest'
import { Decimal } from './decimal'

describe('Decimal', () => {
	it('provides exact string and explicit number conversion contracts', () => {
		const exact = new Decimal('0.1').add('0.2')
		expect(exact.toString()).toBe('0.3')
		expect(exact.toNumber()).toBe(0.3)
		expect(new Decimal('1e100').toString()).toBe('1' + '0'.repeat(100))
		expect(new Decimal('1e100').toNumber()).toBe(1e100)
	})
	it('handles non-finite operands', () => {
		expect(new Decimal('-Infinity').add(1).toString()).toBe('-Infinity')
		expect(new Decimal('+Infinity').add(1).toString()).toBe('Infinity')
		expect(new Decimal(1).add('Infinity').toString()).toBe('Infinity')
		expect(new Decimal(1).add('-Infinity').toString()).toBe('-Infinity')
		expect(new Decimal(1).mul('NaN').isNaN()).toBe(true)
		expect(new Decimal('NaN').add(1).isNaN()).toBe(true)
	})
	it('parses decimal-like values exactly', () => {
		expect(new Decimal('1.2300').toString()).toBe('1.23')
		expect(new Decimal('-12.5').toString()).toBe('-12.5')
		expect(new Decimal('.25').toString()).toBe('0.25')
		expect(new Decimal('1e-3').toString()).toBe('0.001')
		expect(new Decimal('1e3').toString()).toBe('1000')
		expect(new Decimal(1000n).toString()).toBe('1000')
		expect(new Decimal(-0).toString()).toBe('0')
		expect(new Decimal('bad').isNaN()).toBe(true)
		expect(new Decimal('').isNaN()).toBe(true)
		expect(new Decimal(Infinity).isFinite()).toBe(false)
		expect(new Decimal(-Infinity).isNegative()).toBe(true)
		expect(new Decimal('+Infinity').toString()).toBe('Infinity')
		expect(new Decimal('-Infinity').toString()).toBe('-Infinity')
		expect(new Decimal('12.30.4').isNaN()).toBe(true)
	})

	it('reproduces decimal precision and parser edge inventory', () => {
		expect(new Decimal('1e40').toString()).toBe('1' + '0'.repeat(40))
		expect(new Decimal('1e-40').toString()).toBe('0.' + '0'.repeat(39) + '1')
		expect(new Decimal('  +.2500  ').toString()).toBe('0.25')
		expect(new Decimal('1e+3').toString()).toBe('1000')
		expect(new Decimal('1e').isNaN()).toBe(true)
		expect(new Decimal('12e-').isNaN()).toBe(true)
		expect(new Decimal('Infinity').toString()).toBe('Infinity')
		expect(new Decimal('-Infinity').toString()).toBe('-Infinity')
		expect(new Decimal('NaN').isNaN()).toBe(true)

		const oneThird = new Decimal(1).div(3)
		expect(oneThird.toString()).toBe('0.' + '3'.repeat(40))
		expect(oneThird.toDecimalPlaces(6).toString()).toBe('0.333333')
		expect(new Decimal('1.005').toDecimalPlaces(2).toString()).toBe('1.01')
		expect(new Decimal('-1.005').toDecimalPlaces(2).toString()).toBe('-1.01')
	})

	it('adds, subtracts, multiplies and divides decimal values', () => {
		expect(new Decimal('0.1').add('0.2').toString()).toBe('0.3')
		expect(new Decimal('1.5').minus('0.25').toString()).toBe('1.25')
		expect(new Decimal('1.2').mul('3.4').toString()).toBe('4.08')
		expect(new Decimal('1').div('8').toString()).toBe('0.125')
		expect(new Decimal('1').div('3').toDecimalPlaces(6).toString()).toBe(
			'0.333333',
		)
		expect(new Decimal('-1').div('3').toDecimalPlaces(6).toString()).toBe(
			'-0.333333',
		)
		expect(new Decimal(0).div(2).toString()).toBe('0')
		expect(new Decimal('1').div(0).isNaN()).toBe(true)
		expect(new Decimal('Infinity').add(1).toString()).toBe('Infinity')
		expect(new Decimal('-Infinity').add(1).toString()).toBe('-Infinity')
		expect(new Decimal('Infinity').mul(2).toString()).toBe('Infinity')
		expect(new Decimal('-Infinity').mul(2).toString()).toBe('-Infinity')
		expect(new Decimal('Infinity').mul(0).isNaN()).toBe(true)
		expect(new Decimal('Infinity').div(2).isNaN()).toBe(true)
		expect(new Decimal(2).mul('Infinity').toString()).toBe('Infinity')
		expect(new Decimal(2).div('Infinity').isNaN()).toBe(true)
	})

	it('supports integer and fractional powers', () => {
		expect(new Decimal('1.5').pow(3).toDecimalPlaces(6).toString()).toBe(
			'3.375',
		)
		expect(new Decimal('2').pow(-3).toDecimalPlaces(6).toString()).toBe('0.125')
		expect(new Decimal('2').pow('0.5').toDecimalPlaces(6).toString()).toBe(
			'1.414214',
		)
		expect(
			new Decimal('0.1')
				.div(12)
				.add(1)
				.pow(12)
				.minus(1)
				.toDecimalPlaces(12)
				.toString(),
		).toBe('0.104713067441')
		expect(new Decimal(0).pow(0).toString()).toBe('1')
		expect(new Decimal(0).pow(2).toString()).toBe('0')
		expect(new Decimal(-2).pow(2).isNaN()).toBe(true)
		expect(new Decimal('NaN').pow(2).isNaN()).toBe(true)
		expect(new Decimal(2).pow('NaN').isNaN()).toBe(true)
		expect(new Decimal(2).pow('1e100').isNaN()).toBe(true)
		expect(new Decimal(1).pow(-2).toString()).toBe('1')
	})

	it('supports logarithms and exponentials', () => {
		expect(
			new Decimal('10').naturalLogarithm().toDecimalPlaces(6).toString(),
		).toBe('2.302585')
		expect(
			new Decimal('0.5').naturalLogarithm().toDecimalPlaces(6).toString(),
		).toBe('-0.693147')
		expect(
			new Decimal('0.1').naturalLogarithm().toDecimalPlaces(6).toString(),
		).toBe('-2.302585')
		expect(new Decimal('1').exp().toDecimalPlaces(6).toString()).toBe(
			'2.718282',
		)
		expect(new Decimal('-1').exp().toDecimalPlaces(6).toString()).toBe(
			'0.367879',
		)
		expect(new Decimal(0).naturalLogarithm().isNaN()).toBe(true)
		expect(new Decimal(-1).naturalLogarithm().isNaN()).toBe(true)
		expect(new Decimal('Infinity').naturalLogarithm().toString()).toBe(
			'Infinity',
		)
		expect(new Decimal('NaN').exp().isNaN()).toBe(true)
	})

	it('rounds, compares and converts values', () => {
		expect(new Decimal('1.005').toDecimalPlaces(2).toString()).toBe('1.01')
		expect(new Decimal('-1.005').toDecimalPlaces(2).toString()).toBe('-1.01')
		expect(new Decimal('1.2').toDecimalPlaces(3).toString()).toBe('1.2')
		expect(new Decimal('1.005').toDecimalPlaces(-1).isNaN()).toBe(true)
		expect(new Decimal('NaN').toDecimalPlaces(2).isNaN()).toBe(true)
		expect(new Decimal('Infinity').toDecimalPlaces(2).isInfinite()).toBe(true)
		expect(new Decimal('-Infinity').toDecimalPlaces(2).isInfinite()).toBe(true)
		expect(new Decimal('NaN').toString()).toBe('NaN')
		expect(new Decimal('-2').abs().toString()).toBe('2')
		expect(new Decimal('NaN').abs().isNaN()).toBe(true)
		expect(new Decimal(0).abs().toString()).toBe('0')
		expect(new Decimal('Infinity').abs().toString()).toBe('Infinity')
		expect(new Decimal('Infinity').greaterThan(1)).toBe(true)
		expect(new Decimal('-Infinity').lessThan(1)).toBe(true)
		expect(new Decimal('Infinity').eq('Infinity')).toBe(true)
		expect(new Decimal('-Infinity').eq('Infinity')).toBe(false)
		expect(new Decimal('Infinity').comparedTo('-Infinity')).toBe(1)
		expect(new Decimal('-Infinity').comparedTo('Infinity')).toBe(-1)
		expect(new Decimal('1').comparedTo('Infinity')).toBe(-1)
		expect(new Decimal('1').comparedTo('-Infinity')).toBe(1)
		expect(new Decimal('Infinity').comparedTo('1')).toBe(1)
		expect(new Decimal('1.0').eq('1')).toBe(true)
		expect(new Decimal('NaN').comparedTo(1)).toBeNaN()
		expect(new Decimal('2').greaterThan('1')).toBe(true)
		expect(new Decimal('1').lessThan('2')).toBe(true)
		expect(new Decimal('1.25').toNumber()).toBe(1.25)
		expect(new Decimal('NaN').toNumber()).toBeNaN()
		expect(new Decimal('-Infinity').toNumber()).toBe(-Infinity)
		expect(new Decimal('Infinity').toNumber()).toBe(Infinity)
	})

	it('reports integer, zero, finite and special states', () => {
		expect(new Decimal(0).isZero()).toBe(true)
		expect(new Decimal('2.0').isInteger()).toBe(true)
		expect(new Decimal('2.5').isInteger()).toBe(false)
		expect(new Decimal('Infinity').isInfinite()).toBe(true)
		expect(new Decimal('Infinity').isFinite()).toBe(false)
		expect(new Decimal('NaN').isNaN()).toBe(true)
		expect(new Decimal('2.5').isInteger()).toBe(false)
		expect(new Decimal('Infinity').isInteger()).toBe(false)
		expect(new Decimal('NaN').isInteger()).toBe(false)
		expect(new Decimal('1').plus('2').toString()).toBe('3')
		expect(new Decimal('5').sub('2').toString()).toBe('3')
	})
})
