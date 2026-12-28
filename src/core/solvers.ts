import { Decimal, DecimalLike } from './decimal'

/** Strategy for selecting a root when an equation has multiple solutions. */
export type RootSelection = 'first' | 'lowest' | 'highest' | 'all'

/** Solver tolerance, iteration and root-selection options. */
export interface FunctionOptions {
	readonly tolerance?: {
		readonly absolute: DecimalLike
		readonly relative: DecimalLike
	}
	readonly maxIterations?: number
	readonly initialGuess?: DecimalLike
	readonly rootSelection?: RootSelection
}

/** Structured result returned by strict and solver financial APIs. */
export interface SolverResult {
	readonly converged: boolean
	readonly iterations: number
	readonly residual: DecimalLike
	readonly root: DecimalLike | null
	readonly roots: readonly DecimalLike[]
	readonly status:
		| 'converged'
		| 'no-bracket'
		| 'max-iterations'
		| 'invalid-domain'
		| 'multiple-roots'
}

export type SolverFunction = (rate: Decimal) => Decimal

const SOLVER_DOMAIN_LOWER = '-0.999999'
const SOLVER_DOMAIN_UPPER = '10'
/** 1.x scan interval count; audit tuning, not a guarantee against missed roots. */
const SOLVER_SCAN_INTERVALS = 32

const toIterations = (options?: FunctionOptions): number =>
	options?.maxIterations && Number.isSafeInteger(options.maxIterations)
		? options.maxIterations
		: 50

const residualTolerance = (options?: FunctionOptions): Decimal => {
	const absolute = options?.tolerance?.absolute
		? new Decimal(options.tolerance.absolute)
		: new Decimal('1e-10')
	return absolute
}

const relativeTolerance = (options?: FunctionOptions): Decimal =>
	options?.tolerance?.relative
		? new Decimal(options.tolerance.relative)
		: new Decimal('1e-10')

/**
 * Finds one root by bisection within an existing sign-changing bracket.
 * Absolute tolerance is a residual magnitude; relative tolerance is multiplied
 * by the bracket scale. Both units are decimal magnitudes and default to 1e-10.
 * @param evaluate Financial equation whose root is being calculated.
 * @param lower Lower bracket bound.
 * @param upper Upper bracket bound.
 * @param options Solver tolerance and iteration limits.
 * @returns A structured result with convergence status and selected root.
 */
export const bisect = (
	evaluate: SolverFunction,
	lower: Decimal,
	upper: Decimal,
	options?: FunctionOptions,
): SolverResult => {
	const absoluteTolerance = residualTolerance(options)
	const relativeToleranceValue = relativeTolerance(options)
	const maxIterations = toIterations(options)
	let low = lower
	let high = upper
	let lowValue = evaluate(low)
	let highValue = evaluate(high)

	if (
		lowValue.isNaN() ||
		highValue.isNaN() ||
		lowValue.isInfinite() ||
		highValue.isInfinite()
	) {
		return {
			converged: false,
			iterations: 0,
			residual: 'NaN',
			root: null,
			roots: [],
			status: 'invalid-domain',
		}
	}

	if (lowValue.isZero()) {
		return {
			converged: true,
			iterations: 0,
			residual: 0,
			root: low.toNumber(),
			roots: [low.toNumber()],
			status: 'converged',
		}
	}
	if (highValue.isZero()) {
		return {
			converged: true,
			iterations: 0,
			residual: 0,
			root: high.toNumber(),
			roots: [high.toNumber()],
			status: 'converged',
		}
	}
	if (lowValue.isNegative() === highValue.isNegative()) {
		return {
			converged: false,
			iterations: 0,
			residual: lowValue.abs().toNumber(),
			root: null,
			roots: [],
			status: 'no-bracket',
		}
	}

	let midpoint = low
	let midpointValue = lowValue
	let iterations = 0
	for (; iterations < maxIterations; iterations += 1) {
		midpoint = low.add(high).div(2)
		midpointValue = evaluate(midpoint)
		if (midpointValue.isNaN() || midpointValue.isInfinite()) {
			return {
				converged: false,
				iterations: iterations + 1,
				residual: 'NaN',
				root: null,
				roots: [],
				status: 'invalid-domain',
			}
		}

		const residual = midpointValue.abs()
		const width = high.minus(low).abs()
		const scale = low.abs().greaterThan(high.abs()) ? low.abs() : high.abs()
		const widthTolerance = absoluteTolerance.add(
			relativeToleranceValue.mul(scale),
		)
		if (
			residual.lessThanOrEqualTo(absoluteTolerance) ||
			width.lessThanOrEqualTo(widthTolerance)
		) {
			return {
				converged: true,
				iterations: iterations + 1,
				residual: residual.toNumber(),
				root: midpoint.toNumber(),
				roots: [midpoint.toNumber()],
				status: 'converged',
			}
		}

		if (lowValue.isNegative() === midpointValue.isNegative()) {
			low = midpoint
			lowValue = midpointValue
		} else {
			high = midpoint
			highValue = midpointValue
		}
	}

	return {
		converged: false,
		iterations,
		residual: midpointValue.abs().toNumber(),
		root: null,
		roots: [],
		status: 'max-iterations',
	}
}

