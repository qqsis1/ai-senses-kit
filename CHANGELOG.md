# Changelog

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
