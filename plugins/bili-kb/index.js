// dsh-watch-notes —— 本地 B 站笔记/知识库（合并版：四个工具 → 一个 kb(action=…)）
// 定位：给刷 B 站加一本"自己的笔记本"。先查库，命中就少读；读完把梗概写回来。
// 边界：梗概只是索引，不是"看过原片"的证据；每条带来源与时间。
// 2026-11-28 合并：kb_find/kb_get/kb_add/kb_stats → kb。旧版备份在同目录 index.js.bak-2026-11-28。
import { find, get, add, stats, formatFind } from './lib/kb-store.mjs'

export const name = 'dsh-watch-notes'
export const inject = ['tools']

const textOut = {
  schema: { type: 'object', properties: { text: { type: 'string' } }, required: ['text'], additionalProperties: false },
  render: (_args, value) => [{ type: 'text', text: String(value?.text ?? '') }],
}

export function apply(ctx) {
  ctx.tools.register({
    name: 'kb',
    description: '本地笔记库：看过的视频/访谈/课程先查（命中就不重读原片）、get 按 ID 取全文、add 写入刚看过的、stats 看总量。B 站用 BV 号，别的来源用自己的 ID。命中不代表看过；引用必须注明来自笔记库。',
    parameters: {
      type: 'object',
      properties: {
        action: { type: 'string', enum: ['find', 'get', 'add', 'stats'], description: '做什么' },
        query: { type: 'string', description: 'find 用：主题或关键词' },
        limit: { type: 'number', description: 'find 用：最多几条（默认 5）' },
        bvid: { type: 'string', description: 'get/add 用：条目 ID。B 站用 BV 号；别的来源（访谈、课程、文章）可用自己的稳定 ID。' },
        source: { type: 'string', description: 'add 用（可选）：来源平台或出处，如 bilibili / youtube / 课程名' },
        title: { type: 'string', description: 'add 用' },
        up: { type: 'string', description: 'add 用' },
        duration: { type: 'string', description: 'add 用' },
        topics: { type: 'array', items: { type: 'string' }, description: 'add 用' },
        summary: { type: 'string', description: 'add 用：100–250 字，写清内容、做法与结论' },
        evidence: {
          type: 'object',
          properties: { source: { type: 'string' }, coverage: { type: 'string' }, at: { type: 'string' }, watcher: { type: 'string' } },
          required: ['source', 'coverage'],
          description: 'add 用：来源与覆盖程度',
        },
      },
      required: ['action'],
      additionalProperties: false,
    },
    output: textOut,
    async execute(args) {
      switch (args.action) {
        case 'find': {
          const hits = find(args.query || '', Math.min(Math.max(Number(args.limit) || 5, 1), 10))
          return { text: formatFind(hits) }
        }
        case 'get': {
          const e = get(args.bvid)
          return { text: e ? JSON.stringify(e, null, 2) : `本地库里没有 ${args.bvid}` }
        }
        case 'add': {
          const r = add(args)
          return { text: `写入 ${r.added} 条；库内共 ${r.total} 条。` }
        }
        case 'stats': {
          const s = stats()
          return { text: `条目 ${s.total}；有分段摘要 ${s.withSegments}；主题：${s.topics.join('、') || '（无）'}\n最新：${s.latest.map(x => `${x.bvid} ${x.title || ''}`).join(' | ')}` }
        }
        default:
          return { text: `不认识的 action：${args.action}（可用 find/get/add/stats）` }
      }
    },
  })
}
