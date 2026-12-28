export type DecimalLike = string | number | bigint | Decimal

type DecimalState =
	| {
			readonly kind: 'finite'
			readonly coefficient: bigint
			readonly scale: number
	  }
	| { readonly kind: 'zero'; readonly coefficient: 0n; readonly scale: 0 }
	| { readonly kind: 'nan' }
	| { readonly kind: 'infinite'; readonly negative: boolean }

/**
 * Fixed decimal working precision used for division and transcendental state.
 * It is an implementation budget, not a public unlimited-precision promise.
 */
const DECIMAL_WORKING_PRECISION = 40

/**
 * Maximum number of terms or odd divisors in the transcendental series loops.
 * Unit: series terms/iterations.
 */
const TRANSCENDENTAL_SERIES_LIMIT = 200

/**
 * Increment threshold at which logarithmic and exponential series stop.
 * Unit: absolute decimal magnitude.
 */
const TRANSCENDENTAL_CONVERGENCE_EXPONENT = DECIMAL_WORKING_PRECISION - 2

const pow10 = (exponent: number): bigint => 10n ** BigInt(exponent)

const normalizeFinite = (
	coefficient: bigint,
	scale: number,
): { coefficient: bigint; scale: number } => {
	let normalizedCoefficient = coefficient
	let normalizedScale = scale

	if (normalizedCoefficient === 0n) {
		return { coefficient: 0n, scale: 0 }
	}

	while (normalizedScale > 0 && normalizedCoefficient % 10n === 0n) {
		normalizedCoefficient /= 10n
		normalizedScale -= 1
	}

	return { coefficient: normalizedCoefficient, scale: normalizedScale }
}

const parseDecimal = (value: DecimalLike): DecimalState => {
	if (value instanceof Decimal) {
		return value.state
	}
	if (typeof value === 'bigint') {
		return { kind: 'finite', coefficient: value, scale: 0 }
	}

	const text = typeof value === 'number' ? String(value) : value.trim()
	if (text === '' || text.toLowerCase() === 'nan') {
		return { kind: 'nan' }
	}
	if (text === 'Infinity' || text === '+Infinity') {
		return { kind: 'infinite', negative: false }
	}
	if (text === '-Infinity') {
		return { kind: 'infinite', negative: true }
	}

	const match =
		/^([+-]?)(?:(\d+)(?:\.(\d*))?|\.(\d+))(?:[eE]([+-]?\d+))?$/.exec(text)
	if (!match) {
		return { kind: 'nan' }
	}

	const sign = match[1] === '-' ? -1n : 1n
	const integer = match[2] ?? '0'
	const fraction = match[3] ?? match[4] ?? ''
	const exponent = match[5] ? Number(match[5]) : 0
	const digits = `${integer}${fraction}`.replace(/^0+(?=\d)/, '')
	let coefficient = BigInt(digits) * sign
	let scale = fraction.length - exponent
	if (scale < 0) {
		coefficient *= pow10(-scale)
		scale = 0
	}
	const normalized = normalizeFinite(coefficient, scale)
	return normalized.coefficient === 0n
		? { kind: 'zero', coefficient: 0n, scale: 0 }
		: { kind: 'finite', ...normalized }
}

const align = (
	left: { coefficient: bigint; scale: number },
	right: { coefficient: bigint; scale: number },
) => {
	const scale = Math.max(left.scale, right.scale)
	return {
		scale,
		leftCoefficient: left.coefficient * pow10(scale - left.scale),
		rightCoefficient: right.coefficient * pow10(scale - right.scale),
	}
}

const roundQuotient = (numerator: bigint, denominator: bigint): bigint => {
	const negative = numerator < 0n !== denominator < 0n
	const absoluteNumerator = numerator < 0n ? -numerator : numerator
	const absoluteDenominator = denominator < 0n ? -denominator : denominator
	const quotient = absoluteNumerator / absoluteDenominator
	const remainder = absoluteNumerator % absoluteDenominator
	let rounded = quotient
	if (remainder * 2n >= absoluteDenominator) {
		rounded += 1n
	}
	return negative ? -rounded : rounded
}

