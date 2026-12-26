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
 * **Excel**:
 * - =XNPV (English)
 * - =VNA.NO.PER (Spanish)
 *
 * Returns the net present value for a schedule of cash flows that is not necessarily periodic.
 * To calculate the net present value for a series of cash flows that is periodic, use the NPV function.
 * - Reference: [Microsoft Support - NPV Function](https://support.microsoft.com/en-us/office/npv-function-8672cb67-2576-4d07-b67b-ac28acf2a568)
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
 *
 * const cashflow = [ -112, 44.05, 41.81, 39.57 ]
 * const dates = [ new Date('2008-01-01'), new Date('2008-03-01'), new Date('2008-10-30'), new Date('2009-02-15') ]
 * const NPV_FinancialFns = xnpv(cashFlow, dates) // 5.537900675836245
 * const NPV_Excel = 5.53790067583623 // =NPV(0,1;cashFlow;dates)
 * ```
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
