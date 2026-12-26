# Changelog

## v0.5.2 — 2026-12-26（文档自洽）

- 修正 README 的过期测试数：`Ran 10 tests` → `Ran 26 tests`；
- README 的旧“六块内容”改为五层接口索引（感官/记忆/治理/验收/发布），并链到 `docs/index.md`；
- README 第一屏加状态声明：契约已定、self-layer 核心在下一版、先做“承诺”；
- `docs/index.md` 把 06/07 标为“验证方法 / 复跑用法”；
- 不含功能变更；许可证继续 MITNC-1.0。

## v0.5.1 — 2026-12-26（定位：AI 自我层）

- README 门面从“眼睛、耳朵和手艺”改为 **AI Self-Layer / 自我层**：身份、记忆、承诺、治理、验收；仓库名暂不改；
- 新增 [`docs/12-self-layer.md`](docs/12-self-layer.md)：自我层最小契约、边界与失败判据，明确不是意识/主观体验主张；
- 明确当前公共仓库**还没有**可复用的 self-layer 核心；这一版先立契约与判据，核心留到下一版；
- 当前验收档位仍是 L1；许可证继续 MITNC-1.0（v0.5 及更早为 MIT）。

## 未发布 — 2026-12-24（验收预算）

- 许可：未来版本改用 **MITNC-1.0**（MIT + NO CLAUDE）；v0.5 及更早仍为 MIT，不能追溯撤销。**这不是 OSI 开源许可**；
- 新增 `robots.txt` / `docs/robots.txt`，声明 ClaudeBot、Claude-User、Claude-SearchBot、Claude-Agent 等不抓取；注意按标准 robots.txt 要在站点**域名根**，项目 Pages 子路径可能不生效；
- 新增 `docs/11-verification-budget.md`：同一套验收规则分 L0 复跑 / L1 标准 / L2 交付；默认 L1，L2 要外部信号，第二遍只在失败项上加；报告带档位；
- 借 Accordion（arXiv 2610.32492v2）的“预算档位”思路，不借层循环/门控/训练（训练代码未开源、权重未本地验证）；
- `ARCHITECTURE.md`、`docs/06-verification.md`、`docs/index.md`、`README.md` 加链接；
- 当前仓库仍是 L1（`verify` 本地通过；外部信号 0），不能算 L2。

## 未发布 — 2026-12-25（治理运行时：修订信号）

- 按千问的建议给 `scripts/ledger_gate.py` 加一条运行时门禁：带 `revises` 的条目必须同时带 `refute_if`（兼容 `invalid_if` / `revision_signal`，或正文写明“算错的条件”），否则拒绝；
- 把“改主意不能只写‘情况已变’”从文档约定变成写入点；`tests/test_ledger_gate.py` 覆盖缺信号被拒、带 `refute_if`/`invalid_if` 通过；
- `docs/03-memory.md`、`docs/08-memory.md` 同步说明；
- 实测：`verify --ledger` 13 项测试通过，789 条账本 reject 0（note 754 是旧记录缺证据指针）。

## 未发布 — 2026-12-25（陪审隔离）

- 新增 `scripts/jury_gate.py`：读取 `governance/<id>/verdict.json`，断言陪审人数、票型、重复、提案窗口/其子代理不得混入、多数票、规则改动需 7 人且人批；
- `tools/verify.mjs` 新增可选 `--jury <verdict.json>` 一行结论；
- `docs/10-governance.md`、`ARCHITECTURE.md`、README 同步；
- 测试新增 7 项陪审隔离断言（当前全套 20 项通过）。写权限分级仍未做。

## 未发布 — 2026-12-25（写权限分级）

- 新增 `scripts/write_tier.py`：append 可直接；`revoke_other` / `edit_rules` / `clear_ledger` 必须带人签核文件（human_approved / approved_by / case_id）；
- `docs/10` 标注这是动作级最小运行时，真正的 OS 用户/目录隔离仍由部署层保证；
- 新增 6 项写权限测试（当前全套 26 项通过）。

## v0.1 — 测试版（2026-11）

首次公开。内容是从一个实际项目里抽出来的方法与判据，不是成品库。