/**
 * Internal arbitrary-precision decimal implementation backed by integers.
 * Supports exact parsing and deterministic financial arithmetic.
 *
 * Public exact-number consumers should use `DecimalLike` inputs and keep
 * `toString()` as the canonical exact representation. `toNumber()` is an
 * explicit compatibility conversion and may lose precision or overflow.
 * @param value Exact string, number, bigint or Decimal input.
 * @example
 * ```ts
 * new Decimal('0.1').add('0.2').toString() // '0.3'
 * ```
 */
export class Decimal {
	readonly state: DecimalState

	constructor(value: DecimalLike = 0) {
		this.state = parseDecimal(value)
	}

	private static fromFinite(coefficient: bigint, scale: number): Decimal {
		const normalized = normalizeFinite(coefficient, scale)
		return new Decimal(`${normalized.coefficient}e-${normalized.scale}`)
	}

	add(other: DecimalLike): Decimal {
		if (this.state.kind !== 'finite' && this.state.kind !== 'zero') {
			return new Decimal(
				this.state.kind === 'infinite'
					? this.state.negative
						? '-Infinity'
						: 'Infinity'
					: 'NaN',
			)
		}
		const otherDecimal = new Decimal(other)
		if (
			otherDecimal.state.kind !== 'finite' &&
			otherDecimal.state.kind !== 'zero'
		) {
			return otherDecimal
		}

		const left =
			this.state.kind === 'zero' ? { coefficient: 0n, scale: 0 } : this.state
		const right =
			otherDecimal.state.kind === 'zero'
				? { coefficient: 0n, scale: 0 }
				: otherDecimal.state
		const aligned = align(left, right)
		return Decimal.fromFinite(
			aligned.leftCoefficient + aligned.rightCoefficient,
			aligned.scale,
		)
	}

	plus(other: DecimalLike): Decimal {
		return this.add(other)
	}

	minus(other: DecimalLike): Decimal {
		return this.add(new Decimal(other).mul(-1))
	}

	sub(other: DecimalLike): Decimal {
		return this.minus(other)
	}

	mul(other: DecimalLike): Decimal {
		if (this.isNaN() || new Decimal(other).isNaN()) {
			return new Decimal('NaN')
		}
		if (!this.isFinite() || !new Decimal(other).isFinite()) {
			if (this.isZero() || new Decimal(other).isZero()) {
				return new Decimal('NaN')
			}
			const negative = this.isNegative() !== new Decimal(other).isNegative()
			return new Decimal(negative ? '-Infinity' : 'Infinity')
		}

		const right = new Decimal(other)
		const left =
			this.state.kind === 'finite'
				? this.state
				: ({ coefficient: 0n, scale: 0 } as const)
		const rightState =
			right.state.kind === 'finite'
				? right.state
				: ({ coefficient: 0n, scale: 0 } as const)
		return Decimal.fromFinite(
			left.coefficient * rightState.coefficient,
			left.scale + rightState.scale,
		)
	}

	div(other: DecimalLike): Decimal {
		const denominator = new Decimal(other)
		if (this.isNaN() || denominator.isNaN() || denominator.isZero()) {
			return new Decimal('NaN')
		}
		if (!this.isFinite() || !denominator.isFinite()) {
			return new Decimal('NaN')
		}
		if (this.isZero()) {
			return new Decimal(0)
		}

		const numerator = this.state as {
			kind: 'finite'
			coefficient: bigint
			scale: number
		}
		const divisor = denominator.state as {
			kind: 'finite'
			coefficient: bigint
			scale: number
		}
		const scaleDifference = divisor.scale - numerator.scale
		const quotientScale = DECIMAL_WORKING_PRECISION + scaleDifference
		const coefficient =
			quotientScale >= 0
				? roundQuotient(
						numerator.coefficient * pow10(quotientScale),
						divisor.coefficient,
					)
				: roundQuotient(
						numerator.coefficient,
						divisor.coefficient * pow10(-quotientScale),
					)
		return Decimal.fromFinite(coefficient, DECIMAL_WORKING_PRECISION)
	}

