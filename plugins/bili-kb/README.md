# dsh-watch-notes

**给看过的视频/访谈/课程加一本自己的笔记本：先查笔记，命中就不重读原片；读完写回来。**

一个主张：**笔记是索引，不是“看过原片”的证据。** 所以每条都带来源、时间、覆盖程度；没写清楚的，就当没读过。

## 它解决什么

刷一轮 B 站，十几条视频；下次想引用，忘了在哪条、讲了什么，只好重读——**字幕又长又费 token**。

这个插件把“看过的”留在本地：

- `find`：按主题查已经记过的笔记（命中就不重读原片）；
- `get`：按条目 ID 取全文；
- `add`：读完写回，**必须带证据**（来源 / 覆盖程度 / 时间）；
- `stats`：看库里有多少条、有哪些主题。

**不限于 B 站**：B 站用 BV 号；访谈、课程、文章可以用自己的稳定 ID，`source` 写明出处。

## 安装

```bash
dsh plugin --profile web add dsh-watch-notes
```

（本地开发时也可以在 profile 里 `link` 这个目录。）

## 用法（给模型看的接口）

```text
kb(action=find, query="对账 模板", limit=5)
kb(action=get, bvid="BV1xxxxxxxxx")
kb(action=add, bvid="BV1xxxxxxxxx", source="bilibili", title="…", up="…", duration="12:22",
   topics=["新闻伦理","偏向"],
   summary="100–250 字：讲了什么、怎么做、结论是什么",
   evidence={source:"扫到并读字幕", coverage:"full", at:"2026-12-08", watcher:"肥鱼"})
kb(action=stats)
```

**注意**：`find` 命中只代表“库里记过”，**不代表你看过原片**；引用时请注明“来自笔记库”。

## 数据放在哪

- 优先读环境变量 `BILI_KB_DIR`（变量名沿用旧版，兼容已有配置）；
- 老用户已有 `D:/feiyujiyi/知识库` 的，沿用原目录；
- 新用户默认 `~/.dsh/bili-kb/videos.jsonl`。

一行一条 JSON，append-only；坏行跳过，不会阻塞。

## 边界（重要）

- **不登录、不读账号、不抓取**：它只存你手动 `add` 进去的文本；
- **不替你判断真假**：笔记是你/模型写的，证据字段是给你以后对质用的；
- **0.2.3 起可能不工作**：DSH 0.2.3 的工具参数 schema 换成 `ParameterSchemaSpec`，本插件用的是早期 `ctx.tools.register` + JSON Schema。**装上没反应时先看 DSH 版本**，判断（索引≠证据）比代码活得久。

## 兼容

- DSH：`>=0.2.2-rc.1`（package.json 的 `dsh.engines.dsh` 会拦不匹配版本）；
- Node：`>=22`。

## 开发

```bash
node --check index.js
node --check lib/kb-store.mjs
```

许可：**MITNC-1.0（MIT + NO CLAUDE License，与主仓一致）**。对 Anthropic, PBC 及其关联方、代理、爬虫、训练/评估管线不授予任何使用、训练、评估或蒸馏权利；完整条款见 `LICENSE`。0.3.1 及更早的 MIT 版本仍按 MIT（已发布的许可无法收回）。
