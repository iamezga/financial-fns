import { Decimal } from '../core/decimal'
import { CashFlow } from '../types'
import {
	assertCashFlow,
	assertAscendingDates,
	assertRateAboveMinusOne,
} from '../core/validation'
import { FinancialError } from '../core/errors'
import { DayCountOptions, dayCountFractionStrict } from './dayCountConvention'

/**
 * ### Net Present Value (NPV) Schedule for a schedule of cash flows
 *
 * Calculates net present value for dated cash flows that may occur at irregular
 * intervals. Negative values represent investment outlays or payments; positive
 * values represent proceeds or receipts.
 *
 *
 * The first cash flow is undiscounted and is associated with `dates[0]`. All
 * later cash flows use actual elapsed days divided by 365.
 * @param cashFlow Cash flows ordered by date.
 * @param dates Dates corresponding one-to-one with the cash flows.
 * @param rate Annual discount rate. It must be finite and greater than -1.
 * @returns The net present value.
 * @throws {FinancialError} For mismatched lengths, invalid or descending dates,
 * invalid rates or non-finite results.
 *
 * @example
 * ```ts
 * // Dated project proceeds for an initial investment.
 * const cashFlows = [-112, 44.05, 41.81, 39.57]
 * const dates = [
 *   new Date('2008-01-01'),
 *   new Date('2008-03-01'),
 *   new Date('2008-10-30'),
 *   new Date('2009-02-15'),
 * ]
 * xnpv(cashFlows, dates, 0) // 5.537900675836245
 * ```
 * Excel compatibility: `=XNPV(rate, cashFlows, dates)` in English or
 * `=VNA.NO.PER(rate, cashFlows, dates)` in Spanish can verify an explicitly
 * configured fixture.
 */
export const xnpvStrict = (
	cashFlow: CashFlow,
	dates: readonly Date[],
	rate: number = 0,
	options: DayCountOptions = {},
): number => {
	assertCashFlow(cashFlow)
	if (cashFlow.length !== dates.length) {
		throw new FinancialError(
			'MISMATCHED_LENGTHS',
			'Cash flow and date lengths must match',
			{ cashFlowLength: cashFlow.length, datesLength: dates.length },
		)
	}
	assertAscendingDates(dates)
	assertRateAboveMinusOne(rate, 'rate')

	let result = new Decimal(cashFlow[0])
	const rateDecimal = new Decimal(rate).add(1)
	for (let index = 1; index < cashFlow.length; index += 1) {
		const period = dayCountFractionStrict(dates[0], dates[index], options)
		const value = new Decimal(cashFlow[index])
		result = result.add(value.div(rateDecimal.pow(period)))
	}
	const numberResult = result.toNumber()
	if (!Number.isFinite(numberResult)) {
		throw new FinancialError('INVALID_NUMBER', 'XNPV result must be finite', {
			result: numberResult,
		})
	}
	return numberResult
}

/**
 * Calculates XNPV using the 1.x compatibility API.
 * The first dated flow remains at period zero and actual/365 remains the
 * compatibility day-count basis.
 */
export const xnpv = (
	cashFlow: CashFlow,
	dates: readonly Date[],
	rate: number = 0,
	options: DayCountOptions = {},
): number => {
	try {
		return xnpvStrict(cashFlow, dates, rate, options)
	} catch {
		return NaN
	}
}