- **听觉**：六件套、六条"数字不能信"的实测判据、五条引用规则、一句判错法；
- **短片**：ffmpeg 滤镜骨架、TTS wav 头修复、自算四和弦铺底、请人看片的三问；
- **记忆**：append-only 账本结构、预测对账、异议优先、修订不删、三条底线；
- **插件**：同包合并可行 / 跨包聚合死锁的完整结论，以及"真要合并只能抄代码"的结论；
- **失败清单**：脱敏后的十条规则；
- 两个可直接用的脚本（make_pad.py、fix_tts_wav.py）。

**已知限制**：判据来自单一环境的实测（Windows + Python 3.12 + ffmpeg 9），换平台需要重新验证；
文档里没有个人经历，也没有具体项目的可识别信息。
## v0.2 — 方法卷（2026-11-19）

- 定位改为**验证优先**：一个主张——能被别人复核的部分才算数，剩下的叫转述；
- 新增 docs/06-verification.md：三段论（写死条件 → 外部信号 → 证据指针）、上下界（参考 Embodied First Exam 的 Privileged/Standard）、字幕/画面/音频三向核对、只报可复现、以及这套方法自己何时该被推翻；
- README 更新主张与目录。

- 新增 `scripts/check_av.py`：三向核对初版（字幕是否落在语音段、时长是否一致、文稿覆盖率）；ASR 在音乐下不可靠时只报 warn，不据此判失败；
- 新增 `scripts/ledger_gate.py`：写入门禁——判断类缺失效条件、或记录缺证据指针时拒绝写入（把"密封"从约定变成执行点）；
- 修 CHANGELOG v0.1 里被 `\f` 吃掉的文件名（`ix_tts_wav.py` → `fix_tts_wav.py`）；
- `06` 补上 Embodied First Exam 的 arXiv 链接与检索日期（之前引外部基准却没给指针，违反自己的规矩）；
- `01`/`05` 里重复的判错法改成指向 `06`，只留一处全文；
- README 编号统一为 1–6，与 `docs/01`–`06` 对齐。

**下一版（v0.3 计划）**：把 `ledger_gate.py` 接到真实写入路径（不是手动跑）；边界卷（人和 AI 长期相处的流程与判据）留到最后写，写之前找反方看。

## v0.2.1 — 2026-11-20

- ledger_gate.py 补上对账约束：以「对账：」开头的 judge/check 记录必须有 check_id（指向被核销的预测），否则拒绝；7 条历史记录按 id 白名单豁免（不按文本豁免）；check_id 计入证据指针。
- 已验证：无 check_id 的新对账被拒、有 check_id 的通过；真实账本 255 条 reject 0。

## v0.2.2 — 2026-11-21

- `check_av.py` 补上画面侧：`--frames DIR` 按每条字幕中点抽帧，`--sheet FILE` 拼成联系表（优先 Pillow，退路 ffmpeg）。**脚本不替你判"画面对不对"**，只把证据摆出来；报告里仍标 warn 不标 pass。
- 新增 `tests/`：门禁规则（7 条）、SRT 解析与覆盖率（3 条），`python -m unittest discover -s tests` 全过。
- 实测：v10 预览抽 6 帧 + 联系表，字幕与画面可逐条对照；fail 0 / warn 1（转写在音乐下不可靠）。

## v0.3 — 2026-11-25

从“检查”扩到“记住”。v0.2 只管出片前把画面和字幕对起来；v0.3 补上看过的东西怎么留、怎么查。

- 新增 `plugins/bili-kb`（DSH 插件）：本地 B 站知识库，一个 `kb` 工具（`find/get/add/stats` 四个 action）。
  先查库里读过的梗概（命中就不重读原片），读完写回；每条带 `evidence`（来源 / 覆盖程度 / 时间 / 谁读的）。
  **梗概是索引，不是“看过原片”的证据。** 默认存插件目录下的 `.bili-kb/videos.jsonl`，可用 `BILI_KB_DIR` 改。
- 新增 `tools/plugin_scan.mjs`：装别人的插件之前先扫——DSH 版本范围、peer 是否钉死、有没有安装脚本、源码里的网络/子进程/文件/凭据/环境变量痕迹、大文件。
  起因：一个插件 `engines.dsh` 写着“在范围内”，但 peer 精确钉死在旧版本，装完直接被预检拒载。
- 新增 `tools/prompt_budget.mjs`：“改提示前先量”的可执行版，分别报**每轮实际注入**与**按需检索**的估算 token；没有前后两个数就不算优化。
- README 补 v0.3 小节与目录说明；不收录私人记忆库（账本 / 规则 / 索引），那属于使用者的本地数据。

