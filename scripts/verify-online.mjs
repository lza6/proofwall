// verify-online.mjs — 线上验证（GitHub Pages）：HTTP 状态、资源、数据、关键文案。
// 用法: node scripts/verify-online.mjs   （BASE 可用 PROOFWALL_URL 覆盖）
import fs from 'node:fs'
import path from 'node:path'

const BASE = (process.env.PROOFWALL_URL || 'https://lza6.github.io/proofwall/').replace(/\/?$/, '/')
const OUT = process.env.PROOFWALL_OUT || 'evidence'

const results = []
const check = (name, pass, detail = '') => {
  results.push({ name, pass, detail })
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`)
}

const get = async (url) => {
  const res = await fetch(url, { redirect: 'follow' })
  const text = await res.text()
  return { status: res.status, text, ct: res.headers.get('content-type') || '' }
}

const html = await get(BASE)
check('GET / → 200', html.status === 200, `status=${html.status}`)
check('HTML 含 证明墙', html.text.includes('证明墙'))
check('HTML 含 PROOF WALL', html.text.includes('PROOF WALL') || html.text.includes('Proof Wall'))

const assets = [...html.text.matchAll(/(?:src|href)="(\.?\/?assets\/[^"]+)"/g)].map((m) => m[1])
check('发现 assets 引用（js + css）', assets.length >= 2, JSON.stringify(assets))
for (const a of assets) {
  const url = new URL(a.replace(/^\.\//, ''), BASE).href
  const r = await get(url)
  check(`GET ${a} → 200`, r.status === 200, `status=${r.status}`)
}

const fav = await get(new URL('favicon.svg', BASE).href)
check('GET favicon.svg → 200', fav.status === 200)

const dataRes = await get(new URL('data/ledger.json', BASE).href)
check('GET data/ledger.json → 200', dataRes.status === 200)
let data = null
try {
  data = JSON.parse(dataRes.text)
} catch {}
check('ledger.json 可解析', data != null)
if (data) {
  const t = data.totals
  check(
    '线上 totals 114/110/4 · 1446/3223=44.9% · 1434/2863=50.1%',
    t.rows === 114 && t.holds === 110 && t.waived === 4 && t.catchRate === 44.9 && t.independentRate === 50.1,
    JSON.stringify({ r: t.rows, h: t.holds, w: t.waived, c: t.catchRate, i: t.independentRate }),
  )
  check('线上 ledger 行数 114', Array.isArray(data.rows) && data.rows.length === 114)
}

fs.mkdirSync(OUT, { recursive: true })
fs.writeFileSync(
  path.join(OUT, 'online.json'),
  JSON.stringify({ url: BASE, at: new Date().toISOString(), total: results.length, failed: results.filter((r) => !r.pass).length, results }, null, 2),
)
fs.writeFileSync(
  path.join(OUT, 'online.txt'),
  results.map((r) => `${r.pass ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? ' — ' + r.detail : ''}`).join('\n') + '\n',
)
const failed = results.filter((r) => !r.pass).length
console.log(`\n${results.length - failed}/${results.length} passed`)
process.exit(failed ? 1 : 0)
