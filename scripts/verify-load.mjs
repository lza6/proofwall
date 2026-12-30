// verify-load.mjs — 本地 preview 压测（node:http keep-alive）。只打 localhost/dist，不打线上。
// 用法: node scripts/verify-load.mjs   （需先 npm run preview -- --port 4173）
// 环境: PROOFWALL_URL / LOAD_CONC / LOAD_SECONDS
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'

const BASE = (process.env.PROOFWALL_URL || 'http://localhost:4173').replace(/\/$/, '')
const CONC = Number(process.env.LOAD_CONC || 20)
const SECONDS = Number(process.env.LOAD_SECONDS || 5)
const OUT = process.env.PROOFWALL_OUT || 'evidence'

const agent = new http.Agent({ keepAlive: true, maxSockets: CONC })

function fetchOnce(url) {
  const t0 = performance.now()
  return new Promise((resolve) => {
    const req = http.get(url, { agent }, (res) => {
      res.resume()
      res.on('end', () =>
        resolve({ ok: res.statusCode === 200, status: res.statusCode, ms: performance.now() - t0 }),
      )
    })
    req.on('error', (e) => resolve({ ok: false, ms: performance.now() - t0, error: String(e) }))
    req.setTimeout(5000, () => req.destroy(new Error('timeout')))
  })
}

const pct = (sorted, q) => sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))]

async function main() {
  const html = await (await fetch(`${BASE}/`)).text()
  const assets = [...html.matchAll(/(?:src|href)="\.\/(assets\/[^"]+)"/g)].map((m) => `/${m[1]}`)
  const paths = ['/', '/data/ledger.json', ...assets]
  console.log(`target ${BASE} · concurrency ${CONC} · ${SECONDS}s · paths ${paths.join(' ')}`)

  const deadline = Date.now() + SECONDS * 1000
  const lat = []
  let errors = 0
  let total = 0
  let lastErr = ''

  async function worker() {
    let i = 0
    while (Date.now() < deadline) {
      const p = paths[i++ % paths.length]
      const r = await fetchOnce(BASE + p)
      total += 1
      lat.push(r.ms)
      if (!r.ok) {
        errors += 1
        lastErr = r.error || `HTTP ${r.status}`
      }
    }
  }
  await Promise.all(Array.from({ length: CONC }, worker))

  lat.sort((a, b) => a - b)
  const result = {
    at: new Date().toISOString(),
    base: BASE,
    concurrency: CONC,
    seconds: SECONDS,
    paths,
    total,
    errors,
    lastError: lastErr,
    qps: Math.round(total / SECONDS),
    p50: Number(pct(lat, 0.5).toFixed(2)),
    p95: Number(pct(lat, 0.95).toFixed(2)),
    p99: Number(pct(lat, 0.99).toFixed(2)),
    max: Number(lat[lat.length - 1].toFixed(2)),
  }
  fs.mkdirSync(OUT, { recursive: true })
  fs.writeFileSync(path.join(OUT, 'load.json'), JSON.stringify(result, null, 2) + '\n')
  console.log(JSON.stringify(result, null, 2))
  // 门禁：errors = 0 且 p95 <= 100ms
  const pass = errors === 0 && result.p95 <= 100
  console.log(pass ? 'LOAD GATE PASS (errors=0, p95<=100ms)' : 'LOAD GATE FAIL')
  process.exit(pass ? 0 : 1)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
