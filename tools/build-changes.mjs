#!/usr/bin/env node
/**
 * 改主意索引的覆盖检查 / 自动补录。
 *
 * 用途：账本和记忆里凡是带 revises / why_changed（或 kind=revise）的条目，
 *      都应该出现在「改主意」索引里；漏一条就报出来。
 *
 * 用法：
 *   node tools/build-changes.mjs \
 *     --ledger path/to/账本.jsonl \
 *     --memory path/to/记忆 \
 *     --index  path/to/改主意.md \
 *     [--apply]       把未收录的追加到索引末尾（标记“待整理”）
 */
import fs from 'node:fs'
import path from 'node:path'

const args = process.argv.slice(2)
const getArg = (name, def) => {
  const i = args.indexOf(name)
  return i > -1 && args[i + 1] ? args[i + 1] : def
}
const LEDGER = getArg('--ledger', '账本.jsonl')
const MEMDIR = getArg('--memory', '记忆')
const IDX = getArg('--index', '改主意.md')
const APPLY = args.includes('--apply')

const readJsonl = (p) => fs.readFileSync(p, 'utf8').split('\n').filter(Boolean).map(l => {
  try { return JSON.parse(l) } catch { return null }
}).filter(Boolean)

const mmdd = (at) => {
  const d = new Date(at)
  return `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const items = []
if (fs.existsSync(LEDGER)) {
  for (const r of readJsonl(LEDGER)) {
    if (r.kind !== 'revise' && !r.revises && !r.why_changed) continue
    items.push({
      src: 'ledger', id: r.id || '', at: r.at, date: mmdd(r.at),
      topic: r.topic || '', text: r.text || r.answer || '',
    })
  }
}
if (fs.existsSync(MEMDIR)) {
  for (const f of fs.readdirSync(MEMDIR).filter(f => f.endsWith('.jsonl'))) {
    for (const r of readJsonl(path.join(MEMDIR, f))) {
      if (!r.revises && !r.why_changed) continue
      items.push({
        src: 'memory', id: r.id || '', at: r.at, date: mmdd(r.at),
        topic: (r.tags || []).join('/') || '记忆修订', text: r.text || '',
      })
    }
  }
}

const idx = fs.existsSync(IDX) ? fs.readFileSync(IDX, 'utf8') : ''
const missing = items.filter(it => {
  if (it.id && idx.includes(it.id)) return false
  const topicCore = String(it.topic).split('·').pop().trim()
  const firstTag = String(it.topic).split('/')[0].trim()
  const head = it.text.replace(/[【】\s“”]/g, '').slice(0, 10)
  return !(
    (idx.includes(it.date) && topicCore && idx.includes(topicCore)) ||
    (firstTag && idx.includes(firstTag)) ||
    (head && idx.includes(head))
  )
})

console.log(`带修订标记的条目 ${items.length}，已收录 ${items.length - missing.length}，未收录 ${missing.length}`)
for (const m of missing) {
  console.log(`- ${m.date} [${m.src}] ${m.topic} id=${m.id || '-'} :: ${m.text.slice(0, 70).replace(/\n/g, ' ')}`)
}

if (APPLY && missing.length) {
  const lines = ['', `## 自动补录（${new Date().toISOString().slice(0, 10)}）`, '']
  for (const m of missing) {
    lines.push(`- **${m.date} · ${m.topic || '未分类'}**：${m.text.slice(0, 120).replace(/\n/g, ' ')}（${m.src} ${m.id || '无 id'}，待整理成“旧 → 新”）`)
  }
  fs.appendFileSync(IDX, lines.join('\n') + '\n', 'utf8')
  console.log('已追加', missing.length, '条到', IDX)
}

process.exit(missing.length ? 1 : 0)
