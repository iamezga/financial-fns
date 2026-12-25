import { describe, expect, it } from 'vitest'
import { Decimal } from './decimal'
import { FinancialError } from './errors'
import { bisect, findRoots } from './solvers'
import {
	assertAscendingDates,
	assertCashFlow,
	assertFiniteNumber,
	assertPositiveInteger,
	assertRateAboveMinusOne,
} from './validation'

describe('solver framework', () => {
	it('bisects a linear root', () => {
		const result = bisect(
			rate => new Decimal(rate).minus(0.25),
			new Decimal(-1),
			new Decimal(1),
		)
		expect(result.converged).toBe(true)
		expect(result.root).not.toBeNull()
		expect(result.status).toBe('converged')
	})

	it('reports exact lower and upper roots', () => {
		expect(
			bisect(rate => new Decimal(rate), new Decimal(0), new Decimal(1)).root,
		).toBe(0)
		expect(
			bisect(rate => new Decimal(rate).minus(1), new Decimal(0), new Decimal(1))
				.root,
		).toBe(1)
	})

	it('reports no bracket and invalid domains', () => {
		expect(
			bisect(rate => new Decimal(rate).add(1), new Decimal(0), new Decimal(1))
				.status,
		).toBe('no-bracket')
		expect(
			bisect(() => new Decimal('NaN'), new Decimal(0), new Decimal(1)).status,
		).toBe('invalid-domain')
		expect(
			bisect(() => new Decimal('Infinity'), new Decimal(0), new Decimal(1))
				.status,
		).toBe('invalid-domain')
	})

	it('reports max iterations', () => {
		const result = bisect(
			rate => new Decimal(rate).minus(0.25),
			new Decimal(-1),
			new Decimal(1),
			{
				maxIterations: 1,
				tolerance: { absolute: '1e-30', relative: '1e-30' },
			},
		)
		expect(result.status).toBe('max-iterations')
	})

	it('reports an invalid midpoint domain', () => {
		const result = bisect(
			rate => (rate.eq(0) ? new Decimal('NaN') : new Decimal(rate).minus(0.25)),
			new Decimal(-1),
			new Decimal(1),
		)
		expect(result.status).toBe('invalid-domain')
	})

	it('finds one root, multiple roots, and no roots', () => {
		expect(
			findRoots(rate => new Decimal(rate).minus(0.25), {
				initialGuess: 0.25,
			}).status,
		).toBe('converged')
		expect(
			findRoots(rate => new Decimal(rate).mul(new Decimal(rate).minus(0.5)), {
				initialGuess: 0,
				rootSelection: 'highest',
			}).status,
		).toBe('multiple-roots')
		expect(findRoots(() => new Decimal(1)).status).toBe('no-bracket')
	})

	it('supports all and first root selections', () => {
		const functionValue = (rate: Decimal) =>
			new Decimal(rate).mul(new Decimal(rate).minus(0.5))
		expect(
			findRoots(functionValue, { rootSelection: 'all' }).roots.length,
		).toBeGreaterThan(0)
		expect(
			findRoots(functionValue, { rootSelection: 'first', initialGuess: 0.5 })
				.root,
		).not.toBeNull()
		expect(findRoots(functionValue).root).not.toBeNull()
		expect(
			findRoots(functionValue, { rootSelection: 'lowest' }).root,
		).not.toBeNull()
		expect(
			findRoots(functionValue, {
				rootSelection: 'first',
				initialGuess: 0.3,
			}).root,
		).not.toBeNull()
		expect(
			findRoots(functionValue, {
				rootSelection: 'first',
				initialGuess: 0.75,
			}).root,
		).not.toBeNull()
	})

	it('handles bisect non-convergence while scanning roots', () => {
		const result = findRoots(rate =>
			rate.eq(0) ? new Decimal('NaN') : new Decimal(rate).minus(0.25),
		)
		expect(['no-bracket', 'converged', 'multiple-roots']).toContain(
			result.status,
		)
		const invalidMidpoint = findRoots(rate =>
			rate.eq(0.5) ? new Decimal('NaN') : new Decimal(rate).minus(0.25),
		)
		expect(invalidMidpoint.status).not.toBe('invalid-domain')
		const excludedRoot = findRoots(rate =>
			rate.eq(0.25) ? new Decimal('NaN') : new Decimal(rate).minus(0.25),
		)
		expect(['no-bracket', 'converged', 'multiple-roots']).toContain(
			excludedRoot.status,
		)
	})

	it('handles exact, infinite, and custom tolerance values', () => {
		expect(findRoots(() => new Decimal(0)).status).toBe('multiple-roots')
		expect(
			findRoots(rate =>
				rate.lessThan(-0.5)
					? new Decimal('NaN')
					: new Decimal(rate).minus(0.25),
			).status,
		).toBe('converged')
		expect(
			findRoots(rate =>
				rate.lessThan(-0.5)
					? new Decimal('Infinity')
					: new Decimal(rate).minus(0.25),
			).status,
		).not.toBe('invalid-domain')
		expect(findRoots(rate => rate.add(0.999999)).status).toBe('converged')
		expect(findRoots(() => new Decimal('Infinity')).status).toBe('no-bracket')
		expect(
			bisect(
				rate => new Decimal(rate).minus(0.25),
				new Decimal(-1),
				new Decimal(1),
				{
					tolerance: { absolute: '1e-12', relative: '1e-12' },
					maxIterations: 10,
				},
			).converged,
		).toBe(true)
	})

	it('validates finite numbers, cash flows, and dates', () => {
		expect(() => assertFiniteNumber(Infinity)).toThrowError(FinancialError)
		expect(() => assertFiniteNumber(1n)).not.toThrow()
		expect(() => assertFiniteNumber('1')).not.toThrow()
		expect(() => assertFiniteNumber('NaN')).toThrowError(FinancialError)
		expect(() => assertFiniteNumber(new Decimal('1'))).not.toThrow()
		expect(() => assertCashFlow([])).toThrowError(FinancialError)
		expect(() => assertCashFlow([Infinity])).toThrowError(FinancialError)
		expect(() =>
			assertAscendingDates([new Date('2024-01-01'), new Date('invalid')]),
		).toThrowError(FinancialError)
		expect(() =>
			assertAscendingDates([new Date('2024-02-01'), new Date('2024-01-01')]),
		).toThrowError(FinancialError)
		expect(() =>
			assertAscendingDates([new Date('2024-01-01'), new Date('2024-01-01')]),
		).toThrowError(FinancialError)
	})

	it('validates positive integers and rates above -1', () => {
		expect(() => assertPositiveInteger(0)).toThrowError(FinancialError)
		expect(() => assertPositiveInteger(1.5)).toThrowError(FinancialError)
		expect(() => assertPositiveInteger(Infinity)).toThrowError(FinancialError)
		expect(() => assertPositiveInteger('12')).not.toThrow()
		expect(() => assertPositiveInteger(12n)).not.toThrow()
		expect(() => assertPositiveInteger(new Decimal('12'))).not.toThrow()
		expect(() => assertPositiveInteger('12.5')).toThrowError(FinancialError)
		expect(() => assertPositiveInteger(12)).not.toThrow()
		expect(() => assertRateAboveMinusOne(-1)).toThrowError(FinancialError)
		expect(() => assertRateAboveMinusOne(Infinity)).toThrowError(FinancialError)
		expect(() => assertRateAboveMinusOne('-0.5')).not.toThrow()
		expect(() => assertRateAboveMinusOne(1n)).not.toThrow()
		expect(() => assertRateAboveMinusOne(new Decimal('0.1'))).not.toThrow()
		expect(() => assertRateAboveMinusOne(0)).not.toThrow()
	})
})