	pow(exponent: DecimalLike): Decimal {
		const exponentDecimal = new Decimal(exponent)
		if (this.isNaN() || exponentDecimal.isNaN()) {
			return new Decimal('NaN')
		}
		if (this.isZero()) {
			return exponentDecimal.isZero() ? new Decimal(1) : new Decimal(0)
		}
		if (exponentDecimal.isInteger()) {
			const integerExponent = Number(exponentDecimal.toString())
			if (!Number.isSafeInteger(integerExponent)) {
				return new Decimal('NaN')
			}
			if (integerExponent === 0) {
				return new Decimal(1)
			}
			if (integerExponent < 0) {
				return new Decimal(1).div(this.pow(-integerExponent))
			}

			let base = new Decimal(this)
			let result = new Decimal(1)
			let remaining = integerExponent
			while (remaining > 0) {
				if (remaining % 2 === 1) {
					result = result.mul(base)
				}
				base = base.mul(base)
				remaining = Math.floor(remaining / 2)
			}
			return result
		}

		if (this.isNegative()) {
			return new Decimal('NaN')
		}
		return this.naturalLogarithm().mul(exponentDecimal).exp()
	}

	abs(): Decimal {
		if (this.isNaN()) {
			return new Decimal('NaN')
		}
		if (this.isInfinite()) {
			return new Decimal('Infinity')
		}
		if (this.state.kind === 'finite') {
			return Decimal.fromFinite(
				this.state.coefficient < 0n
					? -this.state.coefficient
					: this.state.coefficient,
				this.state.scale,
			)
		}
		return new Decimal(0)
	}

	naturalLogarithm(): Decimal {
		if (this.isNaN() || this.isZero() || this.isNegative()) {
			return new Decimal('NaN')
		}
		if (this.isInfinite()) {
			return new Decimal('Infinity')
		}

		let value = new Decimal(this)
		let powerOfTwo = 0
		while (value.greaterThan(2)) {
			value = value.div(2)
			powerOfTwo += 1
		}
		while (value.lessThan(0.5)) {
			value = value.mul(2)
			powerOfTwo -= 1
		}

		const y = value.minus(1).div(value.add(1))
		const ySquared = y.mul(y)
		let term = y
		let sum = y
		for (let divisor = 3; divisor < TRANSCENDENTAL_SERIES_LIMIT; divisor += 2) {
			term = term.mul(ySquared)
			const next = term.div(divisor)
			const previous = sum
			sum = sum.add(next)
			if (
				sum
					.minus(previous)
					.abs()
					.lessThan(`1e-${TRANSCENDENTAL_CONVERGENCE_EXPONENT}`)
			) {
				break
			}
		}
		const logarithm = sum.mul(2)
		const ln2 = new Decimal(2).naturalLogarithmWithoutRange()
		return logarithm.add(ln2.mul(powerOfTwo))
	}

	private naturalLogarithmWithoutRange(): Decimal {
		const y = this.minus(1).div(this.add(1))
		const ySquared = y.mul(y)
		let term = y
		let sum = y
		for (let divisor = 3; divisor < TRANSCENDENTAL_SERIES_LIMIT; divisor += 2) {
			term = term.mul(ySquared)
			const previous = sum
			sum = sum.add(term.div(divisor))
			if (
				sum
					.minus(previous)
					.abs()
					.lessThan(`1e-${TRANSCENDENTAL_CONVERGENCE_EXPONENT}`)
			) {
				break
			}
		}
		return sum.mul(2)
	}

	exp(): Decimal {
		if (this.isNaN()) {
			return new Decimal('NaN')
		}
		if (this.isNegative()) {
			return new Decimal(1).div(this.abs().exp())
		}
		const ln2 = new Decimal(2).naturalLogarithmWithoutRange()
		const asNumber = this.toNumber()
		const ln2Number = ln2.toNumber()
		const multiples = Math.floor(asNumber / ln2Number)
		const remainder = this.minus(ln2.mul(multiples))

		let term = new Decimal(1)
		let sum = new Decimal(1)
		for (let index = 1; index < TRANSCENDENTAL_SERIES_LIMIT; index += 1) {
			term = term.mul(remainder).div(index)
			const previous = sum
			sum = sum.add(term)
			if (
				sum
					.minus(previous)
					.abs()
					.lessThan(`1e-${TRANSCENDENTAL_CONVERGENCE_EXPONENT}`)
			) {
				break
			}
		}
		return sum.mul(new Decimal(2).pow(multiples))
	}