/**
 * Searches the financial rate domain for sign-changing roots.
 * The 1.x scan domain is [-0.999999, 10], divided into 32 intervals. These are
 * compatibility tuning values, not unlimited guarantees against missed roots.
 * `maxIterations` is the per-bracket bisection limit and defaults to 50.
 * @param evaluate Financial equation whose roots are being calculated.
 * @param options Root selection, initial guess and solver limits.
 * @returns A structured result containing all found roots and the selected root.
 */
export const findRoots = (
	evaluate: SolverFunction,
	options?: FunctionOptions,
): SolverResult => {
	const maxIterations = toIterations(options)
	const lower = new Decimal(SOLVER_DOMAIN_LOWER)
	const upper = new Decimal(SOLVER_DOMAIN_UPPER)
	const intervals = SOLVER_SCAN_INTERVALS
	const step = upper.minus(lower).div(intervals)
	const roots: number[] = []
	let solverIterations = 0
	let previous = lower
	let previousValue = evaluate(previous)

	if (previousValue.isZero()) {
		roots.push(previous.toNumber())
	}
	const zeroValue = evaluate(new Decimal(0))
	if (zeroValue.isZero()) {
		roots.push(0)
	}

	for (let index = 1; index <= intervals; index += 1) {
		const current = lower.add(step.mul(index))
		const currentValue = evaluate(current)
		if (currentValue.isNaN() || currentValue.isInfinite()) {
			previous = current
			previousValue = currentValue
			continue
		}
		if (currentValue.isZero()) {
			const value = current.toNumber()
			roots.push(value)
		} else if (
			!previousValue.isNaN() &&
			!previousValue.isInfinite() &&
			previousValue.isNegative() !== currentValue.isNegative()
		) {
			const result = bisect(evaluate, previous, current, {
				...options,
				maxIterations,
			})
			if (result.converged && result.root !== null) {
				const residual = new Decimal(result.residual)
				const bracketResidual = previousValue.abs().lessThan(currentValue.abs())
					? previousValue.abs()
					: currentValue.abs()
				if (
					residual.isFinite() &&
					residual.abs().lessThanOrEqualTo(bracketResidual)
				) {
					const value = new Decimal(result.root).toNumber()
					roots.push(value)
				}
			}
			solverIterations += result.iterations
		}
		previous = current
		previousValue = currentValue
	}

	const sortedRoots = [...new Set(roots)].sort((left, right) => left - right)
	if (sortedRoots.length === 0) {
		return {
			converged: false,
			iterations: solverIterations,
			residual: 'NaN',
			root: null,
			roots: [],
			status: 'no-bracket',
		}
	}

	const selection = options?.rootSelection ?? 'first'
	const selected =
		selection === 'highest'
			? sortedRoots[sortedRoots.length - 1]
			: selection === 'first'
				? selectClosestRoot(sortedRoots, options)
				: selection === 'all'
					? sortedRoots[0]
					: sortedRoots[0]

	return {
		converged: true,
		iterations: solverIterations,
		residual: evaluate(new Decimal(selected)).abs().toNumber(),
		root: selected,
		roots: sortedRoots,
		status: sortedRoots.length > 1 ? 'multiple-roots' : 'converged',
	}
}

const selectClosestRoot = (
	roots: readonly number[],
	options?: FunctionOptions,
): number => {
	if (options?.initialGuess === undefined) {
		return roots[0]
	}
	const guess = new Decimal(options.initialGuess).toNumber()
	return [...roots].sort(
		(left, right) => Math.abs(left - guess) - Math.abs(right - guess),
	)[0]
}
