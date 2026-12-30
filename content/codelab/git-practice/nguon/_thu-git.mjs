import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { mkdtempSync, rmSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { lines, setup } from './_kho.mjs'
import { lessons } from './_ds.mjs'

const file = new URL('_mau.json', import.meta.url)
const newer = new URL('_mau-7-13.json', import.meta.url)
const last = new URL('_mau-cuoi.json', import.meta.url)
const record = process.argv.includes('--ghi')
const root = mkdtempSync(join(process.cwd(), 'git-lab-'))
const env = { HOME:root, TMPDIR:root, PATH:process.env.PATH, LC_ALL:'C', GIT_CONFIG_GLOBAL:'/dev/null', GIT_CONFIG_NOSYSTEM:'1' }
const exec = promisify(execFile)
async function run(code, id) {
  try {
    const r = await exec('/bin/bash', ['--noprofile','--norc','-e','-c',code], {
      env, cwd:root, encoding:'utf8', timeout:15000
    })
    return r.stdout.replace(/\n$/, '')
  } catch (error) {
    throw new Error(id + '\n' + error.stderr?.slice(-500))
  }
}

try {
  const version = await run('git --version', 'git')
  const data = {}
  const jobs = []
  for (const {slug, tasks, number} of lessons) {
    if (record && process.argv.includes('--cuoi') && Number(number.split('.')[0])<14) continue
    if (record && process.argv.includes('--moi') && Number(number.split('.')[0])<7) continue
    for (const [i, d] of tasks.entries()) {
      const id = slug + '/' + (i + 1)
      const start = lines(Number(number.split('.')[0])>=14 && 'set -o pipefail',setup(d.repo), 'test "$PWD" = "$lab"', 'test -d .git', 'test "$(git rev-parse --show-toplevel)" = "$(pwd -P)"')
      const marker = 'printf "\\n---RESULT---\\n"'
      jobs.push(async () => {
        const out = await run(lines(start, marker, d.initial ?? 'git status -sb', marker, d.show, marker, d.solve, marker, d.check), id)
        const [, initial, before, , result] = out.split('\n---RESULT---\n')
        const seen = d.kind === 'predict' ? '' : before.replace(/\n$/, '')
        if (d.check) assert.ok(result, id)
        if (d.show && d.kind !== 'predict') assert.ok(seen, id)
        return [id,{ initial, seen, ...(d.check ? { result } : {}) }]
      })
    }
  }
  // Mỗi tiến trình dựng một kho riêng. Ghi mẫu theo thứ tự bài, không theo giờ hoàn tất.
  for (let i=0;i<jobs.length;i+=4) {
    const batch = await Promise.allSettled(jobs.slice(i,i+4).map(runJob=>runJob()))
    for (const job of batch) {
      if(job.status==='rejected') throw job.reason
      const [id,sample] = job.value
      data[id]=sample
    }
  }
  if (record) {
    for (const [path,match] of [[last,/^git-(?:1[4568]-|kd-|moc-(?:1|1[5-8])\/)/],[file,/^git-(?:[1-6]-|moc-[2-7]\/)/],[newer,/^git-(?:[7-9]-|1[0-3]-|moc-(?:[89]|1[0-4])\/)/]]) {
      const rows = Object.entries(data).filter(([k])=>match.test(k)).map(([k,v]) => JSON.stringify(k) + ': ' + JSON.stringify(v))
      if (!rows.length) continue
      writeFileSync(path, '{\n"version": '+JSON.stringify(version)+',\n"data": {\n'+rows.join(',\n')+'\n}}\n')
    }
  } else {
    const old = JSON.parse(readFileSync(file))
    Object.assign(old.data,JSON.parse(readFileSync(newer)).data)
    Object.assign(old.data,JSON.parse(readFileSync(last)).data)
    assert.deepEqual(Object.keys(data),Object.keys(old.data))
    for (const [id, sample] of Object.entries(data)) assert.deepEqual(sample, old.data[id], id)
    console.log(version + ' · bản ghi ' + old.version)
    const { verify } = await import('../_soat.mjs')
    verify(data)
  }
  console.log(Object.keys(data).length + ' kho · ' + (record ? 'đã ghi' : 'khớp'))
} finally {
  rmSync(root, {recursive:true, force:true})
}
