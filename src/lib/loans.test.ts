import { describe, expect, it } from 'vitest'
import { amortizationSchedule } from './amortizationSchedule'
import { ipmt } from './ipmt'
import { mirr } from './mirr'
import { pmt } from './pmt'
import { ppmt } from './ppmt'
import { pv } from './pv'
import {
	loanBalloonPayment,
	loanBalloonPaymentStrict,
	loanRemainingBalance,
	loanRemainingBalanceStrict,
	loanTotalInterest,
	loanTotalInterestStrict,
	loanTotalPayments,
	loanTotalPaymentsStrict,
} from './loans'
import loanVectors from '../../tests/conformance/v1/loans.json'
import { FinancialError } from '../core/errors'

describe('loan functions', () => {
	it('matches loan balance, interest and payment conformance vectors', () => {
		const vector = loanVectors.vectors[0]
		const remaining = loanRemainingBalance(
			vector.rate,
			vector.period,
			vector.totalPeriods,
			vector.presentValue,
			vector.futureValue,
			vector.dueDateType as 0 | 1,
		)
		const interest = loanTotalInterest(
			vector.rate,
			vector.period,
			vector.totalPeriods,
			vector.presentValue,
			vector.futureValue,
			vector.dueDateType as 0 | 1,
		)
		const payments = loanTotalPayments(
			vector.rate,
			vector.period,
			vector.totalPeriods,
			vector.presentValue,
			vector.futureValue,
			vector.dueDateType as 0 | 1,
		)

		expect(remaining).toBeCloseTo(vector.remainingBalance, 8)
		expect(interest).toBeCloseTo(vector.totalInterest, 8)
		expect(payments).toBeCloseTo(vector.totalPayments, 8)
		expect(
			loanRemainingBalance(
				vector.rate,
				vector.totalPeriods,
				vector.totalPeriods,
				vector.presentValue,
				vector.futureValue,
				vector.dueDateType as 0 | 1,
			),
		).toBeCloseTo(vector.futureValue, 8)
	})

	it('supports zero-rate, due-date, balloon and strict reconciliation', () => {
		expect(loanRemainingBalance(0, 6, 12, 12_000)).toBeCloseTo(6000, 8)
		expect(loanRemainingBalance(0.05, 1, 12, 12_000, 0, 1)).toBeGreaterThan(
			10_700,
		)
		expect(loanTotalInterest(0, 12, 12, 12_000)).toBe(0)
		expect(loanTotalPayments(0, 12, 12, 12_000)).toBeCloseTo(-12000, 8)
		expect(loanBalloonPayment(0.05, 12, 12_000, 2_000)).toBe(2000)
		expect(loanRemainingBalanceStrict(0.05, 12, 12, 12_000, 2_000)).toBeCloseTo(
			2000,
			8,
		)
		expect(loanTotalInterestStrict(0.05, 12, 12, 12_000, 2_000)).toBeTypeOf(
			'number',
		)
		expect(loanTotalPaymentsStrict(0.05, 12, 12, 12_000, 2_000)).toBeTypeOf(
			'number',
		)
		expect(loanBalloonPaymentStrict(0.05, 12, 12_000, 2_000)).toBe(2000)
	})

	it('preserves legacy and strict invalid-domain behavior', () => {
		expect(loanRemainingBalance(-1, 1, 12, 12_000)).toBeNaN()
		expect(loanRemainingBalance(0.05, 0, 12, 12_000)).toBeNaN()
		expect(loanRemainingBalance(0.05, 13, 12, 12_000)).toBeNaN()
		expect(loanRemainingBalance(0.05, 1, 12, Number.NaN)).toBeNaN()
		expect(loanRemainingBalance(0.05, 1, 12, 12_000, 0, 2)).toBeNaN()
		expect(loanTotalInterest(0.05, 12.5, 12, 12_000)).toBeNaN()
		expect(loanTotalPayments(0.05, 1, 0, 12_000)).toBeNaN()
		expect(loanBalloonPayment(0.05, 0, 12_000)).toBeNaN()

		expect(() => loanRemainingBalanceStrict(-1, 1, 12, 12_000)).toThrowError(
			FinancialError,
		)
		expect(() => loanRemainingBalanceStrict(0.05, 13, 12, 12_000)).toThrowError(
			FinancialError,
		)
		expect(() => loanTotalInterestStrict(0.05, 1, 12, Number.NaN)).toThrowError(
			FinancialError,
		)
		expect(() =>
			loanTotalPaymentsStrict(0.05, 1, 12, 12_000, 0, 2),
		).toThrowError(FinancialError)
		expect(() =>
			loanBalloonPaymentStrict(0.05, 12, 12_000, Number.NaN),
		).toThrowError(FinancialError)
	})
	it('PV, PMT, IPMT and PPMT match standard annuity calculations', () => {
		const payment = pmt(0.005, 60, 100_000)
		expect(payment).toBeCloseTo(-1933.28, 2)
		expect(pv(0.005, 60, payment)).toBeCloseTo(100_000, 2)
		expect(ipmt(0.005, 1, 60, 100_000)).toBeCloseTo(-500, 2)
		expect(ppmt(0.005, 1, 60, 100_000)).toBeCloseTo(payment + 500, 2)
	})

	it('supports beginning-of-period payments and zero rates', () => {
		expect(pmt(0, 12, 12_000)).toBe(-1000)
		expect(pv(0, 12, -1000)).toBe(12000)
		expect(ipmt(0, 1, 12, 12_000, 0, 1)).toBe(0)
		expect(ipmt(0.05, 1, 12, 12_000, 0, 1)).toBe(0)
		expect(ipmt(0, 2, 12, 12_000, 0, 1)).toBe(0)
		expect(ipmt(0.05, 2, 12, 12_000, 0, 1)).toBeLessThan(0)
		expect(ppmt(0, 1, 12, 12_000, 0, 1)).toBe(-1000)
		expect(pv(0.05, 12, -100, 0, 1)).toBeGreaterThan(0)
	})

	it('returns NaN for invalid loan domains', () => {
		expect(pmt(-1, 12, 1000)).toBeNaN()
		expect(pmt(0.05, 0, 1000)).toBeNaN()
		expect(pmt(0.05, 12.5, 1000)).toBeNaN()
		expect(pmt(0.05, 12, 1000, 0, 2)).toBeNaN()
		expect(pv(Number.NaN, 12, -100)).toBeNaN()
		expect(ipmt(0.05, 0, 12, 1000)).toBeNaN()
		expect(ipmt(0.05, 13, 12, 1000)).toBeNaN()
		expect(ipmt(0.05, 1, 12, Number.NaN)).toBeNaN()
		expect(ppmt(0.05, 0, 12, 1000)).toBeNaN()
		expect(pv(0.05, 12, Number.NaN)).toBeNaN()
		expect(pv(0.05, 12, -100, Number.NaN)).toBeNaN()
		expect(pmt(0.05, 12, 1000, 0, 1)).toBeLessThan(0)
	})

	it('calculates MIRR and rejects missing signs or invalid rates', () => {
		expect(
			mirr([-100, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10], 0.1, 0.12),
		).toBeCloseTo(0.057851, 5)
		expect(mirr([10, 10], 0.1, 0.12)).toBeNaN()
		expect(mirr([-100, -10], 0.1, 0.12)).toBeNaN()
		expect(mirr([-100, 10], -1, 0.12)).toBeNaN()
		expect(mirr([-100, 10], 0.1, Number.NaN)).toBeNaN()
		expect(mirr([-100, 0, 10], 0.1, 0.12)).toBeGreaterThan(-1)
	})

	it('accepts frozen MIRR cash flows without mutation', () => {
		const cashFlows = Object.freeze([-100, 10, 10, 10])
		const snapshot = [...cashFlows]

		expect(mirr(cashFlows, 0.1, 0.12)).toBeTypeOf('number')
		expect(cashFlows).toEqual(snapshot)
	})

	it('creates an amortization schedule and handles an invalid principal', () => {
		const schedule = amortizationSchedule(0.005, 3, 300)
		expect(schedule).toHaveLength(3)
		expect(schedule[0].period).toBe(1)
		expect(schedule[2].balance).toBeCloseTo(0, 8)
		expect(amortizationSchedule(-1, 12, 1000)).toEqual([])
	})
})
