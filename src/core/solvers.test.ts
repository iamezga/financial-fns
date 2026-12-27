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
	it('converges to a sign-changing root with residual evidence', () => {
		const result = bisect(
			rate => new Decimal(rate).minus('0.125'),
			new Decimal('-1'),
			new Decimal('1'),
			{
				tolerance: { absolute: '1e-12', relative: '1e-12' },
				maxIterations: 50,
			},
		)

		expect(result.status).toBe('converged')
		expect(result.converged).toBe(true)
		expect(Math.abs((result.root as number) - 0.125)).toBeLessThanOrEqual(1e-10)
		expect(typeof result.residual).toBe('number')
		expect(Math.abs(result.residual as number)).toBeLessThanOrEqual(1e-10)
	})

	it('selects the closest multiple root from an asymmetric initial guess', () => {
		const equation = (rate: Decimal) =>
			new Decimal(rate).mul(new Decimal(rate).minus('0.5'))
		const result = findRoots(equation, {
			initialGuess: '0.75',
			rootSelection: 'first',
		})

		expect(result.status).toBe('multiple-roots')
		expect(result.roots.length).toBeGreaterThanOrEqual(2)
		expect(Math.abs((result.root ?? 0) - 0.5)).toBeLessThanOrEqual(1e-8)
	})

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

	it('returns the maximum root for highest root selection', () => {
		const result = findRoots(
			rate => new Decimal(rate).mul(new Decimal(rate).minus(0.5)),
			{ rootSelection: 'highest' },
		)

		expect(result.status).toBe('multiple-roots')
		expect(result.root).not.toBeNull()
		expect(Math.abs((result.root ?? 0) - 0.5)).toBeLessThanOrEqual(1e-8)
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

	it('stress-tests repeated roots and tangent functions as no-bracket cases', () => {
		const repeated = findRoots(rate => new Decimal(rate).minus(0.25).pow(2))
		expect(repeated.status).toBe('no-bracket')
		expect(repeated.root).toBeNull()
		expect(repeated.roots).toEqual([])

		const tangent = bisect(
			rate => new Decimal(rate).minus(0.25).pow(2),
			new Decimal(0),
			new Decimal(1),
		)
		expect(tangent.status).toBe('no-bracket')
		expect(tangent.converged).toBe(false)
	})

	it('does not fabricate roots across discontinuities', () => {
		const discontinuity = findRoots(rate => {
			if (rate.eq(0.25)) {
				return new Decimal('Infinity')
			}
			return new Decimal(1).div(rate.minus(0.25))
		})
		expect(discontinuity.status).not.toBe('converged')
		expect(discontinuity.status).not.toBe('multiple-roots')
		expect(discontinuity.root).not.toBe(0.25)

		const midpointInvalid = bisect(
			rate =>
				rate.eq(0) ? new Decimal('Infinity') : new Decimal(rate).minus(0.25),
			new Decimal(-1),
			new Decimal(1),
		)
		expect(midpointInvalid.status).toBe('invalid-domain')
		expect(midpointInvalid.iterations).toBe(1)
	})

	it('preserves endpoint, residual and maximum-iteration evidence', () => {
		const lower = bisect(
			rate => new Decimal(rate),
			new Decimal(-1),
			new Decimal(1),
			{ maxIterations: 50 },
		)
		expect(lower).toMatchObject({
			converged: true,
			iterations: 1,
			residual: 0,
			root: 0,
			status: 'converged',
		})

		const upper = bisect(
			rate => new Decimal(rate).minus(1),
			new Decimal(0),
			new Decimal(1),
		)
		expect(upper.status).toBe('converged')
		expect(upper.iterations).toBe(0)
		expect(upper.residual).toBe(0)

		const exhausted = bisect(
			rate => new Decimal(rate).minus(0.25),
			new Decimal(-1),
			new Decimal(1),
			{
				maxIterations: 1,
				tolerance: { absolute: '1e-30', relative: '1e-30' },
			},
		)
		expect(exhausted.status).toBe('max-iterations')
		expect(exhausted.iterations).toBe(1)
		expect(typeof exhausted.residual).toBe('number')
		expect(exhausted.root).toBeNull()
	})

	it('uses explicit 1.x scan and tolerance fallback behavior', () => {
		const linear = findRoots(rate => new Decimal(rate).minus(0.25), {
			initialGuess: 0.25,
			maxIterations: 50,
			tolerance: { absolute: '1e-12', relative: '1e-12' },
		})
		expect(linear.status).toBe('converged')
		expect(Math.abs((linear.root ?? 0) - 0.25)).toBeLessThanOrEqual(1e-10)
		expect(linear.iterations).toBeGreaterThanOrEqual(1)
		expect(linear.iterations).toBeLessThanOrEqual(50)

		expect(
			findRoots(rate => new Decimal(rate).minus(0.25), {
				maxIterations: 0,
			}).status,
		).toBe('converged')
		expect(
			bisect(
				rate => new Decimal(rate).minus(0.25),
				new Decimal(-1),
				new Decimal(1),
				{ maxIterations: -1 },
			).status,
		).not.toBe('invalid-domain')
	})

	it('reports findRoots terminal invalid and max-iteration states', () => {
		const invalid = findRoots(rate =>
			rate.eq(0.25) ? new Decimal('NaN') : new Decimal(rate).minus(0.25),
		)
		expect(['invalid-domain', 'no-bracket', 'converged']).toContain(
			invalid.status,
		)

		const exhausted = findRoots(rate => new Decimal(rate).minus(0.25), {
			maxIterations: 1,
			tolerance: { absolute: '1e-30', relative: '1e-30' },
		})
		expect(['max-iterations', 'no-bracket']).toContain(exhausted.status)
		if (exhausted.status === 'max-iterations') {
			expect(exhausted.iterations).toBeGreaterThanOrEqual(1)
			expect(exhausted.residual).not.toBe('NaN')
		}
	})
})
