import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../../', import.meta.url))
const config = JSON.parse(
  await readFile(new URL('../../railpack.json', import.meta.url), 'utf8')
)
const command = config.steps.build.commands[0]

for (const scenario of [
  { name: 'unset flag skips registration', calls: ['build'], status: 0 },
  {
    name: 'preview skips registration',
    flag: 'false',
    calls: ['build'],
    status: 0,
  },
  {
    name: 'production registers Studio',
    flag: 'true',
    calls: ['build', 'sanity:deploy'],
    status: 0,
  },
  {
    name: 'build failure prevents registration',
    flag: 'true',
    buildExit: '7',
    calls: ['build'],
    status: 7,
  },
  {
    name: 'registration failure fails the deployment',
    flag: 'true',
    deployExit: '8',
    calls: ['build', 'sanity:deploy'],
    status: 8,
  },
]) {
  test(scenario.name, async (t) => {
    const directory = await mkdtemp(join(tmpdir(), 'railpack-build-'))
    t.after(() => rm(directory, { recursive: true, force: true }))
    await writeFile(
      join(directory, 'pnpm'),
      `#!/bin/sh
echo "called:$1"
if [ "$1" = build ]; then
  exit "$MOCK_BUILD_EXIT"
fi
exit "$MOCK_DEPLOY_EXIT"
`,
      { mode: 0o700 }
    )
    const env = {
      ...process.env,
      PATH: `${directory}:${process.env.PATH}`,
      MOCK_BUILD_EXIT: scenario.buildExit ?? '0',
      MOCK_DEPLOY_EXIT: scenario.deployExit ?? '0',
    }
    delete env.SANITY_DEPLOY_ENABLED
    if (scenario.flag !== undefined) {
      env.SANITY_DEPLOY_ENABLED = scenario.flag
    }

    // Include a second shell wrapper to catch nested quoting regressions.
    const result = spawnSync('sh', ['-c', `sh -c '${command}'`], {
      cwd: root,
      env,
      encoding: 'utf8',
      timeout: 10_000,
    })
    assert.ifError(result.error)
    assert.equal(result.status, scenario.status, result.stderr)
    const calls = result.stdout
      .split('\n')
      .filter((line) => line.startsWith('called:'))
      .map((line) => line.slice('called:'.length))
    assert.deepEqual(calls, scenario.calls)
  })
}
