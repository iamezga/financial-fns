# Changelog

All notable changes to this project will be documented in this file. See [standard-version](https://github.com/conventional-changelog/standard-version) for commit guidelines.

## 1.1.0 - 2026-12-28

### Added

- Bond pricing and yield calculations.
- Treasury-bill discount and yield calculations.
- Loan balance, payment, interest and balloon helpers.
- Cash-flow equality, cumulative and discounted helpers.
- Strict NPV, XNPV and solver APIs.
- UTC calendar and configurable day-count conventions.
- Decimal, money formatting and named rounding APIs.
- VitePress documentation and GitHub Pages deployment.
- Numerical issue templates and conformance reference guidance.

### Changed

- Expanded API documentation and compatibility contracts.
- Added package provenance verification and release evidence.
- Replaced external decimal-library usage with the internal `Decimal`
  implementation.
- Preserved all existing 1.x exports and legacy `number`/`NaN` behavior.

### Quality

- Added 100% coverage policy, API Extractor, mutation and property tests.
- Added package smoke tests, bundle budgets, Node.js policy and benchmarks.
- Added security and dependency review automation.

## 1.0.0

### Release

- Establishes the 1.0.0 API compatibility baseline.
- Publishes the decimal core, validated solvers, strict result APIs and
  financial function catalog without runtime dependencies.
- Documents supported Node.js runtimes, legacy error behavior, semver policy
  and migration guidance.

### Bug fixes

- Corrects end-of-period future-value calculations when both present value and
  periodic payment are provided.

### [0.0.8](https://github.com/ezemgaray/financial-fns/compare/v0.0.7...v0.0.8) (2024-10-19)

### Chore

- compilerOptions - keep comments ([3a6b932](https://github.com/ezemgaray/financial-fns/commit/3a6b93290a9d9b6c4bc4978d0433e979f8543ec3))
- misspellings ([96bc82c](https://github.com/ezemgaray/financial-fns/commit/96bc82c0f30335645985d702c73cfc0181061383))
- package.json - Add keywords ([24ba392](https://github.com/ezemgaray/financial-fns/commit/24ba39208bc3580aee1eeba9513677ec0dab112d))
- update README ([71addca](https://github.com/ezemgaray/financial-fns/commit/71addcab4fc7f8821007b676b9356b0b5ef39831))

### [0.0.7](https://github.com/ezemgaray/financial-fns/compare/v0.0.6...v0.0.7) (2024-10-18)

### [0.0.6](https://github.com/ezemgaray/financial-fns/compare/v0.0.5...v0.0.6) (2024-10-18)

### [0.0.5](https://github.com/ezemgaray/financial-fns/compare/v0.0.4...v0.0.5) (2024-10-18)

### Bug Fixes

- index.ts use import ([c25828e](https://github.com/ezemgaray/financial-fns/commit/c25828e3dadacad9f211dc0a08def2c05b83cf9c))

### [0.0.4](https://github.com/ezemgaray/financial-fns/compare/v0.0.3...v0.0.4) (2024-10-18)

### Bug Fixes

- package.json and ts-config ([358f1f6](https://github.com/ezemgaray/financial-fns/commit/358f1f6287c3d1b01af7b0e7bf59d3aab1f6d6ad))

### [0.0.3](https://github.com/ezemgaray/financial-fns/compare/v0.0.2...v0.0.3) (2024-10-18)

### Bug Fixes

- Remove package.json type ([e1f22de](https://github.com/ezemgaray/financial-fns/commit/e1f22def59fd7010b62a3b975aa1aee96f59e957))

### [0.0.2](https://github.com/ezemgaray/financial-fns/compare/v0.0.1...v0.0.2) (2023-10-22)

### 0.0.1 (2023-10-22)

### Bug Fixes

- fv - dueDateType as number ([3254a50](https://github.com/ezemgaray/financial-fns/commit/3254a502050927cc143f1f298fb432b026c3a7f1))

### Tests

- fix monthly frequency ([3799aa3](https://github.com/ezemgaray/financial-fns/commit/3799aa33efb7ae8af5ae1519f6f030759fd5b218))

### Chore

- Add constants.ts ([f05209a](https://github.com/ezemgaray/financial-fns/commit/f05209af9953cb5fc3e089114a74a850833e6d32))
- Add dayCountByDate ([79a01ba](https://github.com/ezemgaray/financial-fns/commit/79a01ba0f5e256a75858dc89d331898460458364))
- Add dayCountByDateTime ([c5edf20](https://github.com/ezemgaray/financial-fns/commit/c5edf20b0f065d08422b1ec92f68c812fa448000))
- Add effect ([60acd03](https://github.com/ezemgaray/financial-fns/commit/60acd0332d8592aada344e60ce681ded971875d1))
- add FV - Future Value ([2979f8c](https://github.com/ezemgaray/financial-fns/commit/2979f8c9ae618915b4d512a26a3791609890bf41))
- add FVSCHEDULE - Future Value applying a series of compound interest rates ([0c97fdb](https://github.com/ezemgaray/financial-fns/commit/0c97fdb29dc21d0aeeaf4ed310a5e4300854d7a7))
- Add getDaysByFrequency ([2a8db0d](https://github.com/ezemgaray/financial-fns/commit/2a8db0d22a1162f5e1a8e140060cd6ce30b77d1f))
- Add getLastDateOfMonth ([b38b811](https://github.com/ezemgaray/financial-fns/commit/b38b811429c230a4e38a9121c5dd09ed7700a620))
- Add irr (Internal Rate of Return) ([d06a8f3](https://github.com/ezemgaray/financial-fns/commit/d06a8f3fb8e322ce573492b96e9bbb8a6a25fd6d))
- add nper - Number of periods ([786135d](https://github.com/ezemgaray/financial-fns/commit/786135d9acdab1af444d348c2e4a79742b74fea0))
- Add npv (Net Present Value) ([2627e13](https://github.com/ezemgaray/financial-fns/commit/2627e13d8ee664970387e8e573bc4a62b24ba072))
- add package decimal.js ([cd4f694](https://github.com/ezemgaray/financial-fns/commit/cd4f694b4903300fe1cd5a8bcf50a2b41d0269c0))
- Add packages tsdx and tslib ([d44ec04](https://github.com/ezemgaray/financial-fns/commit/d44ec0480aef0925124fa55ae7e634d1d8c5b545))
- add rate ([0160392](https://github.com/ezemgaray/financial-fns/commit/0160392d011853a30adf837a0d1e0c40aa818ac0))
- Add round ([613a48e](https://github.com/ezemgaray/financial-fns/commit/613a48e4b811480819be1a33cbcdaef21ca919b9))
- Add xirr (Internal Rate of Return for a schedule of cash flows) ([beba54a](https://github.com/ezemgaray/financial-fns/commit/beba54aa44060322d536cf5260a808065f5fbaa4))
- Add xnpv (Net Present Value for a schedule of cash flows) ([a3943b1](https://github.com/ezemgaray/financial-fns/commit/a3943b11f3e56d305b819de8b3a5b75eac703f80))
- Fix getDaysByFrequency - monthly as 1 ([3f25646](https://github.com/ezemgaray/financial-fns/commit/3f25646b8d8f1f8c369c0a4d8be97b445b772272))
- Move constants into functions ([5c9cde0](https://github.com/ezemgaray/financial-fns/commit/5c9cde0d34760d3c86f7629be76ff60a2ad3e632))
- rename functions by lib ([e85c149](https://github.com/ezemgaray/financial-fns/commit/e85c1498a17d04fc605b9efd799db19db7a6fb0d))
- setup commit conventions and standard version ([c74de9b](https://github.com/ezemgaray/financial-fns/commit/c74de9bce9b02d1b183091438919a60b7ec4e1a9))
- update comments ([e6c28bb](https://github.com/ezemgaray/financial-fns/commit/e6c28bb389cb8519ccb4d5b6749ddfcba5a19f53))
- update comments - add excel formula English/Spanish ([00181f5](https://github.com/ezemgaray/financial-fns/commit/00181f55c950c5ab42cc10d1d29a10d99d74fe49))
- Update export for round and irr ([4f20234](https://github.com/ezemgaray/financial-fns/commit/4f202343e66d1b59e34607a541f2319412fa5ef3))
- Update exports ([6e9bbd8](https://github.com/ezemgaray/financial-fns/commit/6e9bbd8ae1a8d25dd6057362d190eec92caf9226))
- Update function exports ([cdc78b1](https://github.com/ezemgaray/financial-fns/commit/cdc78b107953cf41e76012898e356ad0b2252e1a))
- update functions exports ([cc3da10](https://github.com/ezemgaray/financial-fns/commit/cc3da1001e66823ba4274f72e20438662807e7e8))
- Update imports and exports ([64fbc56](https://github.com/ezemgaray/financial-fns/commit/64fbc562d004d17479ad621e05eba7a854c78bc2))
- update npv doc ([517aa53](https://github.com/ezemgaray/financial-fns/commit/517aa537e6e2537c8e3d91255bdcbdd9caeedff7))
- Update package.json - type module ([46b275c](https://github.com/ezemgaray/financial-fns/commit/46b275cc4b090bfe450c13fb867a83702e1b301a))
- Update rate - remove condition for rate 0 in loop ([f48976d](https://github.com/ezemgaray/financial-fns/commit/f48976dc2c7e0ab587c68daec4196f279dd53871))

### Refactors

- Move types into types folder ([0f78bcd](https://github.com/ezemgaray/financial-fns/commit/0f78bcd3a015865df50b9e32692c9882e83f65c2))
- remove .env.example ([689b2c3](https://github.com/ezemgaray/financial-fns/commit/689b2c336f4a5845e48ec8404d57596f4fef8da3))
- replace throw by NaN ([747e156](https://github.com/ezemgaray/financial-fns/commit/747e1563c4d75b519547aa7d5293b55eebbeabde))
- uninstall dotenv ([245881b](https://github.com/ezemgaray/financial-fns/commit/245881b06a1fac69e09c42ebe9a8ecc4aaa0b0ee))
