# Migration and compatibility

The 1.0 API keeps the existing flat root export and separates legacy
compatibility behavior from strict validation.

## Importing the package

### ES modules

```ts
import { npv } from 'financial-fns'

const result = npv([-100, 110], 0.1)
console.log(result)
```

### CommonJS

```cjs
const { npv } = require('financial-fns')

const result = npv([-100, 110], 0.1)
console.log(result)
```

## Legacy to strict

Legacy APIs preserve `number` and `NaN` behavior:

```ts
import { irr } from 'financial-fns'

const result = irr([-100, 110])
console.log(result) // 0.1 or NaN
```

Strict APIs validate the domain and expose a structured result:

```ts
import { FinancialError, irrStrict } from 'financial-fns'

try {
	const result = irrStrict([-100, 110])
	console.log(result.status, result.root)
} catch (error) {
	if (error instanceof FinancialError) {
		console.error(error.code, error.details)
	}
}
```

Use strict APIs when callers need to distinguish invalid input from a solver
status. Use legacy APIs when preserving the 1.x `number`/`NaN` contract is
required. The strict variants do not replace the legacy exports.

## Cash-flow timing

Existing `npv(cashFlow, rate)` calls retain `period-zero` behavior: the first
cash flow is not discounted.

```ts
import { npv, npvStrict } from 'financial-fns'

npv([-100, 110], 0.1)
npvStrict([-100, 110], 0.1, { convention: 'period-zero' })
npvStrict([-100, 110], 0.1, { convention: 'period-one' })
```

The `period-one` convention is additive and discounts every flow. It does not
rewrite existing `period-zero` calls.

## Compatibility checklist

- Keep existing root imports until subpaths are explicitly documented.
- Preserve `NaN` handling in legacy adapters.
- Check `FinancialError.code` and `details` for strict validation failures.
- Check `SolverResult.status`, `root` and `roots` for strict solver calls.
- Preserve `dueDateType = 0` unless beginning-of-period timing is explicit.
- Preserve `period-zero` and `actual/365-fixed` unless a named alternative is
  intentionally selected.
- Do not mutate caller-owned arrays or `Date` instances.
