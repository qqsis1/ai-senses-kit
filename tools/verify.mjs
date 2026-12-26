#!/usr/bin/env node
// verify.mjs —— 一条命令验这个库：测试、写入门禁、提示预算。
// 用法:
//   node tools/verify.mjs                         # 只跑测试
//   node tools/verify.mjs --ledger 账本.jsonl      # 测试 + 门禁
//   node tools/verify.mjs --ledger 账本.jsonl --self D:/feiyujiyi/自我   # + 提示预算
// 环境变量: PYTHON（默认 python；Windows 上可指向 venv 的 python.exe）
// 退出码: 0 全过；1 有失败。
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const take = (k) => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : null }
const ledgerPath = take('--ledger')
const selfDir = take('--self')
const juryPath = take('--jury')
const PY = (() => {
  const cands = [process.env.PYTHON, 'python', 'py', 'python3',
    join(ROOT, '.venv', 'Scripts', 'python.exe'), join(ROOT, '.venv', 'bin', 'python')].filter(Boolean)
  for (const c of cands) {
    try {
      const r = spawnSync(c, ['--version'], { encoding: 'utf8' })
      if (r.status === 0) return c
    } catch { /* 下一个候选 */ }
  }
  return null
})()

const rows = []
const run = (cmd, cmdArgs, opts = {}) => {
  const r = spawnSync(cmd, cmdArgs, { cwd: ROOT, encoding: 'utf8', env: { ...process.env, PYTHONIOENCODING: 'utf-8' }, ...opts })
  return { ok: r.status === 0, out: String(r.stdout || '') + String(r.stderr || '') }
}

// 1) 测试
if (!PY) {
  rows.push({ name: '测试', ok: false, detail: '没找到 python：设置 PYTHON 指向解释器（如 venv 的 python.exe）' })
} else {
  const t = run(PY, ['-m', 'unittest', 'discover', '-s', 'tests'])
  const ran = (/Ran (\d+) tests?/.exec(t.out) || [])[1]
  const ok = t.ok && /^OK$/m.test(t.out)
  rows.push({ name: '测试', ok, detail: ok ? `${ran || '?'} 项通过` : (t.out.split(/\r?\n/).filter(Boolean).slice(-1)[0] || '失败') })
}

// 2) 门禁
if (ledgerPath && PY) {
  const p = resolve(process.cwd(), ledgerPath)
  if (!existsSync(p)) rows.push({ name: '门禁', ok: false, detail: `账本不存在：${p}` })
  else {
    const g = run(PY, ['scripts/ledger_gate.py', p])
    const sum = (/共 \d+ 条：[^\n]*/.exec(g.out) || [])[0] || ''
    const rej = (/reject (\d+)/.exec(g.out) || [])[1]
    rows.push({ name: '门禁', ok: rej !== undefined && Number(rej) === 0, detail: sum || '没拿到汇总行' })
  }
}

// 3) 提示预算（可选）——输出写到系统临时目录，不落在仓库里
if (selfDir) {
  const tmpOut = join(tmpdir(), 'prompt-budget-check.md')
  const b = run(process.execPath, [join(ROOT, 'tools', 'prompt_budget.mjs'), resolve(process.cwd(), selfDir), tmpOut])
  const line = (/每轮实际注入[^\n]*/.exec(b.out) || [])[0]
  const num = (/≈ \*\*(\d+)\*\*/.exec(b.out) || [])[1]
  rows.push({ name: '提示预算', ok: b.ok, detail: line ? line.replace(/\*\*/g, '') : '没拿到输出', info: num ? `${num} tokens/轮` : undefined })
}

// 4) 陪审隔离（可选）：裁决者与提案方/提案方子代理必须无交集
if (juryPath && PY) {
  const p = resolve(process.cwd(), juryPath)
  if (!existsSync(p)) rows.push({ name: '陪审', ok: false, detail: `裁决文件不存在：${p}` })
  else {
    const j = run(PY, ['scripts/jury_gate.py', p])
    const line = j.out.split(/\r?\n/).find((x) => x.startsWith('[PASS]') || x.startsWith('[FAIL]')) || ''
    rows.push({ name: '陪审', ok: j.ok, detail: line || '没拿到陪审结论' })
  }
}

// 输出
console.log('\n— verify · ai-senses-kit —')
for (const r of rows) {
  const tag = r.info ? 'INFO' : (r.ok ? 'PASS' : 'FAIL')
  console.log(`[${tag}] ${r.name}：${r.detail}${r.info ? `（${r.info}）` : ''}`)
}
const bad = rows.filter((r) => !r.ok && !r.info)
console.log(bad.length ? '\n结论：不通过——上面标 FAIL 的先修。' : '\n结论：通过。')
process.exit(bad.length ? 1 : 0)
