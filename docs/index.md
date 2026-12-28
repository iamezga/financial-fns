---
layout: home

hero:
  name: financial-fns
  text: Financial calculations for TypeScript
  tagline: Dependency-free, documented and compatibility-conscious financial APIs.
  actions:
    - theme: brand
      text: API reference
      link: /api-reference
    - theme: alt
      text: Financial conventions
      link: /conventions

features:
  - title: Financial semantics
    details: Explicit units, signs, payment timing, dates, rates and cash-flow
      conventions.
  - title: Dependency-free
    details:
      Exact decimal arithmetic is implemented internally, without Decimal.js
      or another runtime decimal package.
  - title: Legacy and strict APIs
    details:
      Preserve number/NaN compatibility while exposing explicit errors and
      structured solver results.
  - title: Independently testable
    details: Public golden vectors, API snapshots, package smoke tests and 100%
      coverage quality gates.
---

## Install

```sh
npm install financial-fns
```

## Quick start

```ts
import { xirr } from 'financial-fns'

const annualRate = xirr(
	[-10000, 2750, 4250, 3250, 2750],
	[
		new Date('2008-01-01'),
		new Date('2008-03-01'),
		new Date('2008-10-30'),
		new Date('2009-02-15'),
		new Date('2009-04-01'),
	],
)
```

Negative values are outflows or investments. Positive values are receipts or
proceeds. Read [Financial semantics](/financial-semantics) for units and signs.
