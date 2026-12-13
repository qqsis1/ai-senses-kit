# 5 分钟快速开始

这个仓库不是框架，是一份**可复核的账**。最快验证它有没有用的办法，是先拿你自己的 DSH 用量，量一次缓存命中率。

## 前提

- Node.js 20+；
- 想跑第二步的话，再要个 Python 3.11+（没有就跳过）。

## 第一步：量你自己的缓存命中率（1 分钟）

在本仓库目录下：

```bash
node tools/prompt_budget.mjs --usage --days 7
```

它会读你本机的 `~/.dsh/dsh-usage/usage-ledger.json`，输出最近 7 天的调用数、输入、缓存读、命中率。

**怎么读这个数：**

- 命中率 = `cacheRead / (input + cacheRead)`，跟 DSH 面板同口径；
- 高不代表上下文没膨胀，只代表**前缀稳定**；
- 想看单次请求多大，去 DSH 的「上下文洞察 → 当前请求」，别看累计。

> 如果没有 DSH 用量账本，这条命令会直接说找不到文件——那就跳到第三步看文档。

## 第二步：跑一次验收（2–3 分钟，可选）

```bash
node tools/verify.mjs
```

它会跑测试，并检查仓库门禁。有 Python 3.11+ 才跑得动；没有的话，它会告诉你去装。

> 没装 Python 时你会看到一条 `[FAIL] 测试：没找到 python`——**这是缺环境，不是仓库坏了**；先跳过这步，不影响第一步和第三步。

想连自己的账本一起验：

```bash
node tools/verify.mjs --ledger 你的账本.jsonl --self 你的自我目录
```

## 第三步：读三页，看它是不是你想找的（1 分钟）

- [`docs/06-verification.md`](06-verification.md)：什么叫“可复核的验收”；
- [`docs/09-autonomy.md`](09-autonomy.md)：没人叫的时候，它怎么自己开始；
- [`docs/10-governance.md`](10-governance.md)：出了争议，怎么不吵。

## 卡住了？告诉我一句

开一个 issue（模板选「Quickstart feedback」），写清：

1. 你的系统 + Node 版本；
2. 你跑的命令；
3. 卡在哪一步、报了什么错（**别贴 Key、Cookie、私人路径**）。

**能复现的，我会记进失败清单。**
