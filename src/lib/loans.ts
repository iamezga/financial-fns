import { Decimal } from '../core/decimal'
import { FinancialError } from '../core/errors'
import { assertAnnuityArguments } from './annuity'
import { assertFiniteNumber, assertPositiveInteger } from '../core/validation'
import { ipmt } from './ipmt'
import { pmt } from './pmt'
import { ppmt } from './ppmt'
import { DueDate } from './annuity'

const assertLoanArguments = (
	rate: number,
	totalPeriods: number,
	presentValue: number,
	futureValue: number,
	dueDateType: DueDate,
): void => {
	assertAnnuityArguments(rate, totalPeriods, dueDateType)
	assertFiniteNumber(presentValue, 'INVALID_NUMBER', 'presentValue')
	assertFiniteNumber(futureValue, 'INVALID_NUMBER', 'futureValue')
}

const validatePeriod = (period: number, totalPeriods: number): void => {
	assertPositiveInteger(period, 'period')
	assertPositiveInteger(totalPeriods, 'totalPeriods')
	if (period > totalPeriods) {
		throw new FinancialError(
			'INVALID_PERIOD',
			'period must not exceed totalPeriods',
			{ period, totalPeriods },
		)
	}
}

/** Result of principal, interest and payment reconciliation for a loan. */
export interface LoanTotals {
	readonly totalPrincipal: number
	readonly totalInterest: number
	readonly totalPayments: number
	readonly endingBalance: number
	readonly balloonPayment: number
}

/**
 * Calculates the remaining contractual balance after a payment period.
 * Beginning/end-period behavior is inherited from PMT, IPMT and PPMT.
 *
 * @param rate Periodic decimal interest rate, greater than -1.
 * @param period One-based period after which the balance is returned.
 * @param totalPeriods Positive total number of payment periods.
 * @param presentValue Present value at period zero.
 * @param futureValue Contractual balance after the final payment.
 * @param dueDateType `0` for end-of-period payments or `1` for beginning.
 * @returns Remaining balance, or `NaN` for invalid inputs.
 */
export const loanRemainingBalance = (
	rate: number,
	period: number,
	totalPeriods: number,
	presentValue: number,
	futureValue: number = 0,
	dueDateType: DueDate = 0,
): number => {
	try {
		return loanRemainingBalanceStrict(
			rate,
			period,
			totalPeriods,
			presentValue,
			futureValue,
			dueDateType,
		)
	} catch {
		return NaN
	}
}

/** Strictly calculates the remaining contractual loan balance. */
export const loanRemainingBalanceStrict = (
	rate: number,
	period: number,
	totalPeriods: number,
	presentValue: number,
	futureValue: number = 0,
	dueDateType: DueDate = 0,
): number => {
	assertLoanArguments(
		rate,
		totalPeriods,
		presentValue,
		futureValue,
		dueDateType,
	)
	validatePeriod(period, totalPeriods)
	let balance = new Decimal(presentValue)
	for (let index = 1; index <= period; index += 1) {
		const principal = ppmt(
			rate,
			index,
			totalPeriods,
			presentValue,
			futureValue,
			dueDateType,
		)
		balance = balance.add(principal)
	}
	if (period === totalPeriods) {
		return new Decimal(futureValue).toNumber()
	}
	return balance.toNumber()
}

/**
 * Calculates cumulative interest for the first `period` payments.
 * @returns Cumulative interest, or `NaN` for invalid inputs.
 */
export const loanTotalInterest = (
	rate: number,
	period: number,
	totalPeriods: number,
	presentValue: number,
	futureValue: number = 0,
	dueDateType: DueDate = 0,
): number => {
	try {
		return loanTotalInterestStrict(
			rate,
			period,
			totalPeriods,
			presentValue,
			futureValue,
			dueDateType,
		)
	} catch {
		return NaN
	}
}

/** Strictly calculates cumulative interest for the first `period` payments. */
export const loanTotalInterestStrict = (
	rate: number,
	period: number,
	totalPeriods: number,
	presentValue: number,
	futureValue: number = 0,
	dueDateType: DueDate = 0,
): number => {
	assertLoanArguments(
		rate,
		totalPeriods,
		presentValue,
		futureValue,
		dueDateType,
	)
	validatePeriod(period, totalPeriods)
	let total = new Decimal(0)
	for (let index = 1; index <= period; index += 1) {
		const interest = ipmt(
			rate,
			index,
			totalPeriods,
			presentValue,
			futureValue,
			dueDateType,
		)
		total = total.add(interest)
	}
	return total.toNumber()
}

/**
 * Calculates cumulative constant payments for the first `period` periods.
 * @returns Cumulative payments, or `NaN` for invalid inputs.
 */
export const loanTotalPayments = (
	rate: number,
	period: number,
	totalPeriods: number,
	presentValue: number,
	futureValue: number = 0,
	dueDateType: DueDate = 0,
): number => {
	try {
		return loanTotalPaymentsStrict(
			rate,
			period,
			totalPeriods,
			presentValue,
			futureValue,
			dueDateType,
		)
	} catch {
		return NaN
	}
}

/** Strictly calculates cumulative constant loan payments. */
export const loanTotalPaymentsStrict = (
	rate: number,
	period: number,
	totalPeriods: number,
	presentValue: number,
	futureValue: number = 0,
	dueDateType: DueDate = 0,
): number => {
	assertLoanArguments(
		rate,
		totalPeriods,
		presentValue,
		futureValue,
		dueDateType,
	)
	validatePeriod(period, totalPeriods)
	const payment = pmt(
		rate,
		totalPeriods,
		presentValue,
		futureValue,
		dueDateType,
	)
	return new Decimal(payment).mul(period).toNumber()
}

/**
 * Returns the contractual balloon/future value after the final scheduled payment.
 * It does not infer or synthesize a balloon from the remaining schedule.
 * @returns `futureValue`, or `NaN` for invalid loan inputs.
 */
export const loanBalloonPayment = (
	rate: number,
	totalPeriods: number,
	presentValue: number,
	futureValue: number = 0,
	dueDateType: DueDate = 0,
): number => {
	try {
		return loanBalloonPaymentStrict(
			rate,
			totalPeriods,
			presentValue,
			futureValue,
			dueDateType,
		)
	} catch {
		return NaN
	}
}

/** Strictly returns the contractual balloon/future value. */
export const loanBalloonPaymentStrict = (
	rate: number,
	totalPeriods: number,
	presentValue: number,
	futureValue: number = 0,
	dueDateType: DueDate = 0,
): number => {
	assertLoanArguments(
		rate,
		totalPeriods,
		presentValue,
		futureValue,
		dueDateType,
	)
	return new Decimal(futureValue).toNumber()
}
