import { describe, expect, it } from 'vitest'
import { FinancialError } from './errors'

describe('FinancialError', () => {
	it('creates a stable structured error with default details', () => {
		const error = new FinancialError('INVALID_NUMBER', 'value is invalid')

		expect(error).toBeInstanceOf(Error)
		expect(error.name).toBe('FinancialError')
		expect(error.message).toBe('value is invalid')
		expect(error.code).toBe('INVALID_NUMBER')
		expect(error.details).toEqual({})
	})

	it('preserves readonly caller-facing details', () => {
		const details = Object.freeze({ value: Number.NaN })
		const error = new FinancialError(
			'INVALID_NUMBER',
			'value is invalid',
			details,
		)

		expect(error.details).toBe(details)
		expect(error.details.value).toBeNaN()
	})
})
