import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { lines, setup } from './_kho.mjs'
import { lessons } from './_ds.mjs'

const file = new URL('_mau.json', import.meta.url)
const record = process.argv.includes('--ghi')
const root = mkdtempSync(join(tmpdir(), 'git-lab-'))
const env = { HOME:root, TMPDIR:root, PATH:process.env.PATH, LC_ALL:'C', GIT_CONFIG_GLOBAL:'/dev/null', GIT_CONFIG_NOSYSTEM:'1' }
function run(code, id) {
  const r = spawnSync('/bin/bash', ['--noprofile','--norc','-e','-c',code], {
    env, cwd:root, encoding:'utf8', timeout:15000
  })
  if (r.error) throw r.error
  assert.equal(r.status, 0, id + '\n' + code + '\n' + r.stderr + r.stdout)
  return r.stdout.replace(/\n$/, '')
}

try {
  const version = run('git --version', 'git')
  const data = {}
  for (const {slug, tasks} of lessons) {
    for (const [i, d] of tasks.entries()) {
      const id = slug + '/' + (i + 1)
      const start = lines(setup(d.repo), 'test "$PWD" = "$lab"', 'test -d .git', 'test "$(git rev-parse --show-toplevel)" = "$(pwd -P)"')
      const marker = 'printf "\\n---RESULT---\\n"'
      const out = run(lines(start, marker, 'git status -sb', marker, d.show, marker, d.solve, marker, d.check), id)
      const [, initial, before, , result] = out.split('\n---RESULT---\n')
      const seen = d.kind === 'predict' ? '' : before.replace(/\n$/, '')
      if (d.check) assert.ok(result, id)
      if (d.show && d.kind !== 'predict') assert.ok(seen, id)
      data[id] = { initial, seen, ...(d.check ? { result } : {}) }
    }
  }
  if (record) {
    const rows = Object.entries(data).map(([k,v]) => JSON.stringify(k) + ': ' + JSON.stringify(v))
    writeFileSync(file, '{\n"version": '+JSON.stringify(version)+',\n"data": {\n'+rows.join(',\n')+'\n}}\n')
  } else {
    const old = JSON.parse(readFileSync(file))
    for (const [id, sample] of Object.entries(data)) assert.deepEqual(sample, old.data[id], id)
    console.log(version + ' · bản ghi ' + old.version)
    const { verify } = await import('../_soat.mjs')
    verify(data)
  }
  console.log(Object.keys(data).length + ' kho · ' + (record ? 'đã ghi' : 'khớp'))
} finally {
  rmSync(root, {recursive:true, force:true})
}
