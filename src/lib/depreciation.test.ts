import { describe, expect, it } from 'vitest'
import depreciationVectors from '../../tests/conformance/v1/depreciation.json'
import { db, ddb, sln, syd, vdb } from './depreciation'

describe('depreciation', () => {
	it('matches independent depreciation conformance vectors', () => {
		const straight = depreciationVectors.vectors[0]
		expect(sln(straight.cost, straight.salvage, straight.life)).toBeCloseTo(
			straight.expected,
			12,
		)

		const sydVector = depreciationVectors.vectors[1]
		expect(
			syd(sydVector.cost, sydVector.salvage, sydVector.life, sydVector.period),
		).toBeCloseTo(sydVector.expected, 12)

		const ddbVector = depreciationVectors.vectors[2]
		expect(
			ddb(ddbVector.cost, ddbVector.salvage, ddbVector.life, ddbVector.period),
		).toBeCloseTo(ddbVector.expected, 12)

		const floorVector = depreciationVectors.vectors[3]
		expect(
			db(
				floorVector.cost,
				floorVector.salvage,
				floorVector.life,
				floorVector.period,
			),
		).toBe(floorVector.expected)

		const vdbVector = depreciationVectors.vectors[4]
		expect(
			vdb(
				vdbVector.cost,
				vdbVector.salvage,
				vdbVector.life,
				vdbVector.startPeriod,
				vdbVector.endPeriod,
				vdbVector.factor,
				vdbVector.noSwitch,
			),
		).toBe(vdbVector.expected)
	})

	it('documents and covers salvage and period edge boundaries', () => {
		expect(sln(100, 100, 5)).toBe(0)
		expect(sln(100, 0, 5)).toBe(20)
		expect(syd(100, 20, 5, 1)).toBeCloseTo(26.6666666667, 8)
		expect(syd(100, 20, 5, 5)).toBeCloseTo(5.3333333333, 8)
		expect(ddb(100, 20, 5, 5)).toBeCloseTo(0, 12)
		expect(db(100, 99, 5, 1, 12)).toBeGreaterThanOrEqual(0)
		expect(db(100, 99, 5, 5, 12)).toBeLessThanOrEqual(1)
		expect(vdb(100, 20, 5, 5, 5)).toBeCloseTo(0, 12)
		expect(vdb(100, 20, 5, 0, 5, 2, false)).toBeGreaterThanOrEqual(80)
	})
	it('calculates straight-line and sum-of-years-digits depreciation', () => {
		expect(sln(1000, 100, 5)).toBe(180)
		expect(syd(1000, 100, 5, 1)).toBeCloseTo(300)
		expect(syd(1000, 100, 5, 5)).toBeCloseTo(60)
	})

	it('calculates declining-balance and DDB depreciation', () => {
		expect(db(1000, 100, 5, 1)).toBeCloseTo(369, 1)
		expect(db(1000, 100, 5, 2)).toBeGreaterThan(0)
		expect(ddb(1000, 100, 5, 1)).toBeCloseTo(400)
		expect(ddb(1000, 100, 5, 2)).toBeCloseTo(240)
		expect(ddb(100, 20, 5, 5)).toBeGreaterThanOrEqual(0)
		expect(db(100, 100, 5, 1)).toBe(0)
	})

	it('calculates VDB ranges and supports no-switch mode', () => {
		expect(vdb(1000, 100, 5, 0, 1)).toBeGreaterThan(0)
		expect(vdb(1000, 100, 5, 1, 3)).toBeGreaterThan(0)
		expect(vdb(1000, 100, 5, 0, 2, 2, true)).toBeGreaterThan(0)
		expect(vdb(100, 20, 5, 0, 5)).toBeGreaterThan(0)
		expect(vdb(100, 99, 5, 0, 5)).toBeGreaterThan(0)
	})

	it('returns NaN for invalid depreciation inputs', () => {
		expect(sln(-1, 100, 5)).toBeNaN()
		expect(sln(100, 101, 5)).toBeNaN()
		expect(sln(100, 20, 0)).toBeNaN()
		expect(syd(100, 20, 5, 6)).toBeNaN()
		expect(db(100, 20, 5, 1, 13)).toBeNaN()
		expect(db(100, 20, 5, 1, 0)).toBeNaN()
		expect(db(100, 20, 5, 0)).toBeNaN()
		expect(ddb(100, 20, 5, 1, 0)).toBeNaN()
		expect(ddb(100, 20, 5, 0)).toBeNaN()
		expect(vdb(100, 20, 5, -1, 2)).toBeNaN()
		expect(vdb(100, 20, 5, 3, 2)).toBeNaN()
		expect(vdb(100, 20, 5, 0, 6)).toBeNaN()
		expect(vdb(100, 20, 5, 0, 2, 0)).toBeNaN()
	})
})
