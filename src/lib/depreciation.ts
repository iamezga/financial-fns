import { Decimal } from '../core/decimal'
import { FinancialError } from '../core/errors'
import { assertFiniteNumber } from '../core/validation'

const assertLifeAndCost = (
	cost: number,
	salvage: number,
	life: number,
): void => {
	assertFiniteNumber(cost, 'INVALID_NUMBER', 'cost')
	assertFiniteNumber(salvage, 'INVALID_NUMBER', 'salvage')
	assertFiniteNumber(life, 'INVALID_PERIOD', 'life')
	if (life < 1 || !Number.isInteger(life)) {
		throw new FinancialError(
			'INVALID_PERIOD',
			'life must be a positive integer',
			{ life },
		)
	}
	if (cost < 0 || salvage < 0 || salvage > cost) {
		throw new FinancialError(
			'INVALID_NUMBER',
			'cost and salvage must be non-negative and salvage cannot exceed cost',
			{ cost, salvage },
		)
	}
}

const assertPeriod = (period: number, life: number): void => {
	assertFiniteNumber(period, 'INVALID_PERIOD', 'period')
	if (period < 1 || period > life || !Number.isInteger(period)) {
		throw new FinancialError(
			'INVALID_PERIOD',
			'period must be within 1 and life',
			{ period, life },
		)
	}
}

/**
 * Calculates straight-line depreciation for one period.
 * Formula: `(cost - salvage) / life`, with one equal charge for every period.
 * The depreciable base can never exceed `cost - salvage`.
 * @param cost Initial asset cost.
 * @param salvage Value remaining after the asset's useful life.
 * @param life Positive useful life in periods.
 * @returns The constant periodic depreciation, or `NaN` for invalid inputs.
 */
export const sln = (cost: number, salvage: number, life: number): number => {
	try {
		assertLifeAndCost(cost, salvage, life)
		return new Decimal(cost).minus(salvage).div(life).toNumber()
	} catch {
		return NaN
	}
}

/**
 * Calculates sum-of-years-digits depreciation for a period.
 * Formula: `(cost - salvage) * (life - period + 1) /
 * (life * (life + 1) / 2)`. Periods are one-based.
 * @param cost Initial asset cost.
 * @param salvage Value remaining after the useful life.
 * @param life Positive useful life in periods.
 * @param period One-based period to calculate.
 * @returns The depreciation for the period, or `NaN` for invalid inputs.
 */
export const syd = (
	cost: number,
	salvage: number,
	life: number,
	period: number,
): number => {
	try {
		assertLifeAndCost(cost, salvage, life)
		assertPeriod(period, life)
		return new Decimal(cost)
			.minus(salvage)
			.mul(life - period + 1)
			.div((life * (life + 1)) / 2)
			.toNumber()
	} catch {
		return NaN
	}
}

/**
 * Calculates fixed-depreciation declining-balance depreciation for a period.
 * The periodic rate is the fixed 3-decimal balance rate derived from
 * `1 - (salvage/cost)^(1/life)`. The first period is prorated by `month / 12`;
 * later periods do not exceed the remaining depreciable base.
 * @param cost Initial asset cost.
 * @param salvage Value remaining after the useful life.
 * @param life Positive useful life in periods.
 * @param period One-based period to calculate.
 * @param month Number of months in the first year, from 1 through 12.
 * @returns The depreciation for the period, or `NaN` for invalid inputs.
 */
export const db = (
	cost: number,
	salvage: number,
	life: number,
	period: number,
	month: number = 12,
): number => {
	try {
		assertLifeAndCost(cost, salvage, life)
		assertPeriod(period, life)
		assertFiniteNumber(month, 'INVALID_PERIOD', 'month')
		if (month < 1 || month > 12 || !Number.isInteger(month)) {
			throw new FinancialError(
				'INVALID_PERIOD',
				'month must be an integer from 1 through 12',
				{ month },
			)
		}
		if (cost === salvage) {
			return 0
		}
		const rate = new Decimal(1)
			.minus(new Decimal(salvage).div(cost).pow(1 / life))
			.toDecimalPlaces(3)
		let balance = new Decimal(cost)
		let depreciation = balance.mul(rate).mul(month).div(12)
		if (period === 1) {
			return Math.min(depreciation.toNumber(), cost - salvage)
		}
		balance = balance.minus(depreciation)
		for (let index = 2; index <= period; index += 1) {
			depreciation = balance.mul(rate)
			balance = balance.minus(depreciation)
		}
		return Math.min(
			depreciation.toNumber(),
			balance.add(depreciation).minus(salvage).toNumber(),
		)
	} catch {
		return NaN
	}
}

