import { FREQUENCIES } from '../lib'

/**
 * create enum type from object values
 * @example
 * const FREQUENCIES = {
 * 	weekly: 7,
 * 	monthly: 28
 * } as const //<- add 'as const'
 *
 * type Frequency = ValueOf<typeof FREQUENCIES> // 7 | 28
 */
export type ValueOf<T> = T[keyof T]
/** A cash-flow transaction paired with a date and a signed amount. */
export type CashFlowTransaction = {
	readonly amount: number
	readonly date: Date
}
/** Ordered, signed periodic cash-flow values. */
export type CashFlow = readonly number[]
/** Ordered cash-flow transactions paired one-to-one with dates. */
export type CashFlowXirr = readonly CashFlowTransaction[]
/** Supported recurring frequency names. */
export type Frequency = ValueOf<typeof FREQUENCIES>
/** Last-day-of-month values accepted by date helpers. */
export type LastDateOfMonth = 28 | 29 | 30 | 31
/** String-indexed dynamic object shape. */
export type DynamicType<T> = {
	[P in string]: T
}

/** Whether an annuity payment occurs at the beginning or end of a period. */
export type DueDate = 'beginning' | 'end'
