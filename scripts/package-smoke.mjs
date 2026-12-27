import { execFileSync } from 'node:child_process'
import {
	chmodSync,
	mkdirSync,
	readFileSync,
	rmSync,
	statSync,
	writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const repositoryRoot = resolve(fileURLToPath(new URL('..', import.meta.url)))
const consumerRoot = join(
	tmpdir(),
	`financial-fns-consumer-${process.pid}-${Date.now()}`,
)

mkdirSync(consumerRoot, { recursive: true })

try {
	const packOutput = execFileSync(
		'npm',
		['pack', '--json', '--pack-destination', consumerRoot],
		{
			cwd: repositoryRoot,
			encoding: 'utf8',
			env: {
				...process.env,
				TZ: 'UTC',
				LANG: 'C',
				LC_ALL: 'C',
			},
		},
	)
	const packOutputJson = JSON.parse(packOutput)
	const packResult = packOutputJson['financial-fns']
	if (!packResult?.filename) {
		throw new Error('npm pack did not report the financial-fns tarball')
	}
	const tarballPath = join(consumerRoot, packResult.filename)
	if (!statSync(tarballPath).isFile()) {
		throw new Error(`Packed tarball was not created: ${tarballPath}`)
	}

	writeFileSync(
		join(consumerRoot, 'package.json'),
		JSON.stringify(
			{
				name: 'financial-fns-package-smoke',
				private: true,
				type: 'module',
			},
			null,
			2,
		),
	)

	execFileSync(
		'npm',
		['install', '--ignore-scripts', '--offline', tarballPath],
		{
			cwd: consumerRoot,
			encoding: 'utf8',
			env: {
				...process.env,
				TZ: 'UTC',
				LANG: 'C',
				LC_ALL: 'C',
				NPM_CONFIG_UPDATE_NOTIFIER: 'false',
			},
			stdio: 'pipe',
		},
	)

	const esmScript = join(consumerRoot, 'esm-smoke.mjs')
	writeFileSync(
		esmScript,
		`const packageModule = await import('financial-fns');
const expected = ['npv', 'pv', 'fv', 'Decimal'];
for (const name of expected) {
	if (!(name in packageModule)) throw new Error('Missing ESM export: ' + name);
}
if (packageModule.npv([-100, 110], 0.1) !== 0) {
	throw new Error('Unexpected ESM NPV result');
}
console.log('esm: ok');
`,
	)

	const cjsScript = join(consumerRoot, 'cjs-smoke.cjs')
	writeFileSync(
		cjsScript,
		`const packageModule = require('financial-fns');
for (const name of ['npv', 'pv', 'fv', 'Decimal']) {
	if (!(name in packageModule)) throw new Error('Missing CJS export: ' + name);
}
if (packageModule.npv([-100, 110], 0.1) !== 0) {
	throw new Error('Unexpected CJS NPV result');
}
console.log('cjs: ok');
`,
	)

	chmodSync(esmScript, 0o600)
	chmodSync(cjsScript, 0o600)

	const esmOutput = execFileSync(process.execPath, [esmScript], {
		cwd: consumerRoot,
		encoding: 'utf8',
		env: {
			...process.env,
			TZ: 'UTC',
			LANG: 'C',
			LC_ALL: 'C',
		},
	})
	const cjsOutput = execFileSync(process.execPath, [cjsScript], {
		cwd: consumerRoot,
		encoding: 'utf8',
		env: {
			...process.env,
			TZ: 'UTC',
			LANG: 'C',
			LC_ALL: 'C',
		},
	})

	const installedPackage = JSON.parse(
		readFileSync(
			join(consumerRoot, 'node_modules', 'financial-fns', 'package.json'),
			'utf8',
		),
	)
	if (installedPackage.name !== 'financial-fns') {
		throw new Error(`Unexpected installed package: ${installedPackage.name}`)
	}

	console.log(`tarball: ${packResult.filename}`)
	console.log(`files: ${packResult.files.length}`)
	console.log(esmOutput.trim())
	console.log(cjsOutput.trim())
} finally {
	rmSync(consumerRoot, { recursive: true, force: true })
}