	toDecimalPlaces(places: number): Decimal {
		if (!Number.isInteger(places) || places < 0) {
			return new Decimal('NaN')
		}
		if (this.state.kind === 'nan') {
			return new Decimal('NaN')
		}
		if (this.state.kind === 'infinite') {
			return new Decimal(this.state.negative ? '-Infinity' : 'Infinity')
		}
		if (this.state.kind === 'zero') {
			return new Decimal(0)
		}

		const value = this.state
		if (value.scale <= places) {
			return Decimal.fromFinite(
				value.coefficient * pow10(places - value.scale),
				places,
			)
		}

		const divisor = pow10(value.scale - places)
		const rounded = roundQuotient(value.coefficient, divisor)
		return Decimal.fromFinite(rounded, places)
	}

	toNumber(): number {
		if (this.state.kind === 'nan') {
			return Number.NaN
		}
		if (this.state.kind === 'infinite') {
			return this.state.negative
				? Number.NEGATIVE_INFINITY
				: Number.POSITIVE_INFINITY
		}
		if (this.state.kind === 'zero') {
			return 0
		}
		return Number(this.toString())
	}

	toString(): string {
		if (this.state.kind === 'nan') {
			return 'NaN'
		}
		if (this.state.kind === 'infinite') {
			return this.state.negative ? '-Infinity' : 'Infinity'
		}
		if (this.state.kind === 'zero') {
			return '0'
		}
		const negative = this.state.coefficient < 0n
		const absolute = negative ? -this.state.coefficient : this.state.coefficient
		const digits = absolute.toString().padStart(this.state.scale + 1, '0')
		const unscaled =
			this.state.scale === 0
				? digits
				: `${digits.slice(0, -this.state.scale)}.${digits.slice(-this.state.scale)}`
		return `${negative ? '-' : ''}${unscaled}`
	}

	isZero(): boolean {
		return (
			this.state.kind === 'zero' ||
			(this.state.kind === 'finite' && this.state.coefficient === 0n)
		)
	}

	isNaN(): boolean {
		return this.state.kind === 'nan'
	}

	isFinite(): boolean {
		return this.state.kind === 'finite' || this.state.kind === 'zero'
	}

	isNegative(): boolean {
		return (
			(this.state.kind === 'finite' && this.state.coefficient < 0n) ||
			(this.state.kind === 'infinite' && this.state.negative)
		)
	}

	isInfinite(): boolean {
		return this.state.kind === 'infinite'
	}

	isInteger(): boolean {
		if (this.state.kind === 'zero') {
			return true
		}
		if (this.state.kind !== 'finite') {
			return false
		}
		return (
			this.state.scale === 0 ||
			this.state.coefficient % pow10(this.state.scale) === 0n
		)
	}

	greaterThan(other: DecimalLike): boolean {
		return this.comparedTo(other) > 0
	}

	lessThan(other: DecimalLike): boolean {
		return this.comparedTo(other) < 0
	}

	lessThanOrEqualTo(other: DecimalLike): boolean {
		return this.comparedTo(other) <= 0
	}

	eq(other: DecimalLike): boolean {
		return this.comparedTo(other) === 0
	}

	comparedTo(other: DecimalLike): number {
		const right = new Decimal(other)
		if (this.isNaN() || right.isNaN()) {
			return Number.NaN
		}
		if (this.isInfinite() || right.isInfinite()) {
			if (this.isInfinite() && right.isInfinite()) {
				return this.isNegative() === right.isNegative()
					? 0
					: this.isNegative()
						? -1
						: 1
			}
			return this.isInfinite()
				? this.isNegative()
					? -1
					: 1
				: right.isNegative()
					? 1
					: -1
		}

		const leftState =
			this.state.kind === 'zero'
				? { coefficient: 0n, scale: 0 }
				: (this.state as { coefficient: bigint; scale: number })
		const rightState =
			right.state.kind === 'zero'
				? { coefficient: 0n, scale: 0 }
				: (right.state as { coefficient: bigint; scale: number })
		const aligned = align(leftState, rightState)
		return aligned.leftCoefficient === aligned.rightCoefficient
			? 0
			: aligned.leftCoefficient > aligned.rightCoefficient
				? 1
				: -1
	}
}
