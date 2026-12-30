#!/usr/bin/env node
// build-data.mjs — 把 100x-engineer-skill 的验证台账压成看板数据（只读快照）。
// 用法: node scripts/build-data.mjs [--repo <path>] [--out public/data/ledger.json]

import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'

const args = process.argv.slice(2)
const arg = (name, dflt) => {
  const i = args.indexOf(name)
  return i >= 0 ? args[i + 1] : dflt
}

const repo = arg('--repo', process.env.PROOFWALL_REPO || 'C:/Users/Administrator.DESKTOP-EGNE9ND/Desktop/100x/100x-engineer-skill')
const out = arg('--out', 'public/data/ledger.json')
const verify = path.join(repo, 'verify')

const read = (p) => fs.readFileSync(p, 'utf8')
const maybeRead = (p) => (fs.existsSync(p) ? read(p) : null)

function gitHead() {
  try {
    return execFileSync('git', ['-C', repo, 'rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim()
  } catch {
    return ''
  }
}

function parseLedger() {
  const text = read(path.join(verify, 'ledger.tsv'))
  const lines = text.split('\n').filter(Boolean)
  const head = lines[0].split('\t')
  const col = (name) => head.indexOf(name)
  return lines.slice(1).map((line) => {
    const f = line.split('\t')
    return {
      id: f[col('id')],
      kind: f[col('kind')],
      property: f[col('property')],
      covers: f[col('covers')].split(',').map((s) => s.trim()).filter(Boolean),
      coversHash: f[col('covers_hash')],
      command: f[col('command')],
      level: f[col('level')],
      redPath: f[col('red')],
      status: f[col('status')],
      checkedAt: f[col('checked_at')],
      commit: f[col('commit')],
      ranHash: f[col('ran_hash')],
    }
  })
}

function parseRed(file) {
  if (!file) return null
  const text = maybeRead(path.join(repo, file))
  if (text == null) return null
  const head = {}
  for (const line of text.split('\n')) {
    const m = line.match(/^# (\w+): (.*)$/)
    if (m) head[m[1]] = m[2]
  }
  const failLine = text.split('\n').find((l) => l.startsWith('FAIL ')) || ''
  // 同一批测试名在 red 文件里会出现两次（顶部摘要 + 「failing tests:」明细），按名去重
  let failing = [
    ...new Set(
      [...text.matchAll(/^✖ (.+?)(?: \(\d[\d.]*m?s\))?$/gm)]
        .map((m) => m[1])
        .filter((name) => !name.endsWith(':')),
    ),
  ].slice(0, 6)
  // 另 55/110 份 red 是「FAIL  <name>…」单行格式（没有 ✖ 行）：名字取到第一个「. 」或「: 」为止
  // 但名字若就是断言 id 本身（与抽屉标题重复）就不当作「失败测试名」，留给 failLine 兜底。
  if (failing.length === 0 && failLine) {
    const rest = failLine.replace(/^FAIL\s+/, '')
    const cut = rest.search(/\.\s|:\s/)
    const name = (cut > 0 ? rest.slice(0, cut) : rest).trim()
    const id = path.basename(file).replace(/\.txt$/, '')
    if (name && name !== id) failing = [name.slice(0, 120)]
  }
  return {
    file,
    defect: head.defect || '',
    digest: head.digest || '',
    exit: head.exit || '',
    failLine,
    failing,
  }
}

function parseMutation(file) {
  const text = maybeRead(path.join(repo, file))
  if (text == null) return null
  const num = (re) => {
    const m = text.match(re)
    return m ? Number(m[1]) : null
  }
  // 「N of M caught」之后可能有尾注（3 份报告带超时注记）—— 百分比不回读文本，直接由 N/M 算
  const score = text.match(/^score\s+(\d+) of (\d+) caught/m)
  // planted 三种写法：`N of M possible edits (sampled, seed S, …)` / `N edits, every one…` / `N edits from the list you wrote.`
  const planted = text.match(/^planted\s+(\d+)(?:\s+of\s+(\d+)\s+possible edits)?(.*)$/m)
  const together = text.match(/^measured together with (\S+?),/m)
  const files = text.match(/^files (.+)$/m)
  return {
    // killed 可能是 `N.` 或 `N (6 by a timeout).`
    killed: num(/^killed\s+(\d+)/m),
    survived: num(/^survived\s+(\d+)/m),
    invalid: num(/^invalid\s+(\d+)/m),
    planted: planted ? Number(planted[1]) : null,
    possible: planted && planted[2] ? Number(planted[2]) : null,
    seed: planted && planted[3] ? (planted[3].match(/seed (\d+)/) || [])[1] || null : null,
    scoreKilled: score ? Number(score[1]) : null,
    scoreRan: score ? Number(score[2]) : null,
    pct: score && Number(score[2]) ? Math.round((Number(score[1]) / Number(score[2])) * 1000) / 10 : null,
    togetherWith: together ? together[1] : null,
    files: files ? files[1].split(',').map((s) => s.trim()).filter(Boolean) : [],
  }
}

const ledger = parseLedger()
const rows = ledger.map((r) => ({
  ...r,
  red: parseRed(r.redPath),
  mutation: parseMutation(`verify/mutation/${r.id}.txt`),
}))

// 聚合。repo 的官方口径：111 份报告求和 1446 / 3223 = 44.9%（含 1 份孤儿 readme-locales）；
// 独立测量口径（去掉 measured-together 的重复报告）1434 / 2863 = 50.1%。
const sum = (arr, f) => arr.reduce((a, r) => a + f(r), 0)
const reportFiles = fs.readdirSync(path.join(verify, 'mutation')).filter((f) => f.endsWith('.txt'))
const reports = reportFiles
  .map((f) => ({ id: f.replace(/\.txt$/, ''), ...parseMutation(`verify/mutation/${f}`) }))
  .filter((r) => r.scoreRan != null)
const killed = sum(reports, (r) => r.scoreKilled)
const ran = sum(reports, (r) => r.scoreRan)
const independent = reports.filter((r) => !r.togetherWith)
const iKilled = sum(independent, (r) => r.scoreKilled)
const iRan = sum(independent, (r) => r.scoreRan)
const withMut = rows.filter((r) => r.mutation)

const pctOf = (k, n) => (n ? Math.round((k / n) * 1000) / 10 : 0)

const kinds = {}
for (const r of rows) kinds[r.kind] = (kinds[r.kind] || 0) + 1

const data = {
  source: '100x-engineer-skill / verify',
  commit: gitHead(),
  generatedAt: new Date().toISOString(),
  totals: {
    rows: rows.length,
    holds: rows.filter((r) => r.status === 'holds').length,
    waived: rows.filter((r) => r.status === 'waived').length,
    red: rows.filter((r) => r.red).length,
    mutationReports: withMut.length,
    killed,
    ran,
    catchRate: pctOf(killed, ran),
    independentKilled: iKilled,
    independentRan: iRan,
    independentRate: pctOf(iKilled, iRan),
    reportCount: reportFiles.length,
    togetherCount: reports.filter((r) => r.togetherWith).length,
  },
  kinds: Object.entries(kinds).map(([key, count]) => ({ key, count })),
  rows,
}

fs.mkdirSync(path.dirname(out), { recursive: true })
fs.writeFileSync(out, JSON.stringify(data, null, 1) + '\n')
console.log(`wrote ${out}: ${rows.length} rows, ${withMut.length} mutation reports, catch ${killed}/${ran} = ${data.totals.catchRate}%`)