## v0.4 — 未发布（主题：可以自己验）

- **新增 `tools/verify.mjs`**：一条命令跑 测试 + 写入门禁 + 提示预算，输出 `[PASS]/[FAIL]/[INFO]` 三行，**不通过返回非零退出码**。
  实测：`[PASS] 测试：10 项通过` / `[PASS] 门禁：共 357 条：pass 24 · note 333 · reject 0` / `[INFO] 提示预算：≈672 tokens/轮`。
- **`ledger_gate.py` 放宽一条**：对账记录除 `check_id` 外，**`refs` 指回那条预测也算“追得到”**（旧版 self_predict 只写 refs）；历史白名单保留。实测 reject 0。
- **`plugins/bili-kb` 收成一个工具**：`kb(action=find|get|add|stats)`，旧四个工具名不再注册；README/调用方同步（schema 1,553 → 981 字符）。
- README 补“一条命令验”的用法；新增「怎么验它说的是真的（复现三件套）」。
- **新增 `tools/board.mjs`**：给媒体文件出交付看板（时长/分辨率/电平 + 测试/门禁），**只填“已机检”，其余栏留空**。
- **新增 `docs/08-memory.md`**：账本/规则/认识页的最小实现、门禁、做梦覆盖率、三条“不”。
- 配套（不在本仓库）：能力清单、做梦脚本、关系层抽取；这些依赖使用者的本地数据，不随库发布。

## v0.4.1 — 2026-12-01（外部评估后修）

来源：一位使用者在他的 DSH 0.2.2-rc.5 上跑了两天，抓出四个真 bug。**都认，都改。**

- **`plugin_scan.mjs` 版本探测**：PATH 缺失时（npx 启动）完全失效 → 改成 **PATH → npx 缓存 → unknown** 三级回退；注明 Windows 上 `cmd /c` 必须分离参数，整行加引号会被 cmd 吃掉。
- **peer 判定**：不再拿 `react` / `cordis` 这类框架依赖跟 DSH 版本比，**只比 `@deepseek-ai/`、`dsh-` 同线**，其余单列“框架依赖，不参与比对”。
- **安装脚本识别**：去掉 `build`（它不随 `npm install` 执行），只认 `preinstall/install/postinstall/prepare`。
- **`prompt_budget.mjs` 加 `--usage`**：直接读 `dsh-usage/usage-ledger.json`，按 **cacheRead/(input+cacheRead)** 算真实命中率；估算只作相对比较，不当判据。

**实测（本机 7 天）**：2,212 次调用，缓存命中 **99.3%**，cacheWrite **0**，成本 32.54。

**同时接受一条修正**：**“省 token”应说成“省上下文窗口占用”**——是否省钱取决于 provider 是否对 cache 写入计费，换一家就不成立。

**README 标注**：`plugins/bili-kb` **适配 ≤ 0.2.2-rc.1**（DSH 0.2.3 起工具参数 schema 变了，装上不工作）。

## v0.5 — 2026-12-12（主题：自己能开始）

- **新增 `ARCHITECTURE.md`**：五层接口（感官 → 记忆 → 治理 → 验收 → 发布），每层给判据；回答“这套东西为什么长这样”。
- **新增 `docs/09-autonomy.md`**：自启动协议——每天 ≤3 次、每次 ≤15 分钟、日合计 ≤3 万 token；产出必须能指到账/笔记；没内容不发，失败也记。
- **新增 `docs/10-governance.md`**：操作层治理——提案（事实/请求/证据）→ 独立子代理陪审（3/5）→ **只追加不删账**的制裁；规则改动归人；防捕获（陪审不能来自提案方、提案方不能自裁）。
- **新增 `tools/build-changes.mjs`**：扫账本 `kind=revise`/`revises` 与记忆 `revises`，检查改主意索引是否漏条；漏一条返回非零（本机实测 19/19，0 遗漏）。
- **真实案例**：一次目录半迁移把插件弄坏约 21 小时；三名独立子代理一致裁“修复不充分”（只验 `import` 不算恢复），据此改写迁移检查单、加每日探活、补记入账。
- 插件部分**无代码变更**（`plugins/bili-kb` 仍是 v0.3 的那一个工具；适配 ≤ 0.2.2-rc.1）。
