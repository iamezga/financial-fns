import { Decimal } from '../core/decimal'
import { CashFlow } from '../types'
import { NATURAL_YEAR_IN_DAYS } from './constants'
import { dayCountByDate } from './dayCountByDate'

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
 * @returns The net present value, or `NaN` for invalid lengths or dates.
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
export const xnpv = (
	cashFlow: CashFlow,
	dates: readonly Date[],
	rate: number = 0,
): number => {
	if (
		cashFlow.length === 0 ||
		cashFlow.length !== dates.length ||
		!Number.isFinite(rate) ||
		rate <= -1 ||
		cashFlow.some(value => !Number.isFinite(value)) ||
		dates.some(
			date => !(date instanceof Date) || !Number.isFinite(date.getTime()),
		)
	) {
		return NaN
	}
	for (let index = 1; index < dates.length; index += 1) {
		if (dates[index].getTime() < dates[index - 1].getTime()) {
			return NaN
		}
		if (dates[index].getTime() === dates[index - 1].getTime()) {
			return NaN
		}
	}
	let result = new Decimal(cashFlow[0])

	const rateDecimal = new Decimal(rate).add(1)
	for (let i = 1; i < cashFlow.length; i++) {
		const period = dayCountByDate(dates[0], dates[i]) / NATURAL_YEAR_IN_DAYS
		const value = new Decimal(cashFlow[i])
		const resultToAdd = value.div(rateDecimal.pow(period))
		result = result.add(resultToAdd)
	}
	return result.toNumber()
}