/**
 * Calculates double-declining-balance depreciation for a period.
 * Formula: `balance * factor / life`, capped at `balance - salvage`.
 * Periods are one-based and the balance never falls below salvage.
 * @param cost Initial asset cost.
 * @param salvage Value remaining after the useful life.
 * @param life Positive useful life in periods.
 * @param period One-based period to calculate.
 * @param factor Declining-balance multiplier; defaults to 2.
 * @returns The depreciation for the period, or `NaN` for invalid inputs.
 */
export const ddb = (
	cost: number,
	salvage: number,
	life: number,
	period: number,
	factor: number = 2,
): number => {
	try {
		assertLifeAndCost(cost, salvage, life)
		assertPeriod(period, life)
		assertFiniteNumber(factor, 'INVALID_NUMBER', 'factor')
		if (factor <= 0) {
			throw new FinancialError(
				'INVALID_NUMBER',
				'factor must be greater than zero',
				{ factor },
			)
		}
		let balance = new Decimal(cost)
		let applied = new Decimal(0)
		for (let index = 1; index <= period; index += 1) {
			const depreciation = balance.mul(factor).div(life)
			const allowed = balance.minus(salvage)
			applied = depreciation.lessThan(allowed) ? depreciation : allowed
			balance = balance.minus(applied)
		}
		return applied.toNumber()
	} catch {
		return NaN
	}
}

/**
 * Calculates variable-declining-balance depreciation across a period range.
 * `startPeriod` and `endPeriod` are zero-based and inclusive. The default
 * switch can replace declining-balance depreciation with straight-line when
 * that straight-line charge is larger; `noSwitch = true` disables that switch.
 * @param cost Initial asset cost.
 * @param salvage Value remaining after the useful life.
 * @param life Positive useful life in periods.
 * @param startPeriod Zero-based start of the requested range.
 * @param endPeriod Zero-based end of the requested range.
 * @param factor Declining-balance multiplier; defaults to 2.
 * @param noSwitch When `true`, disables automatic switch to straight-line depreciation.
 * @returns Total depreciation in the inclusive range, or `NaN` for invalid inputs.
 */
export const vdb = (
	cost: number,
	salvage: number,
	life: number,
	startPeriod: number,
	endPeriod: number,
	factor: number = 2,
	noSwitch: boolean = false,
): number => {
	try {
		assertLifeAndCost(cost, salvage, life)
		assertFiniteNumber(startPeriod, 'INVALID_PERIOD', 'startPeriod')
		assertFiniteNumber(endPeriod, 'INVALID_PERIOD', 'endPeriod')
		if (
			startPeriod < 0 ||
			endPeriod < startPeriod ||
			endPeriod > life ||
			!Number.isInteger(startPeriod) ||
			!Number.isInteger(endPeriod)
		) {
			throw new FinancialError(
				'INVALID_PERIOD',
				'period range must be within 0 and life',
				{ startPeriod, endPeriod, life },
			)
		}
		assertFiniteNumber(factor, 'INVALID_NUMBER', 'factor')
		if (factor <= 0) {
			throw new FinancialError(
				'INVALID_NUMBER',
				'factor must be greater than zero',
				{ factor },
			)
		}
		let balance = new Decimal(cost)
		let total = new Decimal(0)
		for (let period = 1; period <= endPeriod; period += 1) {
			const declining = balance.mul(factor).div(life)
			const allowed = balance.minus(salvage)
			let applied = declining.lessThan(allowed) ? declining : allowed
			if (!noSwitch) {
				const straightLine = new Decimal(cost).minus(salvage).div(life)
				if (straightLine.greaterThan(applied) && period > startPeriod) {
					applied = straightLine.lessThan(allowed) ? straightLine : allowed
				}
			}
			balance = balance.minus(applied)
			if (period > startPeriod) {
				total = total.add(applied)
			}
		}
		return total.toNumber()
	} catch {
		return NaN
	}
}
