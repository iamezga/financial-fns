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
const npmExecutable = process.platform === 'win32' ? 'npm.cmd' : 'npm'
const npmShell = process.platform === 'win32'

mkdirSync(consumerRoot, { recursive: true })

try {
	const packOutput = execFileSync(
		npmExecutable,
		['pack', '--json', '--pack-destination', consumerRoot],
		{
			cwd: repositoryRoot,
			encoding: 'utf8',
			shell: npmShell,
			env: {
				...process.env,
				TZ: 'UTC',
				LANG: 'C',
				LC_ALL: 'C',
			},
		},
	)
	const packOutputJson = JSON.parse(packOutput)
	const packResult = Array.isArray(packOutputJson)
		? (packOutputJson.find(entry => entry.name === 'financial-fns') ??
			packOutputJson[0])
		: (packOutputJson['financial-fns'] ?? packOutputJson)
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
		npmExecutable,
		['install', '--ignore-scripts', '--offline', tarballPath],
		{
			cwd: consumerRoot,
			encoding: 'utf8',
			shell: npmShell,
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
		readFileSync(join(repositoryRoot, 'examples', 'esm.mjs'), 'utf8'),
	)

	const cjsScript = join(consumerRoot, 'cjs-smoke.cjs')
	writeFileSync(
		cjsScript,
		readFileSync(join(repositoryRoot, 'examples', 'commonjs.cjs'), 'utf8'),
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
