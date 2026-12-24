import { Decimal } from '../core/decimal'
import { round } from './round'
/**
 * Count days between two dates without time
 * @param from
 * @param to
 * @param abs
 * @returns integer
 */
export const dayCountByDate = (
	from: Date,
	to: Date,
	abs: boolean = false,
): number => {
	if (
		!(from instanceof Date) ||
		!(to instanceof Date) ||
		!Number.isFinite(from.getTime()) ||
		!Number.isFinite(to.getTime())
	) {
		return NaN
	}
	const normalizedFrom = new Date(from.getTime())
	const normalizedTo = new Date(to.getTime())
	const difference = round(
		new Decimal(normalizedTo.setUTCHours(0, 0, 0, 0))
			.minus(new Decimal(normalizedFrom.setUTCHours(0, 0, 0, 0)))
			.div(1000 * 60 * 60 * 24)
			.toNumber(),
		0,
	)
	return abs ? Math.abs(difference) : difference
}
