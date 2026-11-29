#!/usr/bin/env node
// board.mjs —— 给一个媒体文件出一张“交付看板”草稿：只填「已机检」那栏，其余留空给人补。
// 用法:
//   node tools/board.mjs <视频|音频> [--ledger 账本.jsonl] [--out 看板.md]
// 环境变量: FFMPEG（默认 ffmpeg；Windows 可指向 ffmpeg.exe）、PYTHON（同 verify.mjs）
// 依赖: ffmpeg（取时长/分辨率/电平）；可选 python（跑测试与门禁）
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const take = (k) => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : null }
const media = args[0]
const ledger = take('--ledger')
const out = take('--out') || (media ? media.replace(/\.[^.]+$/, '') + '.board.md' : '交付看板-自动.md')
if (!media || !existsSync(media)) {
  console.error('用法: node tools/board.mjs <视频|音频> [--ledger 账本.jsonl] [--out 看板.md]')
  process.exit(2)
}

const FFMPEG = process.env.FFMPEG || 'ffmpeg'
const run = (cmd, argv) => {
  const r = spawnSync(cmd, argv, { encoding: 'utf8', cwd: ROOT, env: { ...process.env, PYTHONIOENCODING: 'utf-8' } })
  return { ok: r.status === 0, out: String(r.stdout || '') + String(r.stderr || '') }
}

const checked = []
const ff = run(FFMPEG, ['-hide_banner', '-i', media])
const info = ff.out
const dur = /Duration: (\d+):(\d+):([\d.]+)/.exec(info)
const dim = /, (\d{2,5})x(\d{2,5})/.exec(info)
const aud = /Audio: (\w+)[^\n]*?(\d+) Hz, (stereo|mono)/.exec(info)
checked.push(`**时长**：${dur ? `${dur[1]}:${dur[2]}:${dur[3]}` : '未取到（检查 FFMPEG）'}`)
checked.push(`**画面**：${dim ? dim[1] + '×' + dim[2] : '未取到'}`)
checked.push(`**音频**：${aud ? `${aud[1]} / ${aud[2]} Hz / ${aud[3]}` : '未取到'}`)

const vol = run(FFMPEG, ['-hide_banner', '-i', media, '-af', 'volumedetect', '-f', 'null', '-']).out
const mean = /mean_volume: (-?[\d.]+) dB/.exec(vol)
const max = /max_volume: (-?[\d.]+) dB/.exec(vol)
checked.push(`**电平**：均值 ${mean ? mean[1] + ' dB' : '未取到'} / 峰值 ${max ? max[1] + ' dB' : '未取到'}`)

// 测试 + 门禁：复用 verify.mjs，只取它的 PASS/FAIL 行
const vArgs = [join(ROOT, 'tools', 'verify.mjs')]
if (ledger) vArgs.push('--ledger', ledger)
const v = run(process.execPath, vArgs)
for (const line of v.out.split(/\r?\n/)) {
  if (/^\[(PASS|FAIL|INFO)\]/.test(line)) checked.push(line.replace(/^\[(PASS|FAIL|INFO)\] /, '**$1**：'))
}

const md = [
  `# 交付看板（自动）· ${new Date().toISOString().slice(0, 10)}`,
  '',
  `- **文件**：\`${media}\``,
  '',
  '## 已机检',
  ...checked.map((c) => '- ' + c),
  '',
  '## 有坐标',
  '',
  '- （待补：发布记录 / 账本 id / 首日数据）',
  '',
  '## 只读过',
  '',
  '- （待补：来源 + 日期，不得写成“验证过”）',
  '',
  '## 动机',
  '',
  '- （待补：判断，带“什么情况下算错”）',
  '',
  '## 明确没核的',
  '',
  '- （必须填，不能空）',
  '',
].join('\n')

mkdirSync(dirname(resolve(out)), { recursive: true })
writeFileSync(resolve(out), md, 'utf8')
console.log(md)
console.log('\n写入', resolve(out))
